from itertools import product

def monotone_tables(n):
    states = range(1 << n)
    pairs = [(a,b) for a in states for b in states if a & b == a]
    return [f for f in range(1 << (1 << n))
            if all(((f >> a)&1) <= ((f >> b)&1) for a,b in pairs)]

def value(net,a):
    return sum(((f >> a)&1) << i for i,f in enumerate(net))

def least_fixed_point(net):
    a = 0
    for _ in range(len(net)+1):
        b = value(net,a)
        if a == b:
            return a
        assert a & b == a
        a = b
    raise AssertionError('monotone iteration did not converge')

def rank_certificates(n):
    for ranks in product(range(n+1), repeat=n):
        a = sum((r>0)<<i for i,r in enumerate(ranks))
        earlier = tuple(sum((0<rj<ri)<<j for j,rj in enumerate(ranks))
                        for ri in ranks)
        yield a,earlier

def rank_valid(net,a,earlier):
    return all(not ((a>>i)&1) or ((f>>earlier[i])&1)
               for i,f in enumerate(net))

def check_monotone():
    networks = rank_checks = vector_checks = 0
    for n in range(1,4):
        certs = list(rank_certificates(n))
        for net in product(monotone_tables(n), repeat=n):
            networks += 1
            lfp = least_fixed_point(net)
            reach = 0
            exact = set()
            for a,earlier in certs:
                rank_checks += 1
                if rank_valid(net,a,earlier):
                    assert a & lfp == a
                    reach |= a
                    if value(net,a) & ~a == 0:
                        exact.add(a)
            assert reach == lfp
            assert exact == {lfp}
            vector_checks += 1 << n
    print(f'{networks=} {rank_checks=} {vector_checks=}')

def dual_rail_closure(net):
    n = len(net)
    possible = [set((0,1)) for _ in range(n)]
    while True:
        compatible = [sum(b<<i for i,b in enumerate(bs))
                      for bs in product(*possible)]
        new = [possible[i] & {((f>>a)&1) for a in compatible}
               for i,f in enumerate(net)]
        if new == possible:
            return possible
        if any(not s for s in new):
            return new
        possible = new

def check_falsifiers():
    assert least_fixed_point((0b10,)) == 0
    assert value((0b10,),1) == 1
    assert not rank_valid((0b10,),1,(0,))
    assert rank_valid((0b01,),1,(0,))
    assert all(value((0b01,),a) != a for a in range(2))
    net = (0b0110,0b1010)
    assert [a for a in range(4) if value(net,a) == a] == [0]
    assert dual_rail_closure(net) == [{0,1},{0,1}]
    unique = stalled = 0
    for net in product(range(16), repeat=2):
        fixed = [a for a in range(4) if value(net,a) == a]
        if len(fixed) == 1:
            unique += 1
            poss = dual_rail_closure(net)
            assert all(((fixed[0]>>i)&1) in poss[i] for i in range(2))
            stalled += any(len(s)>1 for s in poss)
    print(f'{unique=} {stalled=} all assertions passed')

if __name__ == '__main__':
    check_monotone()
    check_falsifiers()
