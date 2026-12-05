"""M49-KTL: finite controls; no SAT oracle and no performance benchmark."""
from itertools import combinations
from collections import Counter
from random import Random


def parity(x): return x.bit_count() & 1

def conn(m, edges, omit=-1):
    vertices=set(range(m))-{omit}
    seen={min(vertices)}
    while True:
        nxt=seen|{v for a,b in edges if a!=omit and b!=omit for u,v in [(a,b),(b,a)] if u in seen}
        if nxt==seen: return seen==vertices
        seen=nxt


def anf_degree(table):
    a=table[:]
    n=(len(a)-1).bit_length()
    for i in range(n):
        b=1<<i
        for j in range(len(a)):
            if j&b: a[j]^=a[j^b]
    return max((j.bit_count() for j,x in enumerate(a) if x), default=-1)


def prefix_codes(lengths):
    code=0; last=0; out={}
    for v in sorted(range(len(lengths)),key=lambda v:(lengths[v],v)):
        L=lengths[v]
        code <<= L-last
        assert code < (1<<L)
        out[v]=format(code,f'0{L}b') if L else ''
        code+=1; last=L
    return out


def check_graph(m, edges, charges, stats):
    inc=[[j for j,e in enumerate(edges) if v in e] for v in range(m)]
    deg=list(map(len,inc)); n=len(edges)
    M=sum(1<<(k-1) for k in deg); D=(M-1).bit_length()
    codes=prefix_codes([D-k+1 for k in deg])
    # Precompute exact local patterns and even syndrome for every edge assignment.
    pats=[tuple(sum(((x>>j)&1)<<i for i,j in enumerate(I)) for I in inc) for x in range(1<<n)]
    syn=[sum(parity(p)<<v for v,p in enumerate(P)) for P in pats]
    assert len(set(syn))==1<<(m-1)
    for c in charges:
        labels=[(v,p) for v,k in enumerate(deg) for p in range(1<<k) if parity(p)!=((c>>v)&1)]
        idx={z:i for i,z in enumerate(labels)}
        assert len(labels)==M
        unique=set(); out=[]; cert=[]
        for x,(P,s) in enumerate(zip(pats,syn)):
            mismatch=c^s
            assert parity(mismatch)==1
            if mismatch.bit_count()==1:
                v=mismatch.bit_length()-1; unique.add((v,P[v]))
            # Independent prefix traversal, odd subgroup always exists.
            group=list(range(m)); prefix=''
            while len(group)>1:
                left=[v for v in group if codes[v].startswith(prefix+'0')]
                right=[v for v in group if codes[v].startswith(prefix+'1')]
                if parity(sum(1<<v for v in left)&mismatch):
                    group=left; prefix+='0'
                else:
                    group=right; prefix+='1'
                assert group
            v=group[0]; assert (mismatch>>v)&1
            out.append(1<<idx[v,P[v]])
            violated=[(u,P[u]) for u in range(m) if (mismatch>>u)&1]
            cert.append(len(violated)&1)
            stats['assignment_checks']+=1
        assert unique==set(labels)
        assert anf_degree(out)==D
        assert anf_degree(cert)==0
        stats['charge_graph_instances']+=1
        stats['unique_clause_witnesses']+=len(unique)
        stats['exact_vector_ANF_checks']+=1


def bank_identifies(bank, odd):
    # Two targets indistinguishable iff each query admits a common mismatch.
    return all(any(((c^s)&(d^s))==0 for s in bank) for c,d in combinations(odd,2))


def main():
    stats=Counter(); rng=Random(49)
    for m in (3,4,5,6):
        E=list(combinations(range(m),2))
        if m<=4: masks=range(1<<len(E))
        else: masks=[(1<<len(E))-1]+rng.sample(range(1<<len(E)),100)
        for mask in masks:
            edges=[e for i,e in enumerate(E) if (mask>>i)&1]
            if len(edges)>11 or not conn(m,edges) or any(not conn(m,edges,v) for v in range(m)): continue
            charges=[c for c in range(1<<m) if parity(c)]
            if m>=5: charges=rng.sample(charges,min(4,len(charges)))
            check_graph(m,edges,charges,stats); stats['graphs']+=1
    m=4; even=[s for s in range(1<<m) if not parity(s)]; odd=[s for s in range(1<<m) if parity(s)]
    for mask in range(1<<len(even)):
        bank=[s for j,s in enumerate(even) if (mask>>j)&1]
        missing=set(even)-set(bank)
        assert bank_identifies(bank,odd)==all((a^b).bit_count()>=4 for a,b in combinations(missing,2))
        stats['exhaustive_bank_checks']+=1
    for m in (4,8,16):
        even=[s for s in range(1<<m) if not parity(s)]
        def xor_indices(s):
            x=0
            for j in range(m):
                if (s>>j)&1: x^=j
            return x
        missing=[s for s in even if xor_indices(s)==0]
        assert len(missing)*m==len(even)
        neighbors=[s^(1<<j) for s in missing for j in range(m)]
        assert len(neighbors)==len(set(neighbors))==len(even)
        if m<=8:
            assert bank_identifies(list(set(even)-set(missing)),[s for s in range(1<<m) if parity(s)])
        stats['extended_Hamming_neighbor_checks']+=len(neighbors)
    # Adaptive decoding, deliberately adversarial choice of any mismatch.
    for m in range(2,9):
        for c in range(1<<m):
            if not parity(c):continue
            known=0; values=0
            for _ in range(m-1):
                free=((1<<m)-1)^known
                s=values
                if parity(s): s^=free&-free
                assert not parity(s) and (s&known)==values
                mismatch=c^s
                choices=[j for j in range(m) if (mismatch>>j)&1]
                j=rng.choice(choices); assert not ((known>>j)&1)
                known|=1<<j; values|=(1^((s>>j)&1))<<j
                stats['adaptive_responses']+=1
            free=((1<<m)-1)^known
            values|=(1^parity(values))*free
            assert values==c
            stats['adaptive_recoveries']+=1
    print(dict(sorted(stats.items())))
    print('PASS: zero assertion failures')


if __name__=='__main__': main()
