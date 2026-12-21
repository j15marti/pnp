# CAP-1 checker: explicit circuit y_t = x_t AND NOT(D_a AND D_b AND D_c), D_v=[deg(v)>=2],
# simulated gate-by-gate on every input of class C1 = {PM} U {PM + one extra available triple}.
import itertools, sys
def run(n):
    T=[(a,b,c) for a in range(n) for b in range(n) for c in range(n)]
    fails=0; cases=0
    for p in itertools.permutations(range(n)):
        for q in itertools.permutations(range(n)):
            M={(i,p[i],q[i]) for i in range(n)}
            for e in [None]+[t for t in T if t not in M]:
                X=set(M)|({e} if e else set()); cases+=1
                # threshold-2 per vertex via o_i, t_i recurrences (3 gates/bit)
                D={}
                for part in range(3):
                    for v in range(n):
                        o=t=0
                        for tr in T:
                            if tr[part]==v:
                                x=1 if tr in X else 0
                                t = t | (o & x); o = o | x
                        D[(part,v)]=t
                y={tr:(1 if tr in X else 0) & (1-(D[(0,tr[0])]&D[(1,tr[1])]&D[(2,tr[2])])) for tr in T}
                if {tr for tr in T if y[tr]}!=M: fails+=1
    m=n*n; gates=3*n*(3*m-2)+3*n**3  # 3 gates/bit minus first-bit savings, + 3 per triple
    return cases,fails,gates
for n in (2,3,4):
    c,f,g=run(n); print(f"n={n} cases={c} failures={f} gates={g} N={n**3} ratio={g/n**3:.3f}")
