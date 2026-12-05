import random
R=random.Random(20261204)
def span(b):
    s={0}
    for x in b: s |= {x^y for y in s}
    return s
def basis(s):
    b=[]; a={0}
    for x in sorted(s):
        if x not in a: b.append(x); a |= {x^y for y in a}
    return b
def join(a,b): return {x^y for x in a for y in b}
def ev(x,v): return (x&v).bit_count()%2
def key(x,b): return tuple(ev(x,v) for v in b)
def coords(b):
    m={0:0}
    for i,x in enumerate(b):m.update({v^x:k|(1<<i) for v,k in list(m.items())})
    return m
def apply(k,a): return sum(a[j] for j in range(len(a)) if k>>j&1)%2
checks=0; nodes=0; cases=0
for _ in range(1200):
    d=R.randrange(1,8); m=R.randrange(1,12)
    fs=[(R.randrange(1<<d),R.randrange(1<<d),R.randrange(2),R.randrange(2)) for j in range(m)]
    xs=range(1<<d)
    def good(j,x):
        a,b,c,e=fs[j];return not ((ev(x,a)^c)&(ev(x,b)^e))
    def space(I):return span([a for j in I for a in fs[j][:2]])
    def visit(I):
        global checks,nodes
        nodes+=1; U=space(I); O=space(set(range(m))-set(I)); B=U&O; bb=basis(B)
        exact={key(x,bb) for x in xs if all(good(i,x) for i in I)}
        if len(I)==1: return U,bb,exact,0
        l=len(I)//2; L=I[:l]; RR=I[l:]
        UL,bl,ml,dl=visit(L); UR,br,mr,dr=visit(RR)
        C=UL&UR; assert span(bl)&span(br)==C; checks+=1
        assert B<=join(span(bl),span(br)); checks+=1
        # use all linear assignments on combined interface, not full original x
        D=basis(join(span(bl),span(br))); dc=coords(D)
        out=set()
        for v in range(1<<len(D)):
            a=tuple((v>>j)&1 for j in range(len(D)))
            if tuple(apply(dc[x],a) for x in bl) in ml and tuple(apply(dc[x],a) for x in br) in mr:
                out.add(tuple(apply(dc[x],a) for x in bb))
        assert out==exact; checks+=1
        # recover child boundary from arbitrary decompositions of parent boundary vectors
        pl=[];pr=[]
        for b in bb:
            a=next(a for a in UL if a^b in UR);pl.append(a);pr.append(a^b)
        assert span(basis(C)+pl)==span(bl); checks+=1
        assert span(basis(C)+pr)==span(br); checks+=1
        return U,bb,out,dl+dr+len(basis(C))
    order=list(range(m));R.shuffle(order)
    U,B,M,defect=visit(order)
    assert not B and bool(M)==any(all(good(j,x) for j in order) for x in xs); checks+=1
    assert defect==sum(len(basis(space([j]))) for j in order)-len(basis(U));checks+=1
    cases+=1
print(f'cases={cases}, nodes={nodes}, assertions={checks}')
