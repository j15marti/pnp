#!/usr/bin/env python3
"""M49-WPC exact padding equivalence, exhaustive small DAGs."""
from itertools import product
import json, resource, time
from m49_weighted_pebble_check import weighted_reach, plain_pebble

def padded(pred,k):
    n=len(pred)
    # k dummy sources; fill each original's indegree to k; append target.
    return [0]*k + [(p<<k)|((1<<(k-p.bit_count()))-1) for p in pred] + [(1<<(k+n-1))|((1<<(k-1))-1)]

def single_sink(pred):
    reached=1<<(len(pred)-1)
    for i in reversed(range(len(pred))):
        if reached>>i&1: reached|=pred[i]
    return reached==(1<<len(pred))-1

def main():
    start=time.perf_counter(); counts=[]; tests=0
    for n in range(1,7):
        ct=0
        choices=[[p for p in range(1<<i) if p.bit_count()<=2] for i in range(n)]
        for pred in product(*choices):
            if not single_sink(pred): continue
            k=max(1,max(p.bit_count() for p in pred)); pad=padded(pred,k)
            d=0
            while True:
                a=weighted_reach(pred,d); b=plain_pebble(pad,d+k+1); tests+=1
                assert a==b,(pred,d,k,a,b)
                if a: break
                d+=1
            ct+=1
        counts.append([n,ct])
    path=[]
    for n in range(1,32):
        pred=[0]+[1<<(i-1) for i in range(1,n)]
        expected=(n+2).bit_length()-2
        assert weighted_reach(pred,expected)
        assert expected==0 or not weighted_reach(pred,expected-1)
        assert plain_pebble(padded(pred,1),expected+2)
        assert not plain_pebble(padded(pred,1),expected+1)
        path.append([n,expected])
    print(json.dumps({'single_sink_DAG_counts':counts,'padding_cap_checks':tests,'path_formula_checks':len(path),'wall_seconds':time.perf_counter()-start,'peak_RSS_KiB_Linux':resource.getrusage(resource.RUSAGE_SELF).ru_maxrss,'physical_CM':'not measured'},indent=2))
if __name__=='__main__': main()
