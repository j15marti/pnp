from collections import defaultdict
from fractions import Fraction
import numpy as np

support_checks=0
for d in range(1,5):
    for mask in range(1<<(2*d)):
        bins=defaultdict(lambda:[0,0])
        for a in range(1<<(2*d)):
            z=a&((1<<d)-1); y=a>>d
            b=(z&y).bit_count()%2
            bins[a&mask][b]+=1
        k=sum(bool(mask&(1<<i)) and bool(mask&(1<<(i+d))) for i in range(d))
        opt=Fraction(sum(max(v) for v in bins.values()),1<<(2*d))
        assert opt==Fraction(1,2)+Fraction(1,2**(d-k+1))
        support_checks+=1
joint_checks=0
for d in (1,2):
    M=1<<d
    coords=np.arange(M*M)
    H=np.array([(-1)**((z&y).bit_count()%2) for z in range(M) for y in range(M)])
    for start in range(0,1<<(M*M),4096):
        codes=np.arange(start,min(start+4096,1<<(M*M)),dtype=np.uint64)
        O=1-2*((codes[:,None]>>coords.astype(np.uint64))&1).astype(np.int64)
        ranks=np.linalg.matrix_rank(O.reshape(-1,M,M))
        supp=np.zeros((len(codes),2*d),dtype=bool)
        for i in range(2*d):
            supp[:,i]=np.any(O!=O[:,coords^(1<<i)],axis=1)
        k=np.sum(supp[:,:d]&supp[:,d:],axis=1)
        bias=np.abs(O@H)/(M*M)
        bound=np.exp2(-(d-k).astype(float))*np.minimum(1,np.sqrt(ranks/np.exp2(k)))
        assert np.all(bias<=bound+1e-12)
        joint_checks+=len(codes)
print(f'support exact controls={support_checks}; exhaustive joint rank controls={joint_checks}; failures=0')
