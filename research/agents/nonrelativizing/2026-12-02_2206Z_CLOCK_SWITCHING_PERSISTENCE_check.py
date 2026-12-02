from itertools import product

def maps(n):
    return product(range(n), repeat=n)

def idem(f):
    return all(f[f[x]] == f[x] for x in range(len(f)))

def persistence(fs):
    return all(f[x] != x or f[g[x]] == g[x] for f in fs for g in fs for x in range(len(f)))

def rank(fs, x):
    return sum(f[x] == x for f in fs)

factor_checks = lip_checks = 0
for t in maps(4):
    a = lambda u: (u[0], t[u[0]])
    b = lambda u: (u[1], u[1])
    states = list(product(range(4), repeat=2))
    dist = lambda u,v: sum((x^y).bit_count() for x,y in zip(u,v))
    L = max(((t[x]^t[y]).bit_count() / (x^y).bit_count() for x,y in product(range(4),repeat=2) if x != y), default=0)
    for u in states:
        assert a(a(u)) == a(u) and b(b(u)) == b(u)
        for v in states:
            assert dist(a(u),a(v)) <= (1+L)*dist(u,v)+1e-9
            assert dist(b(u),b(v)) <= 2*dist(u,v)
            lip_checks += 1
        z = u
        x = u[0]
        for h in range(1,9):
            z = b(a(z)); x = t[x]
            assert z == (x,x)
            factor_checks += 1

n=3
fs_all = [f for f in maps(n) if idem(f)]
accepted = rejected = schedules = noncommuting = 0
for fs in product(fs_all, repeat=2):
    if not persistence(fs):
        rejected += 1; continue
    accepted += 1
    if any(fs[0][fs[1][x]] != fs[1][fs[0][x]] for x in range(n)):
        noncommuting += 1
    for start in range(n):
        for word in product(range(2),repeat=8):
            x = start; changes=0
            for j in word:
                y = fs[j][x]
                if y != x:
                    changes += 1
                    assert rank(fs,y) > rank(fs,x)
                else:
                    assert rank(fs,y) == rank(fs,x)
                x = y
            assert changes <= 2-rank(fs,start)
            x2 = start; i=0
            while i < len(word):
                event = next((j for j in range(i,len(word)) if fs[word[j]][x2] != x2),None)
                if event is None: break
                x2 = fs[word[event]][x2]; i = event+1
            assert x2 == x
            schedules += 1
print(dict(factor_checks=factor_checks, lipschitz_checks=lip_checks, persistent_pairs=accepted, nonpersistent_pairs=rejected, persistent_noncommuting_pairs=noncommuting, schedule_checks=schedules, discrepancies=0))
