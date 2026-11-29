"""Verify compact root-row deletion certificates using synchronous exact semijoins.
Requires replay15.py blob dd6e0baa81602a1d7a1f464ad650034052480c45.
Usage: python check119.py native.eb.json certificate.json (assertions enabled)."""
import json, sys, collections as C
from pathlib import Path
import replay15 as v

def verify_batch(F, probes):
    P=len(probes)
    if not P:return 0
    U=(1<<P)-1; tags=C.defaultdict(int); owners=C.defaultdict(int)
    for k,(i,w) in enumerate(probes):
        assert w in F[i][1]
        tags[i,w]|=1<<k; owners[i]|=1<<k
    M=[[(U^owners[i])|tags[i,w] for w in W] for i,(B,W) in enumerate(F)]
    pairs=[]; events=0
    for i,(B,W) in enumerate(F):
        for j,(D,V) in enumerate(F):
            if i==j:continue
            S=sorted(set(B)&set(D)); events+=1
            if not S:continue
            p=[B.index(x) for x in S]; q=[D.index(x) for x in S]
            A=[tuple(w>>k&1 for k in p) for w in W]
            Z=[tuple(w>>k&1 for k in q) for w in V]
            pairs.append((i,j,A,Z)); events+=len(A)+len(Z)
    while True:
        nxt=[z.copy() for z in M]
        for i,j,A,Z in pairs:
            supp={}
            for key,mask in zip(Z,M[j]):supp[key]=supp.get(key,0)|mask; events+=1
            for k,key in enumerate(A):nxt[i][k]&=supp.get(key,0); events+=1
        valid=U
        for row in nxt:
            s=0
            for mask in row:s|=mask;events+=1
            valid&=s;events+=1
        if valid==0:return events
        assert nxt!=M, 'at least one claimed impossible row survives'
        M=nxt

def check(raw,c):
    assert c['format']=='T1-19-ROW-SHADOW-v1' and c['guard_id']=='EMPTY' and c['residual_id']=='ROOT' and c['parents']==[]
    iid='STRICT-EB4-v1:sha256:'+v.H(raw)
    assert iid==c['instance_id'] and 8*len(raw)==c['original_N_bits']
    F,p=v.source(json.loads(raw)); assert F is not None
    X,R,T,ct=v.chart(F,p)
    assert v.H(v.enc({'high':X,'regions':R,'allowed':T}))==c['chart_sha256']
    assert v.H(v.enc({'port':p}))==c['map_sha256']
    assert c['inner_residual_id']=='RESIDUAL-v1:sha256:'+v.H(v.enc(['PNP-RESIDUAL-v1',iid,'EMPTY','TAGGED-DEMAND-REGIONS-v1',c['chart_sha256'],c['map_sha256']]))
    F=[(tuple(q['B']),tuple(t)) for q,t in zip(R,T)]; initial=sum(len(W) for B,W in F); events=0
    for e in c['epochs']:
        for key in ('deleted','probe'):
            bad=[]; seen=set()
            for i,word in e[key]:
                assert 0<=i<len(F) and i not in seen;seen.add(i);z=int(word,16);assert z>0
                while z:
                    w=(z&-z).bit_length()-1;z&=z-1;bad.append((i,w))
            events+=verify_batch(F,bad); S=set(bad)
            F=[(B,tuple(w for w in W if (i,w) not in S)) for i,(B,W) in enumerate(F)]
    empty=[i for i,(B,W) in enumerate(F) if not W]
    if c['claim']=='NO':assert empty
    else:assert c['claim']=='ROW_DELETION_PREFIX'
    return {'initial_rows':initial,'remaining_rows':sum(len(W) for B,W in F),'empty_factors':empty,'projection_tests':ct,'checker_events':events}
if __name__=='__main__':
    raw=Path(sys.argv[1]).read_bytes();cert=Path(sys.argv[2]).read_bytes()
    print(json.dumps({'certificate_id':'CERT-v1:sha256:'+v.H(cert),**check(raw,json.loads(cert))}))
