from polycrystal_hub_forest import *
for kind,h,extra in [('mixed',16,10),('mixed',32,0),('mixed',32,10),('3sat',12,0),('3sat',18,0),('3sat',24,0),('3sat',36,0)]:
    seed=20261203+h*100+extra
    if kind=='3sat':
        rng=random.Random(seed);src=[tuple(x*rng.choice((-1,1)) for x in rng.sample(range(1,h+1),3)) for _ in range(round(4.26*h))];g=h+len(src)+1;F=[d for i,(a,b,c) in enumerate(src) for d in ((a,b,h+i+1),(-(h+i+1),c,g))];w=[1]*len(F);pins={g:0};enc=json.dumps(src,separators=(',',':')).encode()
    else:
        F,w,pins=ring(h,seed,extra,kind);enc=json.dumps([F,w,pins],sort_keys=True,separators=(',',':')).encode()
    (v,a,m),dt,peak=measure(lambda:solve(F,w,pins,cap=4));(b,calls),st,sm=measure(lambda:dpll(F,pins));sat=b is not None
    if sat:assert energy(F,w,{abs(x):b.get(abs(x),0) for c in F for x in c})==0
    if v is not None:assert (v==0)==sat
    if kind=='3sat':
        # Independent brute or separate original CNF DPLL, no NAE adapter.
        def original(cs):
            while cs:
                if any(not c for c in cs):return False
                l=next((c[0] for c in cs if len(c)==1),None)
                if l is None:break
                cs=[tuple(x for x in c if x!=-l) for c in cs if l not in c]
            if not cs:return True
            x=abs(cs[0][0]);return any(original([tuple(y for y in c if y!=-l) for c in cs if l not in c]) for l in (x,-x))
        assert original(src)==sat
    (width,added,rank),ft,fm=measure(lambda:fill(F,pins));print(json.dumps(dict(kind=kind,seed=seed,h=h,extra=extra,cap=4,Nbits=8*len(enc),sha256=hashlib.sha256(enc).hexdigest(),opt=v,sat=sat,seconds=dt,peak=peak,dpll_s=st,dpll_peak=sm,dpll_calls=calls,fill_s=ft,fill_peak=fm,width=width,fill=added,cycle_rank=rank,**m)),flush=True)
