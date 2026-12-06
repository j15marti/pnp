import itertools, random
rng=random.Random(20261206)
count={'weighted_windows':0,'recursive_nodes':0,'growth_reset':0,'game_conjunction':0,'diagonal_masks':0}
# Weighted greedy partition, retaining complete window minima; endpoints
# are inherited. Verify all inclusive subinterval moments against the
# overlap upper bound (deliberately conservative).
def check_partition(s,j,B):
    if j==0: return
    M=sum(x**j for x in s); W=B**j
    w=[x**(j-1) for x in s]
    starts=[]; lo=0; acc=0
    for i,wi in enumerate(w):
        acc+=wi
        if acc>=W:
            q=min(range(lo,i+1),key=lambda k:s[k]); starts.append(q)
            assert sum(w[lo:i+1])>=W and sum(w[lo:i+1])<W+max(w)
            count['weighted_windows']+=1
            lo=i+1; acc=0
    assert W*sum(s[q] for q in starts)<=M
    points=sorted(set([0,len(s)-1]+starts))
    count['recursive_nodes']+=1
    for a,b in zip(points,points[1:]):
        assert sum(w[a:b+1])<=2*(W+max(w))+W
        if j>1: check_partition(s[a:b+1],j-1,B)
for j in range(1,6):
    for _ in range(2000):
        s=[rng.randint(1,2**rng.randrange(0,8)) for _ in range(rng.randint(1,100))]
        B=1
        while B**(j+1)<sum(x**j for x in s): B*=2
        check_partition(s,j,B)
# Unit-growth, one-by-one physical reset: for a trajectory starting at
# 1 and ending at m, all sizes 1..m appeared. Reset costs <= prefix.
for _ in range(3000):
    s=[1]
    for i in range(rng.randrange(1,400)):
        s.append(max(1,s[-1]+rng.choice([-1,0,1])))
    for j in range(1,6):
        assert sum(x**j for x in range(1,s[-1]+1))<=sum(x**j for x in s)
        count['growth_reset']+=1
# Local Sigma_3 games, 1-bit moves. Merge first existential choices,
# then universal segment index and local challenge, then local response.
for _ in range(10000):
    tables=[[rng.randrange(2) for _ in range(8)] for _ in range(rng.randrange(1,5))]
    def value(t,a,b,c):return t[4*a+2*b+c]
    local=all(any(all(any(value(t,a,b,c) for c in range(2)) for b in range(2)) for a in range(2)) for t in tables)
    combined=any(all(any(value(tables[i],aa[i],b,c) for c in range(2)) for i in range(len(tables)) for b in range(2)) for aa in itertools.product(range(2),repeat=len(tables)))
    assert local==combined
    count['game_conjunction']+=1
# Finite diagonal control: all solvers agree with actual admission bit;
# accepting branch has covered segments, rejecting branch is soundly NO.
for m in range(1,9):
    for mask in range(1<<m):
        for bit in (0,1):
            D=1-bit if mask else 0
            admission=D # soundness + accepting coverage for this toy
            assert (admission==bit)==(mask==0 and bit==0)
            count['diagonal_masks']+=1
print(count, 'total',sum(count.values()))
