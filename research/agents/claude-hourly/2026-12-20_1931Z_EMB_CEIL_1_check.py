# EMB-CEIL-1 checker: for formulas whose clauses are either all-positive or
# (~X_v v ~X_v v ~X_v) helper clauses, SAT == AND_c OR_j [id_cj not in Z],
# Z = set of helper-forced variables. Brute force over all assignments.
import itertools, random
random.seed(20261220)
def sat(nv, clauses):
    for a in itertools.product([0,1], repeat=nv):
        if all(any((a[v-1] if s==0 else 1-a[v-1]) for v,s in c) for c in clauses):
            return 1
    return 0
trials=0; bad=0
for _ in range(4000):
    nv=random.randint(1,9)
    Z=set(v for v in range(1,nv+1) if random.random()<0.5)
    helpers=[[(v,1)]*3 for v in Z]
    pos=[[(random.randint(1,nv),0) for _ in range(3)] for _ in range(random.randint(1,8))]
    cl=helpers+pos; random.shuffle(cl)
    pred=int(all(any(v not in Z for v,_ in c) for c in pos))
    trials+=1; bad+= (sat(nv,cl)!=pred)
print("trials",trials,"discrepancies",bad)
# Gate-count model for the batch-membership circuit (Batcher odd-even mergesort),
# comparator on k-bit keys costed at 6k gates (compare ~2k, conditional swap ~4k).
import math
def batcher_comparators(T):
    p=1<<math.ceil(math.log2(T)); L=int(math.log2(p))
    return p*L*(L+1)//4  # upper bound on odd-even mergesort comparators
for w in range(5,31,5):
    m=2**w-1; n=3*m*(w+1); T=3*m+m; k=w+1+math.ceil(math.log2(T))
    gates=2*batcher_comparators(T)*6*k + 4*T*k + 2*m   # two sorts + scan + AND/OR
    print(f"w={w} n={n} gate_upper={gates} ratio_to_n_log2n^2={gates/(n*math.log2(n)**2):.3f}")
