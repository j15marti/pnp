from itertools import product
ANCHORS=[(1,'p','a','b'),(-1,'p','a','b'),(1,'b','p','a')]
RAILS=['L+','L-','H+','H-']
G=ANCHORS+[(-1,v,'b','a') for v in RAILS[:2]]+[(1,v,'a','b') for v in RAILS[2:]]+[(1,'p','L+','L-'),(-1,'a','L+','L-'),(1,'b','H+','H-'),(-1,'p','H+','H-')]+[(-1,'L'+s,'H'+s,'a') for s in '+-']
def ok(c,d):
    s,A,B,C=c
    return s*(d[A]-d[B])>0 or s*(d[A]-d[C])>0
def val(t,h=3):
    return {'a':1,'p':2,'b':h,'L+':1+t,'L-':2-t,'H+':h-1+t,'H-':h-t}
def native_clause(signs):
    s,t,u=signs
    return (-1,'L'+('-' if s=='+' else '+')+'0','H'+t+'1','H'+u+'2')
names=['a','p','b']+RAILS
solutions=[]
for vs in product(range(1,4),repeat=len(names)):
    d=dict(zip(names,vs))
    if all(ok(c,d) for c in G): solutions.append(d)
assert sorted(solutions,key=lambda d:d['L+'])==[val(0),val(1)]
assert all(len(set(c[1:]))==3 for c in G)
for t in [0,1]: assert all(ok(c,val(t,4)) for c in G)
def thresholds(c):
    s,a,b,d=c
    for k in range(1,4):
        if s==1: yield [(a,k+1,1),(b,k,-1),(d,k,-1)]
        else: yield [(a,k,-1),(b,k+1,1),(d,k+1,1)]
def evalcl(cl,d): return any((d[v]>=k)==(s==1) for v,k,s in cl)
checks=0
for vs in product(range(1,4),repeat=3):
    d=dict(zip('ABC',vs))
    for s in [-1,1]:
        c=(s,'A','B','C'); assert ok(c,d)==all(evalcl(cl,d) for cl in thresholds(c)); checks+=1
def atom(v,k):
    idx=int(v[-1]) if v[-1].isdigit() else 0
    name=v[:-1] if v[-1].isdigit() else v
    t0,t1=[int(val(t)[name]>=k) for t in (0,1)]
    if t0==t1:return bool(t0)
    return (idx+1)*(1 if t1 else -1)
def image(cl):
    out=set()
    for v,k,s in cl:
        a=atom(v,k)
        if isinstance(a,bool):
            if a==(s==1):return None
        else:
            a*=s
            if -a in out:return None
            out.add(a)
    return frozenset(out)
for c in G:
    for cl in thresholds(c): assert image(cl) is None
for v in names: assert image([(v,3,-1),(v,2,1)]) is None
boundary=0
for signs in product('+-',repeat=3):
    c=native_clause(signs)
    expect=frozenset((i+1)*(1 if s=='+' else -1) for i,s in enumerate(signs))
    assert [a for cl in thresholds(c) if (a:=image(cl)) is not None]==[expect]
    for bits in product((0,1),repeat=3):
        for h in (3,4):
            d={v+str(i):val(t,h)[v] for i,t in enumerate(bits) for v in RAILS}
            truth=any(t==(s=='+') for t,s in zip(bits,signs))
            assert ok(c,d)==(truth if h==3 else True); boundary+=1
print('rail assignments examined',3**len(names),'valid height-3 rails',len(solutions),'threshold truth checks',checks,'boundary checks',boundary,'all passed')
