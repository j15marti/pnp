"""Finite regression for the line-erasure certificate lemma (prime fields)."""
from itertools import product
from random import Random
from math import prod


def extension(table, z, q):
    return sum(bit * prod(v if a else 1-v for a,v in zip(u,z))
               for u,bit in zip(product((0,1),repeat=len(z)),table)) % q


def at_zero(samples, q):
    assert len({t for t,_ in samples}) == len(samples)
    return sum(y * prod((-s)*pow((t-s)%q,-1,q) % q
                        for s,_ in samples if s!=t)
               for t,y in samples) % q


def hits(x,u,domain,q):
    return [(t,z) for t in range(1,q)
            if (z:=tuple((a+t*b)%q for a,b in zip(x,u))) in domain]


def run():
    rng=Random(20261202)
    n_domains=n_targets=n_interpolations=n_controls=0
    for q,m in [(5,1),(5,2),(7,2),(7,3)]:
        pts=list(product(range(q),repeat=m))
        if m==1:
            domains=[{z for i,z in enumerate(pts) if mask>>i&1}
                     for mask in range(1<<len(pts))]
        else:
            domains=[set(rng.sample(pts,rng.randint(0,len(pts)))) for _ in range(45)]
        tables=list(product((0,1),repeat=1<<m)) if m<=2 else [tuple(rng.randrange(2) for _ in range(1<<m)) for _ in range(10)]
        vals=[{z:extension(table,z,q) for z in pts} for table in tables]
        for domain in domains:
            if len(domain)*(q-1)<=m*len(pts): continue
            n_domains+=1
            # Test every target. The theorem permits zero direction.
            for x in pts:
                n_targets+=1
                samples=next((h[:m+1] for u in pts if len(h:=hits(x,u,domain,q))>=m+1),None)
                assert samples is not None
                for v in vals:
                    assert at_zero([(t,v[z]) for t,z in samples],q)==v[x]
                    n_interpolations+=1
        # Near-threshold zero-set control: x=(1,...,1), degree m product.
        zero={z for z in pts if 0 in z}
        x=(1,)*m
        assert len(zero)==q**m-(q-1)**m
        for u in pts:
            assert len(hits(x,u,zero,q))<=m
            n_controls+=1
    print(dict(dense_domains=n_domains, target_checks=n_targets,
               interpolation_checks=n_interpolations, zero_set_direction_checks=n_controls,
               failures=0))


if __name__=='__main__': run()
