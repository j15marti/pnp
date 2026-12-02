from itertools import product
from random import Random

def truth_table(m, prefix, gates, output):
    # Gates are (truth table number, predecessor index, predecessor index).
    # Wire 0/1 constants, followed by free inputs then quantified inputs.
    def leaf(bits):
        a=[0,1,*bits]
        for t,i,j in gates:
            a.append((t >> (2*a[i]+a[j])) & 1)
        return a[output]
    def rec(bits,j):
        if j==len(prefix): return leaf(bits)
        kind,w=prefix[j]
        results=(rec(bits+list(q),j+1) for q in product((0,1),repeat=w))
        return int(any(results) if kind=='E' else all(results))
    return sum(rec(list(x),0)<<i for i,x in enumerate(product((0,1),repeat=m)))

def main():
    rng=Random(20261202); dual_checks=0
    # Negating the output and flipping every quantifier complements the function.
    for _ in range(1500):
        m=3; r=rng.randrange(4); first=rng.choice('EA')
        pre=[(first if j%2==0 else ('A' if first=='E' else 'E'),rng.randint(1,2)) for j in range(r)]
        n=2+m+sum(w for _,w in pre); gates=[]
        for i in range(rng.randint(0,6)):
            gates.append((rng.randrange(16),rng.randrange(n+i),rng.randrange(n+i)))
        output=rng.randrange(n+len(gates)); f=truth_table(m,pre,gates,output)
        dual=[('A' if q=='E' else 'E',w) for q,w in pre]
        # Gate truth table 3 maps (u,v) to not u; output is repeated.
        neg=truth_table(m,dual,gates+[(3,output,output)],n+len(gates))
        assert f^neg==255; dual_checks+=1
    # Enumerate one-gate circuits, all targets, both starting polarities, up to two blocks.
    rows=[]
    for r in range(3):
        fs=set(); circuits=0
        for depth in range(r+1):
            for first in ('EA' if depth else 'E'):
                pre=[(first if j%2==0 else ('A' if first=='E' else 'E'),2) for j in range(depth)]
                n=5+2*depth
                for t,i,j in product(range(16),range(n),range(n)):
                    fs.add(truth_table(3,pre,[(t,i,j)],n)); circuits+=1
        # M=8, m=3: distance > 4/3, equivalently 3*d>4.
        good=[f for f in range(256) if all(3*(f^c).bit_count()>4 for c in fs)]
        assert good
        # Enumerate all SOUND pairs of positive/negative certificate predicates.
        pairs=0; peak=0
        for f in good:
            for pos in fs:
                if pos & (255^f): continue
                for neg in fs:
                    if neg & f: continue
                    unresolved=8-(pos|neg).bit_count()
                    errors=(pos^f).bit_count()+((255^neg)^f).bit_count()
                    assert errors==unresolved
                    assert 3*(8-unresolved)<16
                    peak=max(peak,8-unresolved); pairs+=1
        # Canonical greedy prefix search vs exhaustive lexicographic choice.
        words=[format(f,'08b')[::-1] for f in good]; prefix=''
        for _ in range(8):
            prefix += '0' if any(w.startswith(prefix+'0') for w in words) else '1'
        assert prefix==min(words)
        rows.append(dict(r=r,circuits=circuits,functions=len(fs),robust_targets=len(good),sound_pairs=pairs,max_covered=peak,canonical=prefix))
    print(dict(dual_checks=dual_checks,rows=rows,discrepancies=0))
if __name__=='__main__': main()
