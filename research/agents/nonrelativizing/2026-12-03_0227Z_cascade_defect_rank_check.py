#!/usr/bin/env python3
"""Finite checks for DSR-1, using exhaustive enumeration, not a SAT solver."""
from itertools import combinations, product

def rank(rows):
    piv = {}
    for row in rows:
        while row:
            k = row.bit_length()-1
            if k in piv: row ^= piv[k]
            else:
                piv[k] = row
                break
    return len(piv)

def columns(rows, n):
    return [sum(((row >> j) & 1) << i for i,row in enumerate(rows)) for j in range(n)]

def valid_for_basis(cols, basis, i):
    return all(not ((cols[j] >> i) & 1) for j in basis)

def check_matrix(rows, n):
    cols = columns(rows,n)
    r = rank(rows)
    assert r == rank(cols)
    valid = [i for i,row in enumerate(rows) if row == 0]
    bases = 0
    for js in combinations(range(n),r):
        if rank([cols[j] for j in js]) != r: continue
        bases += 1
        assert [i for i in range(len(rows)) if valid_for_basis(cols,js,i)] == valid
        # For every arbitrary root-label vector, both polarity queries agree.
        for labels in range(1 << len(rows)):
            for b in (0,1):
                assert any(valid_for_basis(cols,js,i) and ((labels >> i)&1)==b for i in range(len(rows))) == any(((labels>>i)&1)==b for i in valid)
    assert bases
    # Adaptive candidate/defect search, adversarial deterministic order.
    bank=[]
    while True:
        cand=next((i for i in reversed(range(len(rows))) if valid_for_basis(cols,bank,i)),None)
        if cand is None: assert not valid; break
        if not rows[cand]: assert cand in valid; break
        j=(rows[cand] & -rows[cand]).bit_length()-1
        assert rank([cols[k] for k in bank+[j]])==len(bank)+1
        bank.append(j)
        assert len(bank)<=r
    return bases

def subset_family(d):
    n=1<<d
    cand=[]; defect=[]
    for a in range(n):
        v=[int((s&a)==s) for s in range(n)]
        ds=[]
        for s in range(n):
            if s==0: target=1
            elif s.bit_count()==1: target=0
            else:
                lo=s&-s
                target=v[lo]&v[s^lo]
            ds.append(v[s]^target)
        assert all(ds[s]==(int(bool(a&s)) if s.bit_count()==1 else 0) for s in range(n))
        cand.append(sum(b<<i for i,b in enumerate(v)))
        defect.append(sum(b<<i for i,b in enumerate(ds)))
    assert rank(cand)==n
    assert rank(defect)==d
    assert [i for i,row in enumerate(defect) if not row]==[0]
    return n*n

def game_checks():
    # States 0,1 terminal with values 0,1; nodes 2,3 choose children
    # from strictly earlier indices. Candidate is a region mask and label b.
    checks=0
    for op2,op3 in product((0,1),repeat=2): # 0=AND,1=OR
        for c2 in product(range(2),repeat=2):
            for c3 in product(range(3),repeat=2):
                ops={2:op2,3:op3}; ch={2:c2,3:c3}
                truth=[0,1]
                for z in (2,3):
                    a,b=(truth[k] for k in ch[z]); truth.append((a|b) if ops[z] else (a&b))
                for root in range(4):
                    rows=[]; labels=[]
                    for b in (0,1):
                        for mask in range(16):
                            inreg=lambda z: (mask>>z)&1
                            # For b=0, swap existential and universal owners.
                            viol=[not inreg(root)]
                            for z in range(4):
                                if not inreg(z): bad=0
                                elif z<2: bad=int(z!=b)
                                else:
                                    c,d=(inreg(k) for k in ch[z])
                                    existential=(ops[z]==b)
                                    bad=not ((c|d) if existential else (c&d))
                                viol.append(int(bad))
                            row=sum(int(q)<<j for j,q in enumerate(viol))
                            rows.append(row);labels.append(b)
                            if row==0: assert b==truth[root]
                    assert any(row==0 for row in rows)
                    cols=columns(rows,5);r=rank(cols)
                    for js in combinations(range(5),r):
                        if rank([cols[j] for j in js])==r:
                            assert {labels[i] for i in range(32) if valid_for_basis(cols,js,i)}=={truth[root]}
                            checks+=1
    return checks

if __name__=='__main__':
    count=0
    for rows in product(range(8),repeat=3): count+=check_matrix(rows,3)
    cells=sum(subset_family(d) for d in range(1,9))
    # Feasible zero row + every singleton bad candidate: rank full.
    for d in range(1,9):
        n=1<<d
        rows=[0]+[1<<j for j in range(n)]
        assert rank(rows)==n
        assert rank(columns(rows,n))==n
        # Omitting any column leaves the corresponding bad row unexcluded.
        assert all(rows[j+1] & ((n and (1<<n)-1) ^ (1<<j)) == 0 for j in range(n))
    print('matrices=512; independent column bases=',count)
    print('subset-family candidate/state pairs=',cells)
    print('full-rank feasible controls=8; game basis/polarity checks=',game_checks())
    print('assertion failures=0')
