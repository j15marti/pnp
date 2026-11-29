#!/usr/bin/env python3
"""Reproduce first fixed-point counterexample and test every single quadratic hub.
Uses the attached module; fresh full recomputation independently checks persistence.
Run from this directory: python audit.py
"""
import itertools,json,random,time
from pathlib import Path
import original as o
OUT=Path(__file__).resolve().parent

def closure(r, polys):
    w={}
    for p in polys:o.gf2_insert(w,p)
    trace=[len(w)]
    while True:
        u={}
        for p in w.values():
            o.gf2_insert(u,p)
            for i in range(r.n):o.gf2_insert(u,r.mul_vec_by_var(p,1<<i))
        nxt={}
        for k,p in u.items():
            if k<r.d2:o.gf2_insert(nxt,p)
        trace.append(len(nxt))
        if len(nxt)==len(w) or o.gf2_in_span(nxt,1):return nxt,trace
        w=nxt

def remap(p, src, dst):
    q=0
    while p:
        b=p&-p;q^=1<<dst.idx[src.monos[b.bit_length()-1]];p^=b
    return q

def project(w, ext, src):
    # Place all hub-containing monomials ABOVE source monomials.
    order={m:i for i,m in enumerate(src.monos[:src.d2])}
    for m in ext.monos[:ext.d2]:
        if m not in order:order[m]=len(order)
    piv={}
    for p in w.values():
        q=0
        while p:
            b=p&-p;q^=1<<order[ext.monos[b.bit_length()-1]];p^=b
        o.gf2_insert(piv,q)
    return {k:p for k,p in piv.items() if k<src.d2}

def main():
    rng=random.Random(201);r=o.BooleanRingP3(23);attempt=0
    while True:
        cs=o.sample_linear_nae(rng,24,54);attempt+=1
        if cs is None or o.dpll_is_sat(o.nae_to_cnf(cs)):continue
        ps=o.nae_to_polys(r,23,cs)
        fast=o.compute_j2_incremental(r,ps,max_rounds=r.d2+1)
        if not fast[3]:break
    w,trace=closure(r,ps)
    assert len(w)==fast[0] and trace[-1]==trace[-2] and not o.gf2_in_span(w,1)
    pairs=[tuple(sorted((a[0],b[0]))) for c in cs for a,b in itertools.combinations(c,2)]
    assert len(pairs)==len(set(pairs))
    data={'n_total':24,'n_free':23,'m':54,'seed':201,'sample_attempt':attempt,'clauses':cs,'incremental':fast,'fresh_trace':trace}
    (OUT/'counterexample.json').write_text(json.dumps(data,indent=2))
    cnf=o.nae_to_cnf(cs)+[(-24,)]
    (OUT/'counterexample.cnf').write_text('p cnf 24 '+str(len(cnf))+'\n'+'\n'.join(' '.join(map(str,c))+' 0' for c in cnf)+'\n')
    # Independent exhaustive C++ evaluator: assignments of original first 23 bits.
    rows=','.join('{'+','.join(str(v)+','+str(s) for v,s in c)+'}' for c in cs)
    cpp='''#include <cstdio>
#include <cstdint>
int main(){int c[54][6]={ROWS};uint64_t sat=0;for(uint32_t a=0;a<(1u<<23);++a){bool ok=true;for(auto &r:c){int x=((a>>r[0])&1)^r[1],y=((a>>r[2])&1)^r[3],z=((a>>r[4])&1)^r[5];if(x==y&&y==z){ok=false;break;}}sat+=ok;}printf("assignments=8388608 satisfying=%llu\\n",(unsigned long long)sat);return sat?1:0;}
'''.replace('ROWS',rows)
    (OUT/'exhaustive.cpp').write_text(cpp)
    print(json.dumps({k:v for k,v in data.items() if k!='clauses'}),flush=True)
    ext=o.BooleanRingP3(24);base=[remap(p,r,ext) for p in w.values()];hub=1<<23
    results=[];t=time.time()
    for i,j in itertools.combinations(range(23),2):
        g=ext.poly_from_masks([hub,(1<<i)|(1<<j)])
        we,tr=closure(ext,base+[g]);proj=project(we,ext,r)
        results.append({'i':i,'j':j,'rank':len(proj),'gain':len(proj)-len(w),'refuted':o.gf2_in_span(we,1),'trace':tr})
    summary={'hubs_tested':len(results),'positive_gain':sum(z['gain']>0 for z in results),'refuted':sum(z['refuted'] for z in results),'max_gain':max(z['gain'] for z in results),'seconds':time.time()-t}
    (OUT/'hub_results.json').write_text(json.dumps({'summary':summary,'results':results},indent=2))
    print(json.dumps(summary),flush=True)
if __name__=='__main__':main()
