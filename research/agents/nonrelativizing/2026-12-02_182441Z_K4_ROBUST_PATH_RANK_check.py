from itertools import product
from random import Random


def run(bank, address, output, J, features, r, e, s=None):
    # Each basis consists of echelon rows (feature, label), from disjoint examples.
    bases = [dict() for _ in range(2*e+1)]
    known = {}
    s = r if s is None else s
    cap = (2*e+1)*s + e
    def reduce(v, basis):
        y = 0
        for i in sorted(basis, reverse=True):
            if v >> i & 1:
                row, label = basis[i]
                v ^= row
                y ^= label
        return v, y
    def predict(a):
        if a in known:
            return known[a]
        vals = [reduce(features[a], b) for b in bases]
        if any(v for v, _ in vals):
            return 0
        return int(sum(y for _, y in vals) > e)
    def transcript(read):
        z, qs = [], []
        for i in range(J):
            a = address(i, tuple(z))
            qs.append(a)
            z.append(read(a))
        return qs, z, output(tuple(z))
    aq, az, actual = transcript(lambda a: bank[a])
    trace = []
    for attempt in range(cap+1):
        qs, z, ans = transcript(predict)
        mismatch = next((i for i,a in enumerate(qs) if bank[a] != z[i]), None)
        if mismatch is None:
            assert ans == actual
            return ans, trace, aq
        if attempt == cap:
            return None, trace, aq
        a = qs[mismatch]
        assert a == aq[mismatch] and a not in known
        known[a] = bank[a]
        inserted = False
        for basis in bases:
            v, y = reduce(features[a], basis)
            if v:
                if len(basis) == s:
                    return None, trace, aq
                basis[v.bit_length()-1] = (v, y ^ bank[a])
                inserted = True
                break
        trace.append((a, inserted))
    raise AssertionError('unreachable')


def check(bank, address, output, J, features, r, e):
    result, trace, aq = run(bank,address,output,J,features,r,e)
    # Independent enumeration of latent coefficients, only actual-path errors count.
    path = set(aq)
    fit = min(sum(bank[a] != ((features[a]&c).bit_count()&1) for a in path)
              for c in range(1<<r))
    if fit <= e:
        assert result is not None
        assert sum(not ins for _,ins in trace) <= e
    assert len(trace) <= (2*e+1)*r + e
    span = {0}
    for a in path:
        span |= {v ^ features[a] for v in span}
    s = len(span).bit_length()-1
    result2, trace2, _ = run(bank,address,output,J,features,r,e,s)
    if fit <= e:
        assert result2 is not None
        assert sum(not ins for _,ins in trace2) <= e
    assert len(trace2) <= (2*e+1)*s+e
    if s:
        run(bank,address,output,J,features,r,e,s-1) # soundness checked even on undersized cap
    return fit<=e, result is not None, len(trace)


def main():
    rng=Random(20261202)
    total=covered=accepted=failures=0
    offpath=0
    # A depth-two binary pointer tree on three coordinates; repeat and nonadaptive cases.
    controllers=[(lambda i,z: 0 if i==0 else 1+z[0],2),
                 (lambda i,z: i,3),
                 (lambda i,z: 0 if i==0 else (z[0] if i==1 else 2),3)]
    for r in range(3):
      for features in product(range(1<<r),repeat=3):
       for bank in product(range(2),repeat=3):
        for address,J in controllers:
         for e in range(3):
          a,b,f=check(bank,address,lambda z:sum(z)%2,J,features,r,e)
          total+=1; covered+=a; accepted+=b; failures+=f
    exhaustive=total
    for _ in range(5000):
        M=rng.randrange(3,25); r=rng.randrange(0,6); e=rng.randrange(0,4); J=rng.randrange(1,12)
        features=[rng.randrange(1<<r) for _ in range(M)]
        # Arbitrary adaptive address tree, with repeated addresses allowed.
        table=[[rng.randrange(M) for _ in range(1<<i)] for i in range(J)]
        address=lambda i,z: table[i][sum(b<<j for j,b in enumerate(z))]
        labels=[rng.randrange(2) for _ in range(1<<J)]
        output=lambda z: labels[sum(b<<j for j,b in enumerate(z))]
        bank=[rng.randrange(2) for _ in range(M)]
        a,b,f=check(bank,address,output,J,features,r,e)
        total+=1;covered+=a;accepted+=b;failures+=f
        _,_,aq=run(bank,address,output,J,features,r,e)
        glob=min(sum(bank[i]!=((features[i]&c).bit_count()&1) for i in range(M)) for c in range(1<<r))
        offpath+=a and glob>e
    print(dict(exhaustive=exhaustive, randomized=total-exhaustive, covered=covered, accepted=accepted, failed_batches=failures, path_fit_but_not_global=offpath, discrepancies=0))

if __name__=='__main__': main()
