from fractions import Fraction as F
from itertools import product
import json

# Exact exponent optimization: independent piecewise-linear envelope minimizer.
def optimize(d,g,s,k,f):
    lines=[(-d,d*g),(d*f,d*f*k*s),(F(0),d**(k+1)*s)]
    candidates={s,g}
    for a,b in lines:
        for c,e in lines:
            if a!=c:
                x=(e-b)/(a-c)
                if s<=x<=g: candidates.add(x)
    return min(max(a*x+b for a,b in lines) for x in candidates)

def predicted(d,g,s,k,f):
    return max(d*f/(1+f)*(g+k*s),d**(k+1)*s)

checks=0
for di,gi,si in product(range(10,31,2),range(10,31,2),range(0,31,3)):
    d,g,s=F(di,10),F(gi,10),F(si,10)
    if s>g:continue
    f=F(1)
    for k in range(7):
        assert optimize(d,g,s,k,f)==predicted(d,g,s,k,f)
        if k:
            assert f==d**k/(2+sum(d**j for j in range(1,k)))
        if d>=2: assert f>=1
        checks+=1
        f=d*f/(1+f)

# Paired growing unit-only CNF controls and abstract pulse profiles.
controls=[]
for p in [8,16,32,64,128,256,512]:
    for unsat in (False,True):
        clauses=[(i,i) for i in range(1,p+1)]+[((-i if unsat and i==p else i),(-i if unsat and i==p else i)) for i in range(1,p+1)]
        source=(f'p cnf {p} {len(clauses)}\n'+''.join(f'{a} {b} 0\n' for a,b in clauses)).encode()
        domains={i:{0,1} for i in range(1,p+1)}
        for a,b in clauses:
            assert a==b
            domains[abs(a)] &= {int(a>0)}
        assert all(domains.values()) != unsat
        assert (all(a>0 or b>0 for a,b in clauses)) != unsat
        meta=4*p.bit_length()+8
        pulse=list(range(p))+list(range(p,0,-1))
        t=2*p*p
        cm=p*sum(meta+h for h in pulse)
        assert cm==2*p*p*meta+p**3
        guess=(p-1)*meta
        replay=2*p
        assert max(guess,replay)<cm
        controls.append({'p':p,'label':'UNSAT' if unsat else 'SAT','N':8*len(source),'literal_visits':4*p,'profile_T':t,'profile_C':cm,'peak':meta+p,'checkpoint_bits':guess,'max_replay_steps':replay})

d=g=F(147,100);s=F(7,50);f=F(1);example=[]
for k in range(7):
    ell=max(s,(g-f*k*s)/(1+f))
    e=predicted(d,g,s,k,f)
    assert e==optimize(d,g,s,k,f)
    example.append({'layers':k+1,'ell':str(ell),'exponent':str(e),'decimal':float(e)})
    f=d*f/(1+f)
assert F(example[0]['exponent'])>1 and F(example[1]['exponent'])>1 and F(example[2]['exponent'])<1
print(json.dumps({'exact_grid_checks':checks,'example':example,'paired_controls':controls},indent=2))
