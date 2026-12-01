"""DGC10 reverse-shore replay. Run alongside the DGC09 reproducibility files."""
import json,hashlib,itertools
from dgc08_audit import graph,reference,prism

def reduce(v,B):
    m=0
    for p in sorted(B,reverse=True):
        if v>>p&1:
            a,b=B[p];v^=a;m^=b
    return v,m

def elim(cols):
    B={};K=[]
    for i,v in enumerate(cols):
        v,m=reduce(v,B);m^=1<<i
        if v:B[v.bit_length()-1]=(v,m)
        else:K.append(m)
    return B,K

def xor(cols,mask):
    v=0
    while mask:
        low=mask&-mask;v^=cols[low.bit_length()-1];mask^=low
    return v

def words(K):
    w=[0]
    for k in K:w += [x^k for x in w]
    return w

def opt(v,E):
    B,K=E;r,m=reduce(v,B)
    if r:return float('inf'),None
    assert len(K)<=15
    z=min((m^k for k in words(K)),key=int.bit_count)
    return z.bit_count(),z

def strict(g):
    return all(g[i^j]<g[i]+g[j] for i in range(1,8) for j in range(i+1,8))

def run():
    old=json.load(open('dgc09_square_results.json'))['examples']
    controls=[old['planarization_SAT_example'],old['planarization_UNSAT_example']]
    controls.extend(dict(clauses=prism(n),n=n) for n in (6,12,18,24))
    out=[]
    for o in controls:
        cl=o['clauses'];n=len(cl);G,_=graph(cl)
        V=[sum(1<<j for j,row in enumerate(cl) if i in row) for i in range(n)];t=(1<<n)-1
        enc=json.dumps(cl,separators=(',',':')).encode();sha=hashlib.sha256(enc).hexdigest()
        assert not o.get('sha') or o['sha']==sha
        sols,nodes=reference(cl);minimum,w=opt(t,elim(V));assert (minimum==n/3)==bool(sols)
        rec=dict(n=n,N=8*len(enc),sha=sha,minimum=minimum,covers=len(sols),reference_nodes=nodes,probes=0,rank3=0,strict=0,example=None)
        for i,j in itertools.combinations(range(n),2):
            R=[i,j];L=[k for k in range(n) if k not in R];l=[V[k] for k in L];rr=[V[k] for k in R];E=elim(l);rt=rr+[t]
            D=elim([reduce(v,E[0])[0] for v in rt]);S=elim([xor(rt,k) for k in D[1]])
            rec['probes']+=1
            if len(S[0])!=3:continue
            rec['rank3']+=1;B=[v for v,_ in S[0].values()];ss=words(B);opts=[opt(s,E) for s in ss];g=[v for v,_ in opts]
            assert all(g[x^y]<=g[x]+g[y] for x in range(8) for y in range(8))
            right=elim(rr);best,k=min((g[k]+opt(t^s,right)[0],k) for k,s in enumerate(ss));assert best==minimum
            _,x=opt(t^ss[k],right);y=opts[k][1];assert xor(l,y)^xor(rr,x)==t and y.bit_count()+x.bit_count()==minimum
            if strict(g):
                rec['strict']+=1
                if rec['example'] is None:rec['example']=dict(right=R,left=L,basis=B,g=g,lifts=[m for _,m in opts])
        out.append(rec);print(json.dumps(rec),flush=True)
    return out
if __name__=='__main__':
    with open('dgc10_reverse_results.json','w') as f:json.dump(run(),f,indent=2)
