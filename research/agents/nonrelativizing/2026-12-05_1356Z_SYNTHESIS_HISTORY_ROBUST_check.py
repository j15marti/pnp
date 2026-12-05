"""Finite checks for M49-HRC, not an asymptotic proof."""
from itertools import combinations, product

def parity(x): return x.bit_count() & 1
def fiber(evens, mask, y):
    return [u for u in evens if (u & mask) == (y & mask)]
def good(y,u,i): return ((y ^ u) >> i) & 1

n_history=n_pair=n_disjoint=n_two=n_boundary=0
for m in range(1,9):
    full=(1<<m)-1
    evens=[u for u in range(1<<m) if not parity(u)]
    odds=[y for y in range(1<<m) if parity(y)]
    for y in odds:
        for mask in range(full):
            free=[i for i in range(m) if not (mask>>i)&1]
            F=fiber(evens,mask,y)
            assert len(F)==1<<(len(free)-1)
            n_history+=1
            count=sum(good(y,u,free[0]) for u in F)
            assert 2*count>=len(F)
            assert (count==len(F)) if len(free)==1 else (2*count==len(F))
            n_boundary+=1
            count=sum(any(good(y,u,i) for i in free[:2]) for u in F)
            assert 4*count>=3*len(F)
            if len(free)<=2: assert count==len(F)
            else: assert 4*count==3*len(F)
            n_two+=1
    for y,z in combinations(odds,2):
        mask=full^(y^z)
        F=fiber(evens,mask,y)
        assert F==fiber(evens,mask,z) and F
        n_pair+=1
        for u in F:
            for i in range(m):
                assert good(y,u,i)+good(z,u,i)<=1
                n_disjoint+=1
n_general=0
m=3; full=(1<<m)-1
for cmask in range(1,1<<(1<<m)):
    C=[u for u in range(1<<m) if (cmask>>u)&1]
    targets=[u for u in range(1<<m) if not (cmask>>u)&1]
    for y,z in combinations(targets,2):
        common=full^(y^z)
        F=fiber(C,common,y)
        if F:
            assert all(good(y,u,i)+good(z,u,i)<=1 for u in F for i in range(m))
        else:
            assert all(any((common>>i)&1 and good(y,u,i) and good(z,u,i) for i in range(m)) for u in C)
        n_general+=1
print(dict(histories=n_history,odd_target_pairs=n_pair,disjoint_response_checks=n_disjoint,two_bit_local=n_two,half_threshold=n_boundary,general_code_pairs=n_general))
