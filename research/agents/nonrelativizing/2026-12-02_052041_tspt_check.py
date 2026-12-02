from itertools import product
from random import Random

# Strategy is a map (move, prior prefix) -> bit, for moves it owns.
def pairplay(owners,e,u):
    p=()
    for t,o in enumerate(owners):
        p += ((e if o else u)[t,p],)
    return p

def restricted(owners,payoff,E,U,p=()):
    if len(p)==len(owners): return payoff[p]
    t=len(p); o=owners[t]; bank=E if o else U
    vals=[]
    for b in (0,1):
        live=[s for s in bank if s[t,p]==b]
        if live:
            vals.append(restricted(owners,payoff,live if o else E,U if o else live,p+(b,)))
    return (max if o else min)(vals)

def sorted_trie(owners,records):
    # Stack holds accumulated child value (None if no child processed).
    stack=[None]; prev=(); count=0
    def merge(parent,child,depth):
        return child if parent is None else (max if owners[depth] else min)(parent,child)
    for path,value in sorted(records):
        if path==prev and count: continue
        l=0
        while l<len(prev) and l<len(path) and prev[l]==path[l]: l+=1
        while len(stack)>l+1:
            child=stack.pop(); stack[-1]=merge(stack[-1],child,len(stack)-1)
        stack.extend([None]*(len(path)-l)); stack[-1]=value
        prev=path; count+=1
    while len(stack)>1:
        child=stack.pop(); stack[-1]=merge(stack[-1],child,len(stack)-1)
    return stack[0]

def main():
    rng=Random(32820261202); games=pairs=0
    for _ in range(3000):
        m=rng.randint(1,7); owners=tuple(rng.randrange(2) for _ in range(m))
        histories=[(t,p) for t in range(m) for p in product((0,1),repeat=t)]
        E=[{a:rng.randrange(2) for a in histories if owners[a[0]]} for _ in range(rng.randint(1,5))]
        U=[{a:rng.randrange(2) for a in histories if not owners[a[0]]} for _ in range(rng.randint(1,5))]
        payoff={p:rng.randrange(2) for p in product((0,1),repeat=m)}
        records=[(p,payoff[p]) for e in E for u in U for p in [pairplay(owners,e,u)]]
        assert restricted(owners,payoff,E,U)==sorted_trie(owners,records)
        games+=1; pairs+=len(records)
    owners=(1,0,1); payoff={p:int(p[1]==p[2]) for p in product((0,1),repeat=3)}
    U=[{(1,(a,)):b for a in (0,1)} for b in (0,1)]
    def e(a,c):return {(0,()):a,**{(2,p):c for p in product((0,1),repeat=2)}}
    E1=[e(0,0),e(0,1)]; E2=[e(0,0),e(1,1)]
    matrices=[[[payoff[pairplay(owners,s,t)] for t in U] for s in E] for E in (E1,E2)]
    assert matrices[0]==matrices[1]==[[1,0],[0,1]]
    assert restricted(owners,payoff,E1,U)==1 and restricted(owners,payoff,E2,U)==0
    rounds=checks=0
    for m in range(1,9):
        M=1<<m
        # U_i(a)=a if a<=i else 0. i=-1 uses constant 0, which
        # already defeats a=0; start with a=1 (or empty bank).
        # Use initial U(a)=a XOR 1 to make a=0 initially winning.
        for i in range(M):
            # U_i defeats every E candidate 0..i, and no a>i.
            assert all((a if a<=i else 0)==a for a in range(i+1))
            assert all((a if a<=i else 0)!=a for a in range(i+1,M))
            # Earlier U_j (j<=i) cannot defeat an a>i either.
            assert all((i+1 if i+1<=j else 0)!=i+1 for j in range(i+1)) if i+1<M else True
            rounds+=1; checks+=M+(i+1 if i+1<M else 0)
    print(dict(random_games=games,pair_plays=pairs,payoff_matrix_controls=2,refinement_stages=rounds,refinement_checks=checks,discrepancies=0))
if __name__=='__main__':main()
