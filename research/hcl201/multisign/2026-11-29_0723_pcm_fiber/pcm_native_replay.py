"""Reconstruct tagged fiber certificate from original bytes. Python 3.10+.
Dependency: replay_cycle_frontier.py at pnp commit 14539a6802ae304c47908b6b58c52a71d950ff7e.
Run: python pcm_native_replay.py joint.eb.json random.eb.json
"""
import json, hashlib, sys
from collections import Counter, defaultdict
from replay_cycle_frontier import native, REG

def anf(values):
    a=list(values)
    for j in range((len(a)-1).bit_length()):
        for k in range(len(a)):
            if k>>j&1:a[k]^=a[k^(1<<j)]
    return [k for k,c in enumerate(a) if c]

def evaluate(poly,x):return sum(x&m==m for m in poly)%2

def run(path,expected):
    f,V,h,visits,peels=native(path,expected)
    occ=defaultdict(list)
    for i,(v,rows,o) in enumerate(f):
        for x in v:occ[x].append(i)
    used=set();messages=[];clauses=[];evals=0;neutral=0
    for z,js in sorted(occ.items()):
        if len(js)!=2 or set(js)&used:continue
        v=sorted({x for j in js for x in f[j][0]}-{z})
        if len(v)>4:continue
        used.update(js);P=[]
        for j in js:
            s,w,o=f[j];p=anf([int(t not in w) for t in range(1<<len(s))]);assert max(t.bit_count() for t in p)<=2
            a=[];b=[]
            for t in p:
                mask=sum(1<<v.index(s[i]) for i in range(len(s)) if t>>i&1 and s[i]!=z)
                (a if t>>s.index(z)&1 else b).append(mask)
            P.append((a,b))
        count=[];energy=[];lift=[]
        for y in range(1<<len(v)):
            A=[evaluate(a,y) for a,b in P];B=[evaluate(b,y) for a,b in P];evals+=len(A)
            bad=any(b and not a for a,b in zip(A,B)) or (A[0]*B[1]^A[1]*B[0])
            c=0 if bad else (1 if any(A) else 2)
            vals={x:y>>i&1 for i,x in enumerate(v)};cost=[]
            for t in (0,1):
                vals[z]=t;cost.append(sum(sum(vals[x]<<i for i,x in enumerate(f[j][0])) not in f[j][1] for j in js))
            e=min(sum(B),sum(a^b for a,b in zip(A,B)));assert c==cost.count(0) and e==min(cost)
            count.append(c);energy.append(e);lift.append(cost.index(0) if c else None)
            if not c:clauses.append(tuple(x+1 if not(y>>i&1) else -(x+1) for i,x in enumerate(v)))
        allowed=[y for y,c in enumerate(count) if c]
        assert all(len({(y&t).bit_count()%2 for y in allowed})==2 for t in range(1,1<<len(v))) and 0 in count
        neutral+=1;messages.append({'private':z,'boundary':v,'owners':[list(f[j][2]) for j in js],'count':count,'energy':energy,'lift':lift})
    assert len(used)==len(f)
    nodes=0;literal_visits=0
    def dpll(cs):
        nonlocal nodes,literal_visits
        nodes+=1
        while True:
            if not cs:return True
            if any(not c for c in cs):return False
            unit=next((c[0] for c in cs if len(c)==1),None)
            if unit is None:break
            new=[]
            for c in cs:
                literal_visits+=len(c)
                if unit not in c:new.append(tuple(l for l in c if l!=-unit))
            cs=new
        freq=Counter(abs(l) for c in cs for l in c);x=min(freq,key=lambda k:(-freq[k],k))
        return dpll(cs+[(x,)]) or dpll(cs+[(-x,)])
    assert not dpll(clauses)
    cert={'model':'STRICT-EB4-v1','source_sha256':expected[0],'N':expected[1],'guard':'EMPTY','source_residual':'ROOT','chart_sha256':h,'messages':messages}
    payload=json.dumps(cert,sort_keys=True,separators=(',',':')).encode()
    print(json.dumps({'certificate_sha256':hashlib.sha256(payload).hexdigest(),'certificate_bytes':len(payload),'source_sha256':expected[0],'N':expected[1],'chart_sha256':h,'groups':neutral,'ANF_evaluations':evals,'physical_graph_visits':visits,'private_peels':peels,'CNF_clauses':len(clauses),'CNF_nodes':nodes,'literal_visits':literal_visits,'status':'UNSAT'},sort_keys=True))
    return cert
if __name__=='__main__':
    for path,expected in zip(sys.argv[1:],REG):run(path,expected)
