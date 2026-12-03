import random, importlib.util
from pathlib import Path
spec=importlib.util.spec_from_file_location("polycrystal_cographic_energy", Path(__file__).with_name("2026-12-03_121631Z_multidirectional_cographic_energy_check.py"))
p=importlib.util.module_from_spec(spec)
spec.loader.exec_module(p)
rng=random.Random(42)
for i in range(200):
    E=p.BLOCK; b={e:rng.randrange(2) for e in E}; F,n=p.source(1,E,b,i); A=p.walsh(F)
    e,x,d=p.tjoin(E,A,1); v,_,_=p.brute(A,1); assert e==v
    for x in range(16):
        c=sum(not any(bool(x&(1<<(abs(l)-1))) != (l<0) for l in C) for C in F)
        assert 8*c==sum(coef*(1-2*((x&m).bit_count()%2)) for m,coef in A.items())
checks=0
for L in (7,13,31,127):
    F=[tuple(s*v for v in (j+1,L+(j+d)%L+1,2*L+(j+2*d)%L+1)) for j in range(L) for d in range(4) for s in (1 if d<2 else -1,)]
    A=p.walsh(F); assert set(m.bit_count() for m in A if m)=={2,3} and len(A)-1==16*L
    for _ in range(100):
        pins=rng.sample(range(3*L),rng.randrange(3*L+1)); M=sum(1<<i for i in pins); X=sum((1<<i) for i in pins if rng.randrange(2)); B={}
        for m,c in A.items():
            q=m&~M; B[q]=B.get(q,0)+c*(1-2*((m&X).bit_count()%2))
        assert sum(bool(q and c) for q,c in B.items())>=16*L-14*len(pins)
        checks+=1
print('200 exact T-join/brute comparisons; 3200 source energy comparisons; 4 balanced support checks; %d direct pinning checks; zero discrepancies'%checks)
