"""Checks for the exact run width of the ATC-RRC-4 two-pass grid word.
(1) reverse row-major order attains max prefix run count q+1 (q=2..16);
(2) delta_G(S) = 2 r(S) on random subsets (sentinel multigraph identity);
(3) for random and hill-climbed orders (q=5..12), the proof's witness prefix
    (S_t if it has an empty line, else S_{t-1}, t = first step a full line appears)
    has r >= q+1, and no order found beats q+1;
(4) Case-A lemma: full row + empty row => r2 >= q, on random subsets."""
import random
random.seed(20261205)
def word(q):
    n=q*q
    return [i*q+j for i in range(q) for j in range(q)]+[i*q+j for j in range(q) for i in range(q)]
def runs(w,S):
    r=0;prev=False
    for x in w:
        c=x in S
        if c and not prev: r+=1
        prev=c
    return r
def delta(w,S):
    seq=[-1]+w+[-1];d=0
    for a,b in zip(seq,seq[1:]):
        if a!=b and ((a in S) if a>=0 else False)!=((b in S) if b>=0 else False): d+=1
    return d
def width(w,order):
    S=set();b=0
    for v in order:
        S.add(v);b=max(b,runs(w,S))
    return b
def full_lines(q,S):
    rows=[all(i*q+j in S for j in range(q)) for i in range(q)]
    cols=[all(i*q+j in S for i in range(q)) for j in range(q)]
    erows=[all(i*q+j not in S for j in range(q)) for i in range(q)]
    ecols=[all(i*q+j not in S for i in range(q)) for j in range(q)]
    return rows,cols,erows,ecols
def witness(q,w,order):
    S=set()
    for v in order:
        prev=set(S);S.add(v)
        fr,fc,er,ec=full_lines(q,S)
        if any(fr) or any(fc):
            if (any(fr) and any(er)) or (any(fc) and any(ec)): return runs(w,S),'S_t'
            return runs(w,prev),'S_t-1'
out=[]
for q in range(2,17):
    w=word(q);n=q*q
    rev=list(range(n))[::-1]
    out.append(f"q={q}: reverse row-major width={width(w,rev)} (q+1={q+1})")
bad=0;cnt=0
for q in range(2,9):
    w=word(q)
    for _ in range(300):
        S=set(x for x in range(q*q) if random.random()<random.random())
        cnt+=1
        if delta(w,S)!=2*runs(w,S): bad+=1
out.append(f"delta=2r identity: {cnt} random subsets q=2..8, failures={bad}")
# Case A lemma
fails=0;tested=0
for q in range(3,11):
    w2=[i*q+j for j in range(q) for i in range(q)]
    for _ in range(2000):
        i0,i1=random.sample(range(q),2)
        S=set(x for x in range(q*q) if random.random()<0.5)
        S|={i0*q+j for j in range(q)}; S-={i1*q+j for j in range(q)}
        tested+=1
        if runs(w2,S)<q: fails+=1
out.append(f"Case-A lemma (full row & empty row => pass-2 runs >= q): {tested} subsets q=3..10, failures={fails}")
for q in range(5,13):
    w=word(q);n=q*q;best=10**9;wfail=0;trials=0
    for _ in range(60):
        order=list(range(n));random.shuffle(order)
        cur=width(w,order)
        for it in range(150 if q<=8 else 60):
            a,b=random.sample(range(n),2);o2=order[:];o2[a],o2[b]=o2[b],o2[a]
            c2=width(w,o2)
            if c2<=cur: order,cur=o2,c2
        for o in (order,):
            trials+=1
            rv,which=witness(q,w,o)
            if rv<q+1: wfail+=1
        best=min(best,cur)
    out.append(f"q={q}: best hill-climbed width={best} (claimed b_min=q+1={q+1}); witness-prefix failures={wfail}/{trials}")
print("\n".join(out))
