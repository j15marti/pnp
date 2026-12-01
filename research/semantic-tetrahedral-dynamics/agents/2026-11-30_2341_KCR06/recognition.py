"""Native coNP-completeness reduction for exact affine/bijunctive support recognition."""
from audit import BASE,backbone,covers,check
import json,itertools

def attach(C,i,v):
    n=len(C);R=[list(c) for c in C]+[[n+x for x in c] for c in BASE]*1+[[n+18+x for x in c] for c in BASE]
    # input v equals root a=x0; root x2 equals leaf x2
    def splice(i,x,j,y):R[i][R[i].index(x)]=y;R[j][R[j].index(y)]=x
    splice(i,v,n+0,n+0)
    splice(n+1,n+2,n+18+1,n+18+2)
    check(R);return R

def ternary(C,S):
    return any(all(any(v in s for s in S) for v in c) for c in C)
if __name__=='__main__':
    out=[]
    for delta in (0,1):
        C=backbone(delta);S,_=covers(C)
        for v in (0,1,2,3,6,10,11):
            i=next(i for i,c in enumerate(C) if v in c);R=attach(C,i,v);T,calls=covers(R)
            assert bool(T)==bool(S) and ternary(R,T)==bool(S)
            assert {frozenset(x for x in s if x<len(C)) for s in T}==set(S)
            out.append({'input_SAT':bool(S),'port':v,'port_value':int(v in S[0]) if S else None,'output_count':len(T),'ternary_witness':ternary(R,T),'calls':calls})
    print(json.dumps(out,indent=2))
