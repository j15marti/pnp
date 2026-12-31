from math import log2
def H(k): return 0 if k<=0 or k>=1 else -k*log2(k)-(1-k)*log2(1-k)
def phi(r,beta,D,K=400):
    best=-1e9
    for i in range(K+1):
        k=beta*i/K
        val=H(k)+(1-k)*log2(r)+(k*log2(D-r) if D-r>0 else (0 if k==0 else -1e9))
        best=max(best,val)
    return best
def g(rA,rC,D,A=400):
    return min(max(phi(rA,j/A,D),phi(rC,1-j/A,D)) for j in range(A+1))
#print("base(1,1),D=4:", g(1,1,4)/1)  # per wire bit: w=1 block
#for p in [(1,5),(2,4),(3,3),(1,6),(2,5)]: print(p, g(*p,16)/2)
print("w=3, D=64: pairs with g/3 < 1.79248")
res=[]
for rA in range(1,40):
  for rC in range(rA,40):
    v=g(rA,rC,64,A=200)/3
    if v<1.79248: res.append((rA,rC,round(v,4)))
print(res[:60]); print(len(res))
