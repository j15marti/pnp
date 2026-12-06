import itertools as it
import numpy as np
from scipy.optimize import linprog
from fractions import Fraction
rng=np.random.default_rng(4906)
# Hidden seed r; row sees a, plays x, then z after column y but without seeing y or b.
# Column sees b=(r>>1)^x, plays y. Row remembers a,x. Each pure row selects (x,z) per a.
rows=list(it.product(range(4),repeat=2)); cols=list(it.product(range(2),repeat=2))
hist=list(it.product(range(2),repeat=5)) # a,x,b,y,z
E=np.zeros((2,8)); F=np.zeros((2,4))
for a in range(2): E[a,4*a:4*a+4]=1; F[a,2*a:2*a+2]=1
checks=0
for _ in range(120):
    # random hidden-seed dependent accept/win/lose labels, including zero coefficients
    outcome=rng.integers(0,3,size=(4,2,2,2)) # 0 abstain, 1 lose, 2 win
    B=np.zeros((8,4),dtype=int); L=B.copy()
    for a,x,b,y,z in hist:
        for r in range(4):
            if (r&1)!=a or ((r>>1)^x)!=b: continue
            o=outcome[r,x,y,z]
            if o==2:B[4*a+2*x+z,2*b+y]+=1
            if o==1:L[4*a+2*x+z,2*b+y]+=1
    W=np.zeros((16,4),dtype=int); A=W.copy()
    for i,P in enumerate(rows):
        for j,Q in enumerate(cols):
            w=a_count=0
            for r in range(4):
                a=r&1; x,z=divmod(P[a],2); b=(r>>1)^x; y=Q[b]
                o=outcome[r,x,y,z]; w+=o==2; a_count+=o!=0
            W[i,j]=w;A[i,j]=a_count
            idx=[P[0],4+P[1]]; jdx=[Q[0],2+Q[1]]
            assert w==B[np.ix_(idx,jdx)].sum(); checks+=1
            assert a_count==(B+L)[np.ix_(idx,jdx)].sum(); checks+=1
    for theta in (Fraction(1,3),Fraction(1,2),Fraction(2,3)):
        Z=theta.denominator*B-theta.numerator*(B+L)
        M=theta.denominator*W-theta.numerator*A
        # row sequence LP: maximize sum duals, F^T dual <= Z^T x
        s=linprog(np.r_[np.zeros(8),-np.ones(2)], A_ub=np.c_[-Z.T,F.T],b_ub=np.zeros(4),A_eq=np.c_[E,np.zeros((2,2))],b_eq=np.ones(2),bounds=[(0,None)]*8+[(None,None)]*2,method='highs')
        p=linprog(np.r_[np.zeros(16),-1.],A_ub=np.c_[-M.T,np.ones(4)],b_ub=np.zeros(4),A_eq=[np.r_[np.ones(16),0]],b_eq=[1],bounds=[(0,None)]*16+[(None,None)],method='highs')
        assert s.success and p.success and abs(s.fun-p.fun)<1e-8;checks+=1
        assert np.linalg.matrix_rank(M)<=np.linalg.matrix_rank(Z);checks+=1
    # exact coefficient perturbation identity: independently scale win/loss by factors in [3/4,5/4]
    for theta in (Fraction(1,4),Fraction(1,2),Fraction(3,4)):
        for b,l in zip(B.flat,L.flat):
            for u,v in it.product((3,4,5),repeat=2):
                d=theta.denominator; k=theta.numerator
                assert abs((d-k)*(u-4)*int(b)-k*(v-4)*int(l))<=d*(int(b)+int(l));checks+=1
print('assertions:',checks,'failures: 0; LP comparisons use floating-point tolerance')
