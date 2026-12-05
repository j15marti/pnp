from itertools import product
import random
from fractions import Fraction

def satisfied(clause, bits):
    return any(bits[abs(lit)-1] == (lit>0) for lit in clause)

def residual(clause, a):
    g=len(a)
    if any(abs(lit)<=g and a[abs(lit)-1]==(lit>0) for lit in clause):
        return None
    return tuple((1 if lit>0 else -1)*(abs(lit)-g) for lit in clause if abs(lit)>g)

def types(v):
    alphabet=tuple(range(1,v+1))+tuple(range(-v,0))
    return [c for k in range(4) for c in product(alphabet, repeat=k)]

def dictionary(clauses, a, v):
    # Fixed slot for each ordered clause type; z is a fresh variable set true.
    z=v+1
    residuals=[residual(c,a) for c in clauses]
    result=[(z,)]
    for tau in types(v):
        if tau not in residuals: result.append((z,z,z))
        elif not tau: result.append((-z,-z,-z))
        else: result.append(tau+(tau[-1],)*(3-len(tau)))
    return result

def main():
    rng=random.Random(20261204)
    checks=0
    instances=500
    for _ in range(instances):
        g=rng.randrange(0,4); v=rng.randrange(0,4)
        if not g+v: v=1
        alphabet=tuple(range(1,g+v+1))+tuple(range(-g-v,0))
        comp=[[tuple(rng.choice(alphabet) for _ in range(rng.randrange(4))) for _ in range(rng.randrange(0,15))] for _ in range(rng.randrange(1,5))]
        global_old=[]; global_new=[]
        for a in product((0,1),repeat=g):
            all_old=[]; all_new=[]
            for clauses in comp:
                D=dictionary(clauses,a,v)
                old=[]; new=[]
                for b in product((0,1),repeat=v):
                    old.append(all(satisfied(c,a+b) for c in clauses))
                    new.append(all(satisfied(c,b+(1,)) for c in D))
                    assert old[-1]==new[-1];checks+=1
                all_old.append(any(old));all_new.append(any(new))
            global_old.append(all(all_old));global_new.append(all(all_new))
            assert global_old[-1]==global_new[-1]; checks+=1
        assert any(global_old)==any(global_new);checks+=1
    p=2; kappa=4; b=Fraction(25,1000); nu=Fraction(1,1000)
    E=max(3*nu+kappa*b,3*kappa*nu)
    assert p*kappa*E==Fraction(824,1000)
    assert p*kappa**3*b==Fraction(16,5)
    print(f'{instances} regional systems; {checks} semantic assertions; 2 exact exponent assertions; zero failures')
if __name__=='__main__': main()
