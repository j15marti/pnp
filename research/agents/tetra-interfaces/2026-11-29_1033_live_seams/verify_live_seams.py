"""Standalone certificate replay on a supplied, already authenticated character chart.
This checker does not authenticate the native-to-chart adapter; dynamic_seam.py does that separately.
Usage: python verify_live_seams.py seam_certificates.json
"""
import json,sys
from collections import defaultdict

def basis(words):
    p={}
    for x in words:
        while x:
            j=x.bit_length()-1
            if j not in p:p[j]=x;break
            x^=p[j]
    return tuple(p[j] for j in sorted(p,reverse=True))

def intersection(a,b):
    p={x.bit_length()-1:(x,0) for x in a};out=[]
    for y in b:
        x=y;v=y
        while x:
            j=x.bit_length()-1
            if j not in p:p[j]=(x,v);break
            u,w=p[j];x^=u;v^=w
        else:
            if v:out.append(v)
    return basis(out)

def coordinates(x,columns):
    p={}
    for i,y in enumerate(columns):
        w=1<<i
        while y:
            j=y.bit_length()-1
            if j not in p:p[j]=(y,w);break
            u,v=p[j];y^=u;w^=v
    result=0
    while x:
        j=x.bit_length()-1;assert j in p
        y,w=p[j];x^=y;result^=w
    return result

def evaluate(x,columns):
    return sum(((x&y).bit_count()&1)<<i for i,y in enumerate(columns))

def replay(chart,trace):
    m=len(chart);allids=set(range(m));live={};checks=[0,0]
    def span(ids):return basis(x for i in sorted(ids) for x in chart[i][0])
    def cut(ids):return intersection(span(ids),span(allids-ids))
    for i,(u,rows) in enumerate(chart):
        w=cut({i});live[i]=({i},w,{evaluate(g,w) for g in rows})
    for step in trace:
        if step[0]=='delete':
            _,a,b,removed=step;assert a!=b and removed
            _,u,x=live[a];_,v,y=live[b];i=intersection(u,v)
            l=[coordinates(z,u) for z in i];r=[coordinates(z,v) for z in i]
            support={evaluate(z,r) for z in y};checks[0]+=len(y)+len(removed)
            assert len(set(removed))==len(removed) and all(z in x and evaluate(z,l) not in support for z in removed)
            x.difference_update(removed)
            if not x:return 'UNSAT',checks
        else:
            assert step[0]=='merge'
            _,p,a,b,size=step;assert a!=b and p not in live
            ia,u,x=live.pop(a);ib,v,y=live.pop(b);assert ia.isdisjoint(ib)
            owners=ia|ib;w=cut(owners);i=intersection(u,v)
            l=[coordinates(z,u) for z in i];r=[coordinates(z,v) for z in i]
            outmap=[coordinates(z,u+v) for z in w];buckets=defaultdict(list)
            for z in y:buckets[evaluate(z,r)].append(z)
            result=set()
            for z in x:
                for q in buckets[evaluate(z,l)]:
                    checks[1]+=1;result.add(evaluate(z|(q<<len(u)),outmap))
            assert len(result)==size
            if not result:return 'UNSAT',checks
            live[p]=(owners,w,result)
    if len(live)==1:
        ids,w,r=next(iter(live.values()));assert ids==allids and not w and r=={0}
        return 'SAT',checks
    return 'UNKNOWN',checks

if __name__=='__main__':
    data=json.load(open(sys.argv[1]))
    for name,entry in data.items():
        decision,checks=replay(entry['chart'],entry['trace']);assert decision==entry['decision']
        print(name,decision,checks)
