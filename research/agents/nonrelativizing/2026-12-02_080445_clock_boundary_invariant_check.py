from itertools import product

# States 0,1 active; 2 good; 3 bad. Every active transition advances.
# V(s,w) is the w-th bit of masks[s], for w in {0,1}.
checks = systems = 0
for edges in product(range(1,4),range(1,4),range(2,4),range(2,4)):
    t0=(edges[0],edges[2]); t1=(edges[1],edges[3])
    for masks in product(range(4), repeat=2):
        systems += 1
        s=0
        while s<2:
            s=(t1 if masks[s] else t0)[s]
        expected=(s==2)
        found=False
        for im in range(16):
            I=lambda s: bool(im>>s&1)
            for W in product(range(2),repeat=2):
                checks+=1
                bad=(not I(0) or I(3))
                for s in range(2):
                    if I(s):
                        bad |= (not I(t1[s]) and bool(masks[s]))
                        bad |= (not I(t0[s]) and not (masks[s]>>W[s]&1))
                if not bad:
                    assert expected
                    found=True
        assert found==expected

# Boundary witnesses can be completely arbitrary when neither successor leaves I.
# Conversely, omitting the NO-boundary check would certify a bad actual run.
# Invariant includes only state 0 and good 2. Query at 0 is UNSAT;
# NO goes to bad 3, YES to good 2. YES-boundary check alone passes.
I=lambda s: s in (0,2)
mask=0; t0,t1=3,2; W=0
assert not (not I(t1) and bool(mask))
assert (not I(t0) and not (mask>>W&1))

# Clean-checkpoint obstruction, all truth tables on three bits.
# s=(y,b) occurs after first calculation. The second computation checks b.
# The explicit test compresses those two deterministic stages to single edges.
checkpoint_tests=0
for f in range(256):
    good=('good',); bad=('bad',)
    starts=[('start',y) for y in range(8)]
    checkpoints=[('checkpoint',y,b) for y in range(8) for b in (0,1)]
    def step(s):
        if s[0]=='start':
            y=s[1]; return ('checkpoint',y,(f>>y)&1)
        if s[0]=='checkpoint':
            _,y,b=s
            return (starts[y+1] if y<7 else good) if b==(f>>y)&1 else bad
        return s
    reach=set();s=starts[0]
    while s not in reach:
        reach.add(s);s=step(s)
    assert good in reach and bad not in reach
    for c in checkpoints:
        _,y,b=c
        # Every correct checkpoint is reachable, every incorrect one leads to bad.
        assert (c in reach)==(b==(f>>y)&1)
        assert (step(c)==bad)==(b!=(f>>y)&1)
        checkpoint_tests+=1
print(f'{systems} acyclic systems; {checks} invariant/witness candidates; {checkpoint_tests} clean checkpoint checks; 0 discrepancies')
