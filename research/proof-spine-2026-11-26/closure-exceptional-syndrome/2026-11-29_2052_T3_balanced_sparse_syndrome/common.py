# Independently regenerate BAL-NEAR-v1 and compute exact weighted counts.
import itertools as it, hashlib, json, math, time, tracemalloc
B=list(it.product((0,1),repeat=3))
def S(l,a,b,c):return [(l[0],-a,b),(l[1],-b,c),(l[2],a,-c),(a,b,c),(-a,-b,-c)]
def P(l,a,b,c):return [(l[0],a,-b),(l[1],b,c),(l[2],-a,c),(a,-b,-c),(-a,b,-c)]
def val(l,x):return x[abs(l)] ^ (l<0)
def good(F,x):return all(any(val(l,x) for l in c) for c in F)
ST,PT=[{v:sum(good(f((1,2,3),4,5,6),(0,)+v+z) for z in B) for v in B} for f in (S,P)]
def make(extra,sat):
 F=[tuple(v if not (k>>i)&1 else -v for i,v in enumerate((1,2,3))) for k in range(8)]
 if sat:F[7]=F[0]
 n=3
 for _ in range(extra):F.append((1,n+1,n+2));n+=2
 s,p,q=n+1,n+2,n+3;gn=q;G=[]
 for a,b,c in F:
  for _ in range(2):gn+=1;G.extend([(s,a,gn),(-gn,b,c)])
 for u in (p,-p):
  for v in (q,-q):G.append((-s,u,v))
 H=[];ports=[];groups=[[] for _ in range(gn+1)];h=0
 for c in G:
  row=[]
  for l in c:
   h+=1;groups[abs(l)].append(h);row.append(h if l>0 else -h);ports.append(-row[-1])
  H.append(tuple(row))
 A=0
 for g in groups:
  if not g:continue
  assert len(g)>=2
  for j,u in enumerate(g):
   v=g[(j+1)%len(g)];a,z=h+1,h+2;h+=2;H.append((-u,v,-a));ports.append(-a);A+=1
   for l in ((a,z,z),(a,-z,-z)):
    H.extend(S(l,h+1,h+2,h+3));h+=3
 for i in range(0,len(ports),3):H.extend(P(ports[i:i+3],h+1,h+2,h+3));h+=3
 d=[[0,0] for _ in range(h+1)]
 for c in H:
  assert len(set(map(abs,c)))==3
  for l in c:d[abs(l)][int(l<0)]+=1
 assert all(x==[2,2] for x in d[1:]) and 3*len(H)==4*h and len(set(tuple(sorted(c)) for c in H))==len(H)
 return F,n,H,h,A,len(G)
def enc(F,n):return (f'p cnf {n} {len(F)}\n'+''.join(' '.join(map(str,c))+' 0\n' for c in F)).encode()
def sha(b):return hashlib.sha256(b).hexdigest()

# T3-34: replay adapted from Matching's pinned common generator.
from collections import Counter
expected=[["83ef822c62746022fb52b0d52f6050c2f8a699e171512c9eb61356bda5d553d4","6205503918035effc14cdbf77dbba2ec2f1d695b587e8bcdae38d7e4e4f2b872",199136],["240fdc9a6b7d1c336e15146d90866b32db02df3251e6de53b40614829947ad26","4dd8a085c998b73c4f37db8d6e9428f93868b2d71e36a02a74bc84092e77db85",199136],["05f708537f572b3c6c1ca0fea1f8a404408115c56ec73906ebe79803df01a71e","34e32e04e4db9c821d7dd82fa7108cd374c87a90c853981258b591e1fa8d2155",303328],["d0a58c40262dea0ecf02e58183c4db174e0ab1af0b1d18c4036087d1cb8e7f1c","8faf4c4b52ab9fc42c3adfca2fee496dddb0adec309d18c3cab951410c08ddbd",303328],["b598264d3e851140cf2cab0da44aaccef7e69e01571b639ffb5f9a759a6da715","f3e9e7d416273955aab48dc7fb92f3c4101d44499a66d9ebb5ec17de6cad19ed",615904],["9c9e1435e4d7f0ac23a14d2d63d7f4d42669acc71036ac56ad9d0d5412ba65fc","0322414a851c8c7e8937bd80c42e74e2c49317607c820f7a9de6ece41862d87d",615904],["fa8448570e616db77406c214865c8bd1c15e0c366769840238943255c69d78cf","6ee164d673de7422f9f568bd75f5525e9ebca725f86bb8b8827516ab9c69a893",1866216],["2aaf2627fcd6465f7239a5c81061e692fdd4da3762cdd53e9b978964eccd8c0e","133c4e050fa48227343d17837202427b707398d3e6963f1c692b135edbfd4239",1866216],["5466f7e05749d64221bf2f490862e00bb5e0a85ce230dbb7926e802aea920ee7","47ec769ed812fe4d371b04830ddd2493e288c4e5d90554d1895f514c7fac17da",7666832],["53c29dc54ef75123399e9b0499a41d34d9853fb7850b3462bc2259bc46574ca7","3a130f7f2fc70c7ab59c0c1d956caa7fe1f66220830689ffe1a1d26e3bc64ead",7666832]]
rows=[]
for extra in (0,4,16,64,256):
 for sat in (False,True):
  F,n,H,h,*_=make(extra,sat);src,target=enc(F,n),enc(H,h)
  auth=(sha(src),sha(target),8*len(target));assert auth==tuple(expected[len(rows)])
  groups={}
  for row in H:
   key=tuple(sorted(map(abs,row)));p=sum(l<0 for l in row)%2
   groups.setdefault(key,[0,0])[p]+=1
  floor=sum(min(pair) for pair in groups.values())
  labels=[all(any(((x>>(abs(l)-1))&1)^(l<0) for l in row) for row in F[:8]) for x in range(8)]
  assert any(labels)==sat
  rows.append(dict(id=f'BAL-NEAR-{extra}-'+('SAT' if sat else 'UNSAT'),sourceSha256=auth[0],sha256=auth[1],N=auth[2],n=h,m=len(H),parity_defect_floor=floor,guard='EMPTY',residual='ROOT'))
print(json.dumps(rows,indent=2))
