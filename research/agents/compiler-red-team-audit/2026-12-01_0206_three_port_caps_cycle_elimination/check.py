import networkx as nx,itertools
A=[(0,1,2),(0,1,3),(0,2,3),(1,2,3)]
B=[(0,1,2),(0,1,3),(0,2,3),(4,6,7),(4,5,8),(5,6,3),(4,7,8),(5,8,1),(6,7,2)]
C=[(0,3,4),(0,1,5),(1,2,6),(2,3,7),(0,4,5),(1,5,6),(2,6,7),(3,4,7)]
D=[(0,2,3),(1,2,5),(0,3,4),(1,4,5),(2,3,5),(6,7,8),(6,4,9),(0,7,10),(6,8,9),(1,9,10),(7,8,10)]
E=[(0,2,3),(0,1,4),(1,2,5),(0,3,4),(2,3,5),(6,9,1),(6,7,10),(7,8,11),(8,9,12),(6,5,10),(7,10,11),(8,11,12),(9,4,12)]
def splice(P,c,Q,v,perm=(0,1,2)):
    n=len(P); rows=[i for i,r in enumerate(Q) if v in r]; link={r:P[c][perm[j]] for j,r in enumerate(rows)}; rename={x:n+j for j,x in enumerate(i for i in range(len(Q)) if i!=v)}
    return [r for i,r in enumerate(P) if i!=c]+[tuple(link[i] if x==v else rename[x] for x in r) for i,r in enumerate(Q)]
F=A
for c in (3,2,1): F=splice(F,c,B,0)
def validate(P):
    n=len(P); G=nx.Graph();G.add_nodes_from(range(2*n));G.add_edges_from((v,n+c) for c,row in enumerate(P) for v in row)
    assert all(len(set(r))==3 for r in P) and all(d==3 for _,d in G.degree()) and nx.is_connected(G) and nx.check_planarity(G)[0]
def feasible(rows,pins={}):
    def rec(x):
        x=dict(x)
        while True:
            changed=False
            for row,t in rows:
                free=[v for v in row if v not in x]; k=t-sum(x.get(v,0) for v in row)
                if k<0 or k>len(free):return False
                if free and (k==0 or k==len(free)):
                    x.update((v,int(k!=0)) for v in free);changed=True
            if not changed:break
        for row,t in rows:
            free=[v for v in row if v not in x]
            if free:return any(rec(dict(x,**{} )|{free[0]:b}) for b in (0,1))
        return True
    return rec(pins)
words=list(itertools.product((0,1),repeat=3))
def support(P,i,typ):
    if typ=='out':
        rows=[(r,1) for j,r in enumerate(P) if j!=i];return [w for w in words if feasible(rows,dict(zip(P[i],w)))]
    inc=[j for j,r in enumerate(P) if i in r];return [w for w in words if feasible([(tuple(v for v in r if v!=i),1-(w[inc.index(j)] if j in inc else 0)) for j,r in enumerate(P)])]
cap={'out0':(A,0,(0,0,0)),'out1':(B,0,(1,0,0)),'out2':(C,0,(1,1,0)),'out3':(F,0,(1,1,1)),'in0':(B,1,(0,0,0)),'in1':(E,1,(0,0,1)),'in2':(D,0,(1,1,0)),'in3':(B,0,(1,1,1))}
for key,(P,i,w) in cap.items():
    validate(P);assert support(P,i,key[:-1])==[w];print(key,len(P),w)
count=sat=0
for k,(P,c,w) in cap.items():
    if not k.startswith('out'):continue
    for l,(Q,v,z) in cap.items():
        if not l.startswith('in'):continue
        for perm in itertools.permutations(range(3)):
            R=splice(P,c,Q,v,perm);validate(R);expected=tuple(w[j] for j in perm)==z;actual=feasible([(r,1) for r in R]);assert expected==actual;(count,sat)=(count+1,sat+actual)
print('glues',count,'sat',sat,'unsat',count-sat)
from fractions import Fraction as f
q1,b1,q2,b2,a1,a2,s1,s2=map(f,['.3','1.2','.4','.5','1.5','1.1','1.2','.5'])
t1=(q1+b1*q2)/(1-b1*b2);t2=q2+b2*t1
assert t1==max(a1,q1+b1*t2) and t2==max(a2,q2+b2*t1)
S1=max(s1,b1*s2);S2=max(s2,b2*s1);assert S1==max(s1,b1*S2) and S2==max(s2,b2*S1)
print('hierarchy example',t1,t2,S1,S2,t2+2*S2)
