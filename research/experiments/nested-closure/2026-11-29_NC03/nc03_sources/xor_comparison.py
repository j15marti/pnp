#!/usr/bin/env python3
"""Compare exact SAT representations: explicit truth tables, ROBDD, residual-CNF signatures.
All three compute the same SAT decision; only ROBDD performs symbolic XOR/AND operations.
Run: python xor_comparison.py --sizes 10 14 18 22 30 40
"""
import argparse, random, time
from functools import lru_cache

class Budget(Exception): pass
class Meter:
    def __init__(self,seconds): self.start=time.perf_counter();self.limit=seconds
    def check(self):
        if time.perf_counter()-self.start>self.limit:raise Budget()
    def elapsed(self):return time.perf_counter()-self.start

def instance(n,seed,kind):
    r=random.Random(seed+n*1009)
    clauses=[]
    for _ in range(round(4.2*n)):
        vs=r.sample(range(1,n+1),3)
        clauses.append(tuple(v if r.randrange(2) else -v for v in vs))
    if kind=='contradiction':clauses += [(1,1,1),(-1,-1,-1)]
    return clauses

def explicit(clauses,n,meter,max_assignments):
    if (1<<n)>max_assignments:raise Budget()
    satisfying=0
    for mask in range(1<<n):
        if mask%2048==0:meter.check()
        if all(any(bool(mask&(1<<(abs(l)-1)))==(l>0) for l in c) for c in clauses):
            satisfying+=1
    return bool(satisfying),1<<n,satisfying

class BDD:
    def __init__(self,meter):
        self.meter=meter;self.nodes={0:None,1:None};self.unique={}
        self.cache={};self.calls=0
    def mk(self,v,lo,hi):
        if lo==hi:return lo
        k=(v,lo,hi)
        if k not in self.unique:
            i=len(self.nodes);self.unique[k]=i;self.nodes[i]=k
        return self.unique[k]
    def var(self,v):return self.mk(v,0,1)
    def neg(self,a):return self.apply('xor',a,1)
    def apply(self,op,a,b):
        self.calls+=1
        if self.calls%2048==0:self.meter.check()
        if op in ('and','xor') and a>b:a,b=b,a
        key=(op,a,b)
        if key in self.cache:return self.cache[key]
        if a<=1 and b<=1:
            ans=(a&b) if op=='and' else (a^b)
        elif op=='and' and (a==0 or b==0):ans=0
        elif op=='and' and a==1:ans=b
        elif op=='and' and a==b:ans=a
        elif op=='xor' and a==0:ans=b
        elif op=='xor' and a==b:ans=0
        else:
            va=self.nodes[a][0] if a>1 else 10**9
            vb=self.nodes[b][0] if b>1 else 10**9
            v=min(va,vb)
            a0,a1=(self.nodes[a][1:] if va==v else (a,a))
            b0,b1=(self.nodes[b][1:] if vb==v else (b,b))
            ans=self.mk(v,self.apply(op,a0,b0),self.apply(op,a1,b1))
        self.cache[key]=ans
        return ans
    def OR(self,a,b):
        # a OR b = a XOR b XOR (a AND b)
        return self.apply('xor',self.apply('xor',a,b),self.apply('and',a,b))
    def solve(self,clauses):
        root=1
        for c in clauses:
            clause=0
            for lit in c:
                v=self.var(abs(lit))
                if lit<0:v=self.neg(v)
                clause=self.OR(clause,v)
            root=self.apply('and',root,clause)
            self.meter.check()
        return root!=0,len(self.unique),len(self.cache)

def canonical(clauses):
    out=[]
    for c in clauses:
        s=set(c)
        if any(-l in s for l in s):continue
        if not s:return ((),)
        out.append(tuple(sorted(s,key=lambda x:(abs(x),x))))
    return tuple(sorted(set(out)))

def residual_solver(clauses,meter):
    seen=set();calls=0
    @lru_cache(None)
    def rec(state):
        nonlocal calls
        calls+=1
        if calls%1024==0:meter.check()
        if not state:return True
        if () in state:return False
        # Unit propagation, including conflict detection
        while True:
            units=[c[0] for c in state if len(c)==1]
            if not units:break
            lit=units[0]
            state=canonical(tuple(tuple(x for x in c if x!=-lit) for c in state if lit not in c))
            if () in state:return False
            if not state:return True
        if state in seen:return False # only relevant to solved false states; cache handles others
        v=abs(min((l for c in state for l in c),key=lambda l:abs(l)))
        for lit in (v,-v):
            nxt=canonical(tuple(tuple(x for x in c if x!=-lit) for c in state if lit not in c))
            if rec(nxt):return True
        seen.add(state)
        return False
    ans=rec(canonical(clauses))
    return ans,rec.cache_info().currsize,calls

def main():
    ap=argparse.ArgumentParser()
    ap.add_argument('--sizes',nargs='+',type=int,default=[10,14,18,22,30,40])
    ap.add_argument('--seconds',type=float,default=3)
    ap.add_argument('--max-explicit',type=int,default=1<<18)
    ap.add_argument('--seed',type=int,default=42)
    args=ap.parse_args()
    print('n,kind,method,result,states_or_nodes,auxiliary,seconds,status',flush=True)
    for n in args.sizes:
        for kind in ('random','contradiction'):
            clauses=instance(n,args.seed,kind)
            results=[]
            for method in ('explicit','xor_bdd','residual_signature'):
                meter=Meter(args.seconds)
                try:
                    if method=='explicit':res,states,aux=explicit(clauses,n,meter,args.max_explicit)
                    elif method=='xor_bdd':res,states,aux=BDD(meter).solve(clauses)
                    else:res,states,aux=residual_solver(clauses,meter)
                    status='ok';results.append(res)
                except (Budget,RecursionError,MemoryError):
                    res=states=aux='';status='limit'
                print(f'{n},{kind},{method},{res},{states},{aux},{meter.elapsed():.4f},{status}',flush=True)
            assert len(set(results))<=1,(n,kind,results)
if __name__=='__main__':main()
