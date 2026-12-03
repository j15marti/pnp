"""Independent mixed-integer energy verification for the cactus benchmark."""
import json, time, tracemalloc
import numpy as np
from scipy.optimize import milp, Bounds, LinearConstraint
from scipy.sparse import lil_matrix
from polycrystal_cactus import cactus, energy

def optimize(F,w,pins):
    vs=sorted({abs(x) for c in F for x in c}-pins.keys()); idx={x:i for i,x in enumerate(vs)};n=len(vs);m=len(F)
    M=lil_matrix((2*m,n+m));lo=np.full(2*m,-np.inf);hi=np.full(2*m,np.inf)
    for i,c in enumerate(F):
        const=0
        for x in c:
            if abs(x) in pins:const+=pins[abs(x)]^(x<0)
            else:
                s=1 if x>0 else -1;const+=int(x<0);M[2*i,idx[abs(x)]]+=s;M[2*i+1,idx[abs(x)]]+=s
        M[2*i,n+i]=1;lo[2*i]=1-const
        M[2*i+1,n+i]=-1;hi[2*i+1]=2-const
    start=time.perf_counter();tracemalloc.start()
    r=milp(np.array([0]*n+w,dtype=float),integrality=np.ones(n+m),bounds=Bounds(0,1),constraints=LinearConstraint(M.tocsr(),lo,hi),options={'time_limit':20,'mip_rel_gap':0})
    _,peak=tracemalloc.get_traced_memory();tracemalloc.stop();dt=time.perf_counter()-start
    if r.x is None:return dict(status=r.status,seconds=dt,python_peak=peak)
    a=pins|{x:int(round(r.x[j])) for x,j in idx.items()};val=energy(F,w,a)
    assert abs(r.fun-val)<1e-5
    return dict(status=r.status,seconds=dt,python_peak=peak,energy=val,dual_bound=r.mip_dual_bound,gap=r.mip_gap)

if __name__=='__main__':
    for line in open('polycrystal_cactus_results.jsonl'):
        a=json.loads(line)
        if a.get('kind') not in ('ring','mixed'):continue
        F,w,pins=cactus(a['size'],a['seed'],a['kind']);r=optimize(F,w,pins)
        if r['status']==0:assert r['energy']==a['opt'] and abs(r['dual_bound']-a['opt'])<1e-5
        print(json.dumps(dict(kind=a['kind'],size=a['size'],seed=a['seed'],**r)),flush=True)
