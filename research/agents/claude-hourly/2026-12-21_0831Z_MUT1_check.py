# Lemma MUT-1: no two distinct bad outputs h,h' (|h∩h'|=2) with f=h', f'=h can share z.
# General: y_h=phi(s1,z), y_h'=psi(s2,z), s1 in {x_h',y_h'}, s2 in {x_h,y_h}; z free per input class.
import itertools,sys
def pms(n):
    for p in itertools.permutations(range(n)):
        for q in itertools.permutations(range(n)):
            yield frozenset((i,p[i],q[i]) for i in range(n))
tot=0
for n in (3,4):
    P=list(pms(n));h=(0,0,0)
    for h2 in [(0,0,1),(0,1,0),(1,0,0)]:
        cls=set()
        for M in P:
            for extra in (None,h,h2):
                X=set(M)|({extra} if extra else set())
                if sum(1 for M2 in P if M2<=X)!=1: continue
                cls.add((int(h in X),int(h2 in X),int(h in M),int(h2 in M)))
        for t1,t2 in itertools.product('xy',repeat=2):
            cnt=0
            for phi in itertools.product((0,1),repeat=4):
              for psi in itertools.product((0,1),repeat=4):
                ok=True
                for xh,xh2,wh,wh2 in cls:
                    s1 = xh2 if t1=='x' else wh2
                    s2 = xh  if t2=='x' else wh
                    if not any(phi[2*s1+z]==wh and psi[2*s2+z]==wh2 for z in (0,1)): ok=False;break
                if ok: cnt+=1
            print(n,h2,'types',t1,t2,'consistent tables',cnt); tot+=cnt
print('TOTAL consistent (must be 0, except y,y which is cyclic anyway):',tot)
