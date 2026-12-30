import numpy as np
def bit(m,i): return (m>>i)&1
a=[0xa0c5,0x0004,0x4644,0x4c04]; b=[0x20a1,0xe970,0x2261,0xeaa0]
c=[0x0100,0x1018,0x1002,0xae3a]; d=[0x0114,0xbc22,0xad3a,0xac20]
bad=0
A=np.zeros((16,16),int); C=np.zeros((16,16),int)  # A rows (x,y) cols (u,v)
C2=np.zeros((16,16),int) # C rows (x,u) cols (y,v)
for x in range(4):
 for y in range(4):
  for u in range(4):
   for v in range(4):
    Av=sum(bit(a[i],4*x+y)&bit(b[i],4*u+v) for i in range(4))%2
    Cv=sum(bit(c[j],4*x+u)&bit(d[j],4*y+v) for j in range(4))%2
    E=int(x==v and y==u)
    bad+= (Av^Cv)!=E
    A[4*x+y,4*u+v]=Av; C2[4*x+u,4*y+v]=Cv
def rk(M):
    M=M.copy()%2; r=0; R,Cc=M.shape
    for col in range(Cc):
        p=[i for i in range(r,R) if M[i,col]]
        if not p: continue
        M[[r,p[0]]]=M[[p[0],r]]
        for i in range(R):
            if i!=r and M[i,col]: M[i]^=M[r]
        r+=1
    return r
print("mismatches",bad,"rank A (xy|uv)",rk(A),"rank C (xu|yv)",rk(C2))
