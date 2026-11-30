"""Independent replay of the finite-difference coefficient certificate on L64.
The supplied d=4108 is verified by the construction/checker in the run archive.
This file checks the histogram perturbation, not existence of another CNF.
"""
from math import comb

n, d = 12348, 4108
for e, M in [(1, 33030144), (0, 1327104)]:
    for k, a, R in [(2, 4, 512), (4, 7, 292), (8, 13, 157)]:
        K = n**k
        assert 0 < M < K
        assert a*(R+1) <= d//2
        sums = [0]*(R+1)
        for j in range(R+2):
            w = (-1)**j*comb(R+1,j)
            if j:
                assert comb(d,a*j) >= abs(w)*max(M,K)
            u = e+a*j
            b = 1
            for i in range(R+1):
                sums[i] += w*b
                b = b*(u-i)//(i+1)
        assert not any(sums)
        print(f"e={e}, k={k}, R={R}: exact finite differences and binomial floor verified")
