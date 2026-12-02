#!/usr/bin/env python3
"""Finite checks for UTC-1. No asymptotic claim is inferred from testing."""
from itertools import product
from functools import lru_cache


def check_tableau():
    count = proposal_count = selector_count = 0
    for rule in range(256):
        def local(a,b,c):
            return (rule >> (4*a+2*b+c)) & 1
        for row in product(range(2), repeat=4):
            rows = [row]
            for _ in range(3):
                old = rows[-1]
                rows.append(tuple(local(old[(i-1)%4],old[i],old[(i+1)%4]) for i in range(4)))
            @lru_cache(None)
            def claim(t,i,b):
                if t == 0:
                    return row[i] == b
                return any(local(*triple)==b and proposal(t,i,triple) for triple in product(range(2),repeat=3))
            @lru_cache(None)
            def proposal(t,i,triple):
                return all(claim(t-1,(i+j-1)%4,triple[j]) for j in range(3))
            for t in range(4):
                for i in range(4):
                    for b in range(2):
                        assert claim(t,i,b) == (rows[t][i]==b)
                        count += 1
                    assert any(claim(t,i,b) for b in range(2))
                    assert int(claim(t,i,1)) == rows[t][i]
                    selector_count += 1
                    if t:
                        for triple in product(range(2),repeat=3):
                            assert proposal(t,i,triple) == all(triple[j]==rows[t-1][(i+j-1)%4] for j in range(3))
                            proposal_count += 1
    return count, proposal_count, selector_count


def check_regions():
    region_checks=union_checks=default_checks=0
    for f in product(range(2),repeat=4):
        valid=[]
        for mask in range(1<<8):
            safe=all(not ((mask>>(2*x+b))&1) or b==f[x] for x in range(4) for b in range(2))
            if not safe:
                continue
            valid.append(mask)
            coverage=sum(any((mask>>(2*x+b))&1 for b in range(2)) for x in range(4))
            c0=sum(((mask>>(2*x+1))&1)==f[x] for x in range(4))
            c1=sum((1-((mask>>(2*x))&1))==f[x] for x in range(4))
            assert c0+c1==4+coverage
            default_checks+=1
            if coverage==4:
                assert tuple((mask>>(2*x+1))&1 for x in range(4))==f
            region_checks+=1
        for a,b in product(valid,repeat=2):
            assert a|b in valid
            union_checks+=1
    return region_checks,union_checks,default_checks


def check_counting():
    checked=0
    for m in range(10,16):
        M=1<<m
        g=M//(128*m)
        wires=m+g+2
        circuit_bound=(g+1)*wires*(16*wires*wires)**g
        term=1
        ball=term
        for j in range(1,M//4+1):
            term=term*(M-j+1)//j
            ball+=term
        assert circuit_bound*ball < 1<<M
        checked+=1
    return checked


if __name__=='__main__':
    print('tableau claims, proposals, selectors:',check_tableau())
    print('safe regions, unions, two-default identities:',check_regions())
    print('exact finite counting controls:',check_counting())
    print('All assertions passed.')
