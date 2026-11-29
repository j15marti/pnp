"""Independent scalar checker for new conditional affine row exclusions. Requires native bytes and replay15.py."""
import json,sys,collections as C,time,hashlib
from pathlib import Path
import replay15 as v

def build(F):
    # independent tuple-key compatibility: direct masks of compatible rows
    arcs=[];rev=[[] for _ in F];inc=C.defaultdict(list)
    for i,(B,W) in enumerate(F):
        for x in B:inc[x].append(i)
    pairs=set((i,j) for a in inc.values() for i in a for j in a if i!=j)
    for i,j in sorted(pairs):
        B,W=F[i];D,V=F[j];S=sorted(set(B)&set(D));p=[B.index(x) for x in S];q=[D.index(x) for x in S]
        d=C.defaultdict(int)
        for z,w in enumerate(V):d[tuple((w>>k)&1 for k in q)]|=1<<z
        supp=[d[tuple((w>>k)&1 for k in p)] for w in W];rev[j].append(len(arcs));arcs.append((i,j,supp))
    return arcs,rev

def add(basis,mask,b):
    while mask:
        lo=mask&-mask
        if lo not in basis:basis[lo]=(mask,b);return True
        a,c=basis[lo];mask^=a;b^=c
    return b==0

def reduce(basis,mask):
    b=0
    while mask:
        lo=mask&-mask
        if lo not in basis:return None
        a,c=basis[lo];mask^=a;b^=c
    return b

def check_one(F,arcs,rev,probe,ctr,project=True):
    i,w=probe;A=[(1<<len(W))-1 for B,W in F];A[i]=1<<F[i][1].index(w);ids={x:j for j,x in enumerate(sorted({x for B,W in F for x in B}))}
    if not all(A):return True
    for epoch in range(3):
        Q=C.deque(range(len(arcs)));pending=set(Q)
        while Q:
            k=Q.popleft();pending.remove(k);i,j,supp=arcs[k];m=A[i];n=0
            while m:
                b=m&-m;m^=b;ctr['row_support']+=1
                if supp[b.bit_length()-1]&A[j]:n|=b
            if not n:return True
            if n!=A[i]:
                A[i]=n
                for k0 in rev[i]:
                    if k0 not in pending:Q.append(k0);pending.add(k0)
        D={};locals=[]
        # For each factor, all parity masks constant across its remaining explicit words.
        for i,(B,W) in enumerate(F):
            words=[w for j,w in enumerate(W) if A[i]>>j&1];assert words
            masks=[0]*(1<<len(B))
            for q in range(1,len(masks)):
                lo=q&-q;masks[q]=masks[q^lo]^(1<<ids[B[lo.bit_length()-1]])
            locals.append(masks)
            anchor=words[0];delta=[anchor^w for w in words]
            for q in range(1,len(masks)):
                ctr['local_parity']+=len(delta)
                if all((q&d).bit_count()%2==0 for d in delta):
                    if not add(D,masks[q],(q&anchor).bit_count()%2):return True
        if not project:return False
        change=False
        for i,(B,W) in enumerate(F):
            tests=[]
            for q,mask in enumerate(locals[i][1:],1):
                ctr['global_parity']+=1;b=reduce(D,mask)
                if b is not None:tests.append((q,b))
            m=A[i];n=0
            while m:
                bit=m&-m;m^=bit;w=W[bit.bit_length()-1];ctr['projection_row_tests']+=len(tests)
                if all((w&q).bit_count()%2==b for q,b in tests):n|=bit
            if not n:return True
            change|=A[i]!=n;A[i]=n
        if not change:return False
    return False


def verify(raw,cert):
    assert cert['format']=='T120-CONDITIONAL-AFFINE-v1' and cert['model']=='STRICT-EB4-v1'
    iid='STRICT-EB4-v1:sha256:'+v.H(raw)
    assert iid==cert['instance_id'] and 8*len(raw)==cert['original_N_bits']
    assert cert['guard_id']=='EMPTY' and cert['residual_id']=='ROOT' and cert['parents']==[]
    F0,p=v.source(json.loads(raw));assert F0 is not None
    X,R,T,ct=v.chart(F0,p)
    assert v.H(v.enc({'high':X,'regions':R,'allowed':T}))==cert['chart_sha256']
    assert v.H(v.enc({'port':p}))==cert['map_sha256']
    rid='RESIDUAL-v1:sha256:'+v.H(v.enc(['PNP-RESIDUAL-v1',iid,'EMPTY','TAGGED-DEMAND-REGIONS-v1',cert['chart_sha256'],cert['map_sha256']]))
    assert rid==cert['inner_residual_id']
    F=[(tuple(r['B']),tuple(t)) for r,t in zip(R,T)];arcs,rev=build(F)
    ctr=C.Counter();seen=set();counts=C.Counter()
    for mode in ('GE','projection'):
        for i,hexword in cert[mode]:
            assert 0<=i<len(F);z=int(hexword,16);assert z>0
            while z:
                b=z&-z;z^=b;w=b.bit_length()-1
                assert (i,w) not in seen and w in F[i][1];seen.add((i,w))
                assert check_one(F,arcs,rev,(i,w),ctr,mode=='projection');counts[mode]+=1
    return {'verified':dict(counts),'counts':dict(ctr),'chart_tests':ct}
if __name__=='__main__':
    raw=Path(sys.argv[1]).read_bytes();c=Path(sys.argv[2]).read_bytes()
    print(json.dumps({'certificate_id':'CERT-v1:sha256:'+v.H(c),**verify(raw,json.loads(c))}))
