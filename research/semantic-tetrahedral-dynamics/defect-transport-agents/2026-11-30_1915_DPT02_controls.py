"""Save the companion scripts as dpt02_octa.py and dpt02_faces.py."""
import networkx as nx
from dpt02_faces import solve
from dpt02_octa import parity_certificate

def graph(C):
 n=len(C);G=nx.Graph();G.add_edges_from((n+c,i) for i,cs in enumerate(C) for c in cs);co=nx.bipartite.color(G);X=sorted(i for i in G if co[i]==0);Y=sorted(i for i in G if co[i]==1);yi={i:j for j,i in enumerate(Y)}
 assert X==list(range(n))
 return G,[sorted(yi[j] for j in G[i]) for i in X]

def prism(n):return [sorted(((i-1)%n,i,(i+1)%n)) for i in range(n)]
def grid(r):
 C=[[j+24*(i//24) for j in prism(24)[i%24]] for i in range(24*r*r)]
 def swap(a,i,b,j):
  x=24*a+i;y=24*b+j;u=24*a+(i+1)%24;v=24*b+(j+1)%24;C[x]=sorted(v if c==u else c for c in C[x]);C[y]=sorted(u if c==v else c for c in C[y])
 for i in range(r):
  for j in range(r):
   k=i*r+j
   if i+1<r:swap(k,14,k+r,2)
   if j+1<r:swap(k,8,k+1,20)
 return C

def tube(m):
 L=2*m+1;n=3*L+6;C=[[] for _ in range(n)];inner=3*L;X=[0,2,4,7,9,11];Y=[3,5,6,8,10];xp={v:3*L+i for i,v in enumerate(X)};yp={v:3*L+1+i for i,v in enumerate(Y)}
 for j in range(L):
  for i in range(3):
   c=3*j+i;C[3*j+i].append(c);C[3*j+(i+1)%3].append(c)
   v=3*(j+1)+i if j<L-1 else xp[[0,2,7][i]];C[v].append(c)
 for i in range(3):C[i].append(inner)
 edges=[(i,(i+1)%6) for i in range(6)]+[(6+i,6+(i+1)%6) for i in range(6)]+[(i,i+6) for i in range(6)]
 for u,v in edges:
  if v in xp:u,v=v,u
  if v in yp:C[xp[u]].append(yp[v])
 assert all(len(a)==3 for a in C);return [sorted(a) for a in C]
for label,C in [(f'prism-{n}',prism(n)) for n in [6,12,18,24]]+[(f'tube-{m}',tube(m)) for m in [1,2,4,8,16,32,64]]+[(f'grid-{r}',grid(r)) for r in [2,3,4]]:
 G,C=graph(C);s=solve(G,C);print(label,len(C),{k:v for k,v in s.items() if k!='witness'},flush=True)
 if s['answer']=='SAT':assert all(sum(c in C[i] for i in s['witness'])==1 for c in range(len(C)))
 if s['answer']!='DECLINE':assert parity_certificate(C)['answer']==s['answer']
