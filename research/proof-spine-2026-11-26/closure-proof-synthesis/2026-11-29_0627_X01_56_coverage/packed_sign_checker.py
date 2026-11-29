"""Exact parity-core certificate checker (PCM-09 -> PCM-02).
Inputs are explicit canonical integer-scaled Fourier coefficients, not a SAT oracle.
Does not claim greedy acquisition is complete. Python 3, no dependencies.
"""
def verify_bound(H, cores):
    terms = sorted((m,c) for m,c in H.items() if m and c)
    spent = [0] * len(terms)
    low = H.get(0,0) - sum(abs(c) for m,c in terms)
    for indices,w in cores:
        assert type(w) is int and w > 0
        assert len(indices) == len(set(indices)) and indices
        m = b = 0
        for i in indices:
            assert type(i) is int and 0 <= i < len(terms)
            a,c = terms[i]
            m ^= a
            b ^= int(c > 0)
            spent[i] += w
        assert m == 0 and b == 1
        low += w
    assert all(s <= 2*abs(c) for s,(m,c) in zip(spent,terms))
    return low

def path_control(n):
    H = {0:n-1}
    masks = []
    for i in range(n-1):
        a,b = 1<<i,1<<(i+1)
        C = (a,b,a^b)
        masks.append(C)
        for m in C:
            H[m] = H.get(m,0)+1
    idx = {m:i for i,m in enumerate(sorted(k for k in H if k))}
    cores = [([idx[m] for m in C],2) for C in masks]
    assert verify_bound(H,cores) == 0
    H[0] -= 1
    assert verify_bound(H,cores) == -1
    return n,len(H),len(cores)

if __name__ == "__main__":
    for n in (4,8,16,32,64,128,256):
        print(path_control(n))
