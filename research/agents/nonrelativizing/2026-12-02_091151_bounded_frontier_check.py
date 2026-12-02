from itertools import product, combinations
from random import Random

# None is absorbing overflow. States are canonical frozensets.
def step(A, R, K):
    if A is None: return None
    B=frozenset(y for x in A for y in R[x])
    return B if len(B)<=K else None

def run(A, Rs, K):
    for R in Rs: A=step(A,R,K)
    return A

def path_endpoints(A, Rs):
    return {p[-1] for p in product(range(len(Rs[0])),repeat=len(Rs)+1)
            if p[0] in A and all(p[i+1] in R[p[i]] for i,R in enumerate(Rs))} if Rs else set(A)

def leaf(A, B, Rs, K):
    if A is None: return B is None
    overflow=any(len(path_endpoints(A, Rs[:i]))>K for i in range(1,len(Rs)+1))
    if B is None: return overflow
    if overflow: return False
    E=path_endpoints(A,Rs)
    return all(b in E for b in B) and not(E-set(B))

def game(A, Rs, P, K, states, universal, levels):
    if levels==0: return any(P(B) and leaf(A,B,Rs,K) for B in states)
    cut=len(Rs)//2
    pieces=(Rs[:cut],Rs[cut:])
    def bank(vals):
        endpoints=(A,)+vals
        if not universal:
            return P(vals[-1]) and all(game(endpoints[i],pieces[i],lambda b,i=i:b==vals[i],K,states,True,levels-1) for i in range(2))
        return P(vals[-1]) or any(game(endpoints[i],pieces[i],lambda b,i=i:b!=vals[i],K,states,False,levels-1) for i in range(2))
    return (all if universal else any)(bank(v) for v in product(states,repeat=2))

def main():
    rng=Random(328); leaf_count=game_count=0
    for _ in range(240):
        n=rng.choice([2,3]); K=rng.randrange(1,n+1)
        states=[None]+[frozenset(c) for i in range(K+1) for c in combinations(range(n),i)]
        Rs=[tuple(frozenset(j for j in range(n) if rng.randrange(2)) for i in range(n)) for t in range(rng.randrange(1,5))]
        for A,B in product(states,repeat=2):
            assert leaf(A,B,Rs,K)==(run(A,Rs,K)==B)
            leaf_count+=1
        A=rng.choice(states); B=rng.choice(states)
        for universal,neg,levels in product([False,True],[False,True],[1,2]):
            P=lambda b:(b==B)^neg
            assert game(A,Rs,P,K,states,universal,levels)==P(run(A,Rs,K))
            game_count+=1
    for w in range(1,9):
        n=1<<w
        A=frozenset([0]); Rs=[tuple(frozenset([i,i^(1<<j)]) for i in range(n)) for j in range(w)]
        Rs.append(tuple(frozenset([0]) for _ in range(n)))
        assert len(run(A,Rs[:-1],n))==n and run(A,Rs,n)==A
        assert run(A,Rs,n-1) is None
    print({'leaf_tests':leaf_count,'game_tests':game_count,'overflow_falsifiers':8,'discrepancies':0})
if __name__=='__main__': main()
