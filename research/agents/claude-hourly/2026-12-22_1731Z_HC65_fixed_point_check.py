# Exhaustive check of the fixed-point block shape behind HC65 Thms 13-14 (SELF-65).
# Layers 1..T. a_j = machine hits layer j. L_j = a_{j+1} (j<T), L_T = 1 - a_1.
# Soundness: a_j => L_j. Claim: every consistent a has shape 0^(j-1) 1^(T-j+1), j>=2,
# so L = NO^(j-2) YES(missed) YES(hit)^(T-j+1); first YES layer j-1 nonfinal unless j=T+1 impossible.
# Assumes the machine hits final YES layers (true for the Sec.6 checker by Sec.14a).
# Also: if hits on nonfinal layers are forbidden (A_a finite off final layers), a = 0^(T-1)1.
import itertools
tot=0; zero=0
for T in range(2,15):
    for a in itertools.product([0,1],repeat=T):
        L=[a[j+1] for j in range(T-1)]+[1-a[0]]
        if any(a[j] and not L[j] for j in range(T)): continue
        if not any(a): zero+=1; continue  # only escape: final YES layer missed (excluded by Sec.14a final-layer certificates)
        tot+=1
        j=a.index(1)  # 0-based first hit
        assert j>=1 and all(a[j:]) and not any(a[:j]), a
        assert L[j-1]==1 and a[j-1]==0 and all(L[j:]) and not any(L[:j-1])
    only_final=[a for a in itertools.product([0,1],repeat=T) if not any(a[:-1]) and a[-1]]
    ok=[a for a in only_final if all((not a[k]) or ([a[i+1] for i in range(T-1)]+[1-a[0]])[k] for k in range(T))]
    assert ok==[tuple([0]*(T-1)+[1])]
print("PASS", tot, "patterns hitting final layer;", zero, "all-miss patterns (final YES missed);", "consistent sound patterns, T=2..14")
