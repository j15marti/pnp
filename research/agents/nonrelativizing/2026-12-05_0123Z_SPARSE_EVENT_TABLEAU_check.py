"""Finite gate-level check of sparse-event tableau decoding. Not a PA formalization."""
import random
from collections import defaultdict

RNG = random.Random(20261204)

# Tape symbols 0,1,2; head marker is (state+1)*3+symbol. State 2 idles.
def dense(initial, rule, U):
    tape = defaultdict(int, enumerate(initial)); pos=0; state=0
    out=[]
    for t in range(U+1):
        out.append(tuple(tape[j] + (3*(state+1) if j==pos else 0) for j in range(-U,2*U+1)))
        if t<U and state!=2:
            sym, direction, state = rule[state,tape[pos]]
            tape[pos]=sym; pos+=direction
    return out

def sparse(initial,rule,U):
    tape=defaultdict(int,enumerate(initial)); pos=0; state=0
    events=defaultdict(list)
    for j,sym in enumerate(initial):
        if sym or j==0: events[j].append((0,sym+(3 if j==0 else 0)))
    if not initial: events[0].append((0,3))
    for t in range(1,U+1):
        if state==2: break
        oldpos,oldstate=pos,state
        sym, direction, state = rule[state,tape[pos]]
        oldvals={oldpos:tape[oldpos]+3*(oldstate+1)}
        if direction: oldvals[oldpos+direction]=tape[oldpos+direction]
        tape[pos]=sym; pos+=direction
        for j,v in oldvals.items():
            new=tape[j]+(3*(state+1) if j==pos else 0)
            if v!=new: events[j].append((t,new))
    intervals=[]
    for j,es in events.items():
        for i,(lo,sym) in enumerate(es):
            hi=es[i+1][0] if i+1<len(es) else U+1
            if sym: intervals.append((j+U,lo,hi,sym))
    return intervals

# Evaluate actual fan-in-two Boolean gate operations over all indexed inputs
# in parallel. This is test acceleration only, not a claimed physical runtime.
class Gates:
    def __init__(self, coords,w):
        self.full=(1<<len(coords))-1;self.w=w; self.count=0
        self.addr=[sum(((j>>k)&1)<<i for i,(j,t) in enumerate(coords)) for k in range(w)]
        self.time=[sum(((t>>k)&1)<<i for i,(j,t) in enumerate(coords)) for k in range(w)]
    def AND(self,a,b): self.count+=1;return a&b
    def OR(self,a,b): self.count+=1;return a|b
    def NOT(self,a): self.count+=1;return self.full^a
    def eq(self,bits,k):
        v=self.full
        for i,b in enumerate(bits):v=self.AND(v,b if k>>i&1 else self.NOT(b))
        return v
    def lt(self,bits,k):
        v=0
        for i,b in enumerate(bits):
            if k>>i&1:v=self.OR(self.NOT(b),v)
            else:v=self.AND(self.NOT(b),v)
        return v
def check():
    comparisons=0;cases=0;max_ratio=0;max_events=0
    for _ in range(180):
        U=RNG.randrange(5,65);initial=[RNG.randrange(3) for _ in range(RNG.randrange(1,U+1))]
        rule={(q,a):(RNG.randrange(3),RNG.choice([-1,0,1]),RNG.choices([0,1,2],[5,5,1])[0]) for q in range(2) for a in range(3)}
        rows=dense(initial,rule,U);intervals=sparse(initial,rule,U)
        # Oversized address width models B larger than actual proof/clock.
        w=(3*U+1).bit_length()+RNG.randrange(4)
        coords=[(j,t) for t in range(U+1) for j in range(3*U+1)]
        gates=Gates(coords,w);outputs=[0]*4
        for j,lo,hi,sym in intervals:
            term=gates.AND(gates.eq(gates.addr,j),gates.AND(gates.NOT(gates.lt(gates.time,lo)),gates.lt(gates.time,hi)))
            for k in range(4):
                if sym>>k&1:outputs[k]=gates.OR(outputs[k],term)
        flat=[v for row in rows for v in row]
        for k in range(4):
            expected=sum(((v>>k)&1)<<i for i,v in enumerate(flat));assert expected==outputs[k]
        assert len(intervals)<=len(initial)+2*U+1
        assert gates.count<=len(intervals)*(6*w+8)
        comparisons+=len(flat);cases+=1
        max_ratio=max(max_ratio,gates.count/max(1,len(intervals)*w));max_events=max(max_events,len(intervals))
    print(dict(cases=cases,cell_record_comparisons=comparisons,bit_comparisons=4*comparisons,max_interval_count=max_events,max_gates_per_interval_per_address_bit=round(max_ratio,4),failures=0))
if __name__=='__main__':check()
