"""Finite controls for ABI-SOI-SAG: single-AND autonomous iteration.
Sparse checks use independently generated possible-event intersections;
one dense check executes every microstep of the stated recurrence.
"""
from itertools import combinations_with_replacement, product
from random import Random
rng=Random(20261206)

def labels(k):
    b=3*k+1; c=3*k*k+1
    s=[i+b*i*i+b*c*i**3 for i in range(1,k+1)]
    return s,3*s[-1]+1

def compile_circuit(n, gates, outs):
    # An operand is (constant, list of wire indices); inputs precede gates.
    # Each signal has two copies, roles A and B. Outputs have their own labels.
    m=n+len(gates)+n; s,P=labels(2*m)
    A=set(); B=set(); ca=set(); cb=set()
    def operand(target, op, role):
        const, sources=op; taps=A if role==0 else B; pulses=ca if role==0 else cb
        if const: pulses.symmetric_difference_update({s[target]})
        for j in sources:
            source=2*j+role
            assert source!=target
            d=(s[target]-s[source])%P
            assert d
            taps.symmetric_difference_update({d})
    for j in range(m):
        for role in range(2):
            target=2*j+role
            if j<n: a,b=(0,[n+len(gates)+j]),(1,[])
            elif j<n+len(gates): a,b=gates[j-n]
            else: a,b=outs[j-n-len(gates)],(1,[])
            operand(target,a,0); operand(target,b,1)
    # Independently compute every phase where either operand could be nonzero.
    S=set(s); pa=ca|{(u+d)%P for u in S for d in A}; pb=cb|{(u+d)%P for u in S for d in B}
    candidates=sorted(pa&pb)
    assert set(candidates)<=S
    assert not A&B
    return s,P,A,B,ca,cb,candidates

def eval_circuit(x,gates,outs):
    w=list(x)
    def val(op): return (op[0]+sum(w[i] for i in op[1]))%2
    for a,b in gates: w.append(val(a)&val(b))
    return tuple(val(a) for a in outs)

def run(x,gates,outs,rounds,dense=False):
    n=len(x); s,P,A,B,ca,cb,events=compile_circuit(n,gates,outs)
    outbase=2*(n+len(gates))
    hist={s[outbase+2*j+role]-P for j,v in enumerate(x) if v for role in range(2)}
    checks=0
    for r in range(rounds):
        x=eval_circuit(x,gates,outs)
        for t0 in (range(P) if dense else events):
            t=r*P+t0
            a=(int(t0 in ca)+sum(t-d in hist for d in A))%2
            b=(int(t0 in cb)+sum(t-d in hist for d in B))%2
            if a&b:
                assert t0 in s
                hist.add(t)
            checks+=1
        for j,v in enumerate(x):
            assert all(((r*P+s[outbase+2*j+role]) in hist)==bool(v) for role in range(2))
        # The actual delay line has only P bits; discard older events.
        hist={t for t in hist if t>=(r*P)}
    return checks,P

triple_checks=0
for k in range(2,33):
    s,P=labels(k)
    sums=[sum(z)%P for z in combinations_with_replacement(s,3)]
    assert len(sums)==len(set(sums)); triple_checks+=len(sums)

def randop(m): return rng.randrange(2),[j for j in range(m) if rng.randrange(2)]
cases=0; events=0
for n in range(1,5):
    for g in range(5):
        for _ in range(12):
            gates=[(randop(n+j),randop(n+j)) for j in range(g)]
            outs=[randop(n+g) for _ in range(n)]
            for x in product(range(2),repeat=n):
                c,_=run(x,gates,outs,4); events+=c; cases+=1
# Four signal labels, one input and one complemented output, full microstep run.
dense_steps,P=run((0,),[],[(1,[0])],3,dense=True)
print(f'triple_checks={triple_checks}, circuit_state_cases={cases}, sparse_events={events}, dense_steps={dense_steps}, dense_period={P}, failures=0')

# Constant-tap streaming CA: symbol (boundary,data); boundary remains fixed.
# Interior rule data'=(left_data AND right_data) XOR center_data,
# then force boundary data to zero. Two AND gates, six input bits.
# Input order left(boundary,data), center(boundary,data), right(boundary,data).
ca_gates=[((0,[1]),(0,[5])),((1,[2]),(0,[3,6]))]
ca_outs=[(0,[2]),(0,[7])]

def compile_stream(m):
    n=6; g=len(ca_gates); w=2; s,P=labels(2*(n+g+w))
    A=set(); B=set(); ca=set(); cb=set()
    def put(target,op,role,lag=0):
        const,sources=op; taps=A if role==0 else B; pulses=ca if role==0 else cb
        if const: pulses.symmetric_difference_update({s[target]})
        for j in sources:
            source=2*j+role; assert target!=source
            d=lag*P+s[target]-s[source]; assert d>0
            taps.symmetric_difference_update({d})
    for j in range(n+g+w):
        for role in range(2):
            target=2*j+role
            if j<n:
                lag=m+1-j//2
                put(target,(0,[n+g+j%2]),0,lag)
                put(target,(1,[]),1)
            else:
                a,b=ca_gates[j-n] if j<n+g else (ca_outs[j-n-g],(1,[]))
                put(target,a,0); put(target,b,1)
    S=set(s); events=sorted((ca|{(u+d)%P for u in S for d in A}) & (cb|{(u+d)%P for u in S for d in B}))
    assert set(events)<=S
    return s,P,A,B,ca,cb,events

def ca_step(row):
    return [((b,0) if b else (0,(row[i-1][1]&row[i+1][1])^v)) for i,(b,v) in enumerate(row)]

stream_cases=0; stream_events=0; tap_counts=set()
for m in range(3,10):
    s,P,A,B,ca,cb,events0=compile_stream(m); tap_counts.add((len(A),len(B)))
    output_base=2*(6+len(ca_gates)); D=max(A|B)
    for bits in product(range(2),repeat=m-2):
        row=[(1,0),*((0,b) for b in bits),(1,0)]
        hist={j*P+s[output_base+2*i+role] for j,sym in enumerate([(1,0)]+row,start=-m-1) for i,v in enumerate(sym) if v for role in range(2)}
        for r in range(4):
            row=ca_step(row)
            for j,sym in enumerate(row):
                macro=r*m+j
                for phase in events0:
                    t=macro*P+phase
                    a=(int(phase in ca)+sum(t-d in hist for d in A))%2
                    b=(int(phase in cb)+sum(t-d in hist for d in B))%2
                    if a&b: hist.add(t)
                    stream_events+=1
                for i,v in enumerate(sym):
                    assert all(((macro*P+s[output_base+2*i+role]) in hist)==bool(v) for role in range(2))
                hist={t for t in hist if t>=(macro+1)*P-D}
        stream_cases+=1
assert len(tap_counts)==1
print(f'stream_cases={stream_cases}, stream_events={stream_events}, fixed_tap_counts={tap_counts}, failures=0')
