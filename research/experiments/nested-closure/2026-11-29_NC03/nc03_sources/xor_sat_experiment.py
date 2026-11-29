#!/usr/bin/env python3
"""Exact clause-table SAT experiment: AND join, XOR parity, and XOR-based existential elimination."""
import argparse, random, time
from collections import defaultdict

def eval_clause(clause, assignment):
    return any((assignment[abs(l)] if l > 0 else not assignment[abs(l)]) for l in clause)

def local_table(clause):
    scope=tuple(sorted({abs(l) for l in clause}))
    rows=set()
    for mask in range(1<<len(scope)):
        a={v:(mask>>i)&1 for i,v in enumerate(scope)}
        if eval_clause(clause,a):
            rows.add(mask)
    return scope,rows

def join(a,b):
    sa,ra=a; sb,rb=b
    scope=tuple(sorted(set(sa)|set(sb)))
    ia=[scope.index(v) for v in sa]; ib=[scope.index(v) for v in sb]
    def project(mask,indices):
        return sum(((mask>>j)&1)<<i for i,j in enumerate(indices))
    return scope,{mask for mask in range(1<<len(scope)) if project(mask,ia) in ra and project(mask,ib) in rb}

def eliminate(table,var):
    scope,rows=table
    if var not in scope: return table
    j=scope.index(var)
    remaining=tuple(v for v in scope if v!=var)
    # existential OR(a,b) = a XOR b XOR (a AND b)
    out=set()
    for mask in range(1<<len(remaining)):
        def embed(bit):
            vals={v:(mask>>i)&1 for i,v in enumerate(remaining)}
            vals[var]=bit
            return sum(vals[v]<<i for i,v in enumerate(scope))
        a=int(embed(0) in rows); b=int(embed(1) in rows)
        if a^b^(a&b):out.add(mask)
    return remaining,out

def run(clauses):
    tables=[local_table(c) for c in clauses]
    # Exact bucket elimination: join all clauses containing the variable,
    # then eliminate that variable; retain other clauses for later.
    peak_rows=max((len(t[1]) for t in tables),default=1)
    peak_width=max((len(t[0]) for t in tables),default=0)
    for var in sorted({abs(l) for c in clauses for l in c}):
        bucket=[t for t in tables if var in t[0]]
        tables=[t for t in tables if var not in t[0]]
        if not bucket:continue
        merged=bucket[0]
        for t in bucket[1:]:
            merged=join(merged,t)
            peak_rows=max(peak_rows,len(merged[1]))
            peak_width=max(peak_width,len(merged[0]))
        merged=eliminate(merged,var)
        peak_rows=max(peak_rows,len(merged[1]))
        tables.append(merged)
    sat=all(bool(t[1]) for t in tables)
    return sat,peak_rows,peak_width

def brute(clauses,n):
    return any(all(eval_clause(c,{v:(mask>>(v-1))&1 for v in range(1,n+1)}) for c in clauses) for mask in range(1<<n))

def main():
    ap=argparse.ArgumentParser()
    ap.add_argument('--max-n',type=int,default=10)
    ap.add_argument('--seed',type=int,default=17)
    args=ap.parse_args()
    rng=random.Random(args.seed)
    print('n,clauses,sat,peak_rows,peak_width,seconds,verified')
    for n in range(3,args.max_n+1):
        for kind in ('random','contradiction'):
            clauses=[]
            for _ in range(4*n):
                vs=rng.sample(range(1,n+1),3)
                clauses.append(tuple(v if rng.randrange(2) else -v for v in vs))
            if kind=='contradiction':
                clauses.extend([(1,1,1),(-1,-1,-1)])
            start=time.perf_counter()
            sat,peak,width=run(clauses)
            elapsed=time.perf_counter()-start
            truth=brute(clauses,n)
            print(f'{n},{len(clauses)},{sat},{peak},{width},{elapsed:.5f},{sat==truth}')
            assert sat==truth
if __name__=='__main__':main()
