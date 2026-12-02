from itertools import product

# Four possible assignments, formula represented by its satisfying set mask.
# Full depth-two adaptive tree: root label and two child labels, four leaf bits.
def paths(labels, leaves, library):
    def walk(node):
        if node >= 3:
            return {leaves[node-3]}
        f=labels[node]
        allowed=([0] if f not in library else []) + ([1] if f else [])
        return set().union(*(walk(2*node+1+b) for b in allowed))
    return walk(0)

def actual(labels, leaves):
    u=0
    while u<3:
        u=2*u+1+bool(labels[u])
    return leaves[u-3]

def bad_paths(labels, leaves, b, library):
    def visit(node, seq):
        if node>=3:
            if leaves[node-3]!=b:
                yield seq
            return
        f=labels[node]
        for z in (0,1):
            if (z and not f) or (not z and f in library):
                continue
            yield from visit(2*node+1+z,seq+[(f,z)])
    return list(visit(0,[]))

def first_true_no(seq):
    neg=[f for f,z in seq if z==0]
    if not any(neg): return None
    lo,hi=0,len(neg)-1
    while lo<hi:
        mid=(lo+hi)//2
        if any(neg[:mid+1]): hi=mid
        else: lo=mid+1
    return neg[lo]

def main():
    cases=checks=edges=repairs=wrong=0
    for labels in product(range(16), repeat=3):
      positives=sorted(set(labels)-{0})
      libs=[frozenset(f for i,f in enumerate(positives) if mask>>i&1) for mask in range(1<<len(positives))]
      for leaves in product((0,1),repeat=4):
        cases+=1
        out=actual(labels,leaves)
        for lib in libs:
          poss=paths(labels,leaves,lib)
          assert out in poss
          assert (poss=={out}) == (not bad_paths(labels,leaves,out,lib))
          checks+=1
          for f in positives:
            if f not in lib:
              assert paths(labels,leaves,lib|{f})<=poss
              edges+=1
        for target in (0,1):
          lib=frozenset(); rounds=0
          while True:
            bad=bad_paths(labels,leaves,target,lib)
            if not bad:
              assert target==out; break
            f=first_true_no(bad[0])
            if f is None:
              assert target!=out; wrong+=1; break
            assert f not in lib
            lib=lib|{f}; rounds+=1; repairs+=1
            assert rounds<=2
    print(dict(trees=cases, library_checks=checks, monotone_edges=edges, repair_steps=repairs, wrong_target_confirmations=wrong, discrepancies=0))

if __name__=='__main__': main()
