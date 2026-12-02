"""Finite audit of RAQ-1: small circuit range avoidance and sorted-wire verifier.
Run with Python 3 (stdlib only). Not a physical or asymptotic benchmark.
"""
from itertools import product
from fractions import Fraction as F
import random, json

def gate(t,a,b,mask):
    return ((~a & ~b if t&1 else 0) | (~a & b if t&2 else 0) | (a & ~b if t&4 else 0) | (a & b if t&8 else 0)) & mask

def reachable(r,h):
    L=1<<r; mask=(1<<L)-1
    base=frozenset([0,mask]+[sum(((x>>i)&1)<<x for x in range(L)) for i in range(r)])
    states={base}; outputs=set(base)
    for _ in range(h):
        nxt=set()
        for st in states:
            vals={gate(t,a,b,mask) for a,b in product(st,repeat=2) for t in range(16)}
            outputs.update(vals)
            nxt.update(st|{v} for v in vals)
        states=nxt
    return outputs,len(states)

def eval_code(r, gates, out, x):
    v=[0,1]+[(x>>i)&1 for i in range(r)]
    for t,a,b in gates:
        if not (0<=t<16 and 0<=a<len(v) and 0<=b<len(v)): return None
        v.append((t>>(2*v[a]+v[b]))&1)
    if not 0<=out<len(v): return None
    return v, v[out]

def sorted_check(r,gates,out,x,claimed,reads,output):
    n=r+2; vals=[0,1]+[(x>>i)&1 for i in range(r)]+claimed
    if len(claimed)!=len(gates) or len(reads)!=len(gates) or any(z not in (0,1) for z in vals): return False
    if not (0<=out<len(vals)) or output not in (0,1): return False
    rec=[(i,0,v) for i,v in enumerate(vals)]
    for j,((t,a,b),(va,vb)) in enumerate(zip(gates,reads)):
        if not (0<=t<16 and 0<=a<n+j and 0<=b<n+j and va in (0,1) and vb in (0,1)): return False
        if claimed[j] != (t>>(2*va+vb))&1: return False
        rec.extend(((a,1,va),(b,1,vb)))
    rec.append((out,1,output)); rec.sort()
    for i,(w,kind,v) in enumerate(rec):
        if kind and (i==0 or rec[i-1][0]!=w or rec[i-1][2]!=v): return False
    return True

def main():
    census=[]
    for r,h in [(2,0),(2,1),(3,0),(3,1),(3,2),(4,1),(4,2)]:
        vals,states=reachable(r,h); L=1<<r
        missing=next((z for z in range(1<<L) if z not in vals),None)
        if missing is not None:
            assert all(missing!=v for v in vals)
            assert all((missing^v)>0 for v in vals)
        census.append(dict(inputs=r,gates=h,reachable=len(vals),all_tables=1<<L,states=states,first_missing=missing))
    rng=random.Random(20261201); good=bad=0
    for _ in range(4000):
        r=rng.randint(1,6); h=rng.randint(1,32); x=rng.randrange(1<<r)
        g=[(rng.randrange(16),rng.randrange(r+2+j),rng.randrange(r+2+j)) for j in range(h)]
        out=rng.randrange(r+2+h); v,y=eval_code(r,g,out,x)
        c=v[r+2:]; reads=[(v[a],v[b]) for t,a,b in g]
        assert sorted_check(r,g,out,x,c,reads,y); good+=1
        assert not sorted_check(r,g,out,x,c,reads,y^1); bad+=1
        j=rng.randrange(h); cc=c.copy(); cc[j]^=1
        assert not sorted_check(r,g,out,x,cc,reads,y); bad+=1
        rr=reads.copy(); a,b=rr[j]; rr[j]=(a^1,b)
        assert not sorted_check(r,g,out,x,c,rr,y); bad+=1
    b0=F(5); d=F(2); s=F(3,5); crossing=[]
    for k in range(2,1001):
        b=b0+d*(k-1).bit_length()
        if b+(k-1)*s<k: crossing.append(k)
    assert crossing and all(b0+d*(k-1).bit_length()+(k-1)*s<k for k in crossing)
    trade_checks=0
    for k in range(2,101):
        for tau,sigma in [(F(5),F(0)),(F(7),F(2,5)),(F(20),F(9,10)),(F(k),F(1))]:
            f=lambda j:(tau+(j-1)*sigma)/j
            ratio=lambda j:f(j)/f(j+1)
            c=ratio(k)
            prev=f(k)
            for j in range(k+1,k+41):
                assert ratio(j)<=ratio(j-1) and ratio(j)<=F(j+1,j)
                value=f(j)*c**(j-k)
                assert value>=prev
                prev=value; trade_checks+=1
    result=dict(finite_trade_checks=trade_checks,circuit_census=census,valid_wire_certificates=good,corrupted_certificates_rejected=bad,hierarchy_levels_checked=999,first_hypothetical_crossing=crossing[0],hypothetical_crossings=len(crossing))
    print(json.dumps(result,indent=2))

if __name__=='__main__': main()
