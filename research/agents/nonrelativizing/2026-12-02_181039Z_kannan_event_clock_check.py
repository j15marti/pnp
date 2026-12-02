"""Finite regression for event-clock compilation (ECC-1). No asymptotic claim."""
from itertools import product
from random import Random

def decode(events, initial, tick):
    records = [(i, 1, 0) for i in range(len(initial))]
    records += [(i, 0, int(t <= tick)) for i,t in events]
    records.sort(key=lambda x:(x[0],x[1]))
    prev = -1; parity = 0; out = []
    for i, sent, bit in records:
        if i != prev: parity = 0
        parity ^= bit
        if sent: out.append((i, initial[i]^parity))
        prev = i
    return tuple(v for _,v in sorted(out))

def trace(maps, initial):
    a = initial; hist = [a]; events = []
    for t, f in enumerate(maps, 1):
        b = f[a]
        events += [(i,t) for i,(u,v) in enumerate(zip(a,b)) if u != v]
        hist.append(b); a = b
    return hist, events

def verify(maps, initial, events, b, cap):
    H = len(maps); n = len(initial)
    if len(events)>cap or any(not (0<=i<n and 1<=t<=H) for i,t in events): return False
    return all(maps[t][decode(events,initial,t)] == decode(events,initial,t+1) for t in range(H)) and decode(events,initial,H)[0] == b

def run():
    states = list(product(range(2), repeat=2)); H=3
    slots = list(product(range(2),range(1,H+1)))
    candidates = [[v for v,b in zip(slots,mask) if b] for mask in product(range(2),repeat=len(slots))]
    checked=0; clocks=0; cases=0
    for outputs in product(states, repeat=len(states)):
        f = dict(zip(states,outputs)); maps=[f]*H
        for initial in states:
            hist,events=trace(maps,initial); cases+=1
            for cand in candidates:
                expected = set(cand)==set(events)
                for b in (0,1):
                    assert verify(maps,initial,cand,b,len(cand)) == (expected and b==hist[-1][0])
                    checked+=1
            for cap in range(len(slots)+1):
                assert verify(maps,initial,events,hist[-1][0],cap)==(len(events)<=cap)
                clocks+=1
    rng=Random(328); varying=0; duplicates=0
    for _ in range(1000):
        n=rng.choice([1,2,3,4]); H=rng.randrange(0,9)
        states=list(product(range(2),repeat=n)); initial=rng.choice(states)
        maps=[{a:rng.choice(states) for a in states} for _ in range(H)]
        hist,events=trace(maps,initial)
        assert all(decode(events,initial,t)==a for t,a in enumerate(hist))
        assert verify(maps,initial,events,hist[-1][0],len(events))
        assert not verify(maps,initial,events,1-hist[-1][0],len(events))
        assert not verify(maps,initial,events+[(n,1)],hist[-1][0],len(events)+1)
        varying+=1
        if H:
            extra=(rng.randrange(n),rng.randrange(1,H+1)); dup=events+[extra,extra]
            rng.shuffle(dup)
            assert verify(maps,initial,dup,hist[-1][0],len(dup))
            duplicates+=1
    print(dict(static_network_initial_cases=cases, candidate_polarity_checks=checked, cap_checks=clocks, varying_clock_cases=varying, canceling_duplicate_cases=duplicates, discrepancies=0))

if __name__=='__main__': run()
