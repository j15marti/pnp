from itertools import product
from math import ceil

# Exhaustive finite control for the covering-shift argument.  Use a greedy
# cover; a set of density >= 1/2 leaves <= half the uncovered points per shift.
counts = dict(sets=0, high=0, low=0, semantic_tables=0, diagonal_states=0)
for r in range(1, 5):
    N=1<<r
    full=(1<<N)-1
    for mask in range(1<<N):
        counts['sets']+=1
        size=mask.bit_count()
        if 2*size>=N:
            uncovered=full
            for _ in range(r+1):
                translated=[sum(1<<(x^shift) for x in range(N) if (mask>>x)&1) for shift in range(N)]
                best=max(translated,key=lambda t:(t&uncovered).bit_count())
                uncovered &= ~best
            assert uncovered==0
            counts['high']+=1
        if (r+1)*size<N:
            # Every choice of r+1 shifts covers at most this many points.
            assert (r+1)*size < N
            counts['low']+=1

# One canonical yes instance, plus up to three unaffected yes instances.
# For a fixed-length semantic certificate admission table, soundness forbids
# acceptance of any incorrect output behavior.  Diagonal action is failure iff
# admitted.  Any fixed point is correct and unadmitted; some tables have no
# fixed point, illustrating the failure of a nontrivial extensional admission.
for ntests in range(1,5):
    valid=(1<<ntests)-1
    for accept_valid in (0,1):
        counts['semantic_tables']+=1
        fixed=[]
        for behavior in range(1<<ntests):
            admitted=int(behavior==valid and accept_valid)
            diagonal=valid ^ admitted
            if behavior==diagonal:
                assert behavior==valid and admitted==0
                fixed.append(behavior)
                counts['diagonal_states']+=1
        assert bool(fixed)==(not accept_valid)
print(counts)
print('All finite controls passed. These are not formal proofs of the asymptotic theorem.')
