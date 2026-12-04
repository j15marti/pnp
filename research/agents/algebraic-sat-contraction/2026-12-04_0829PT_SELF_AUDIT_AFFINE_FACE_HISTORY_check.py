from itertools import product
import random

def bits(x,m): return tuple((x>>i)&1 for i in range(m))
def mask(x): return sum(v<<i for i,v in enumerate(x))
def inc_faces(m,step,wrap):
    # +1: suffix ones then zero; -1: suffix zeros then one
    tail=1 if step==1 else 0
    f=[{**{j:tail for j in range(i)},i:1-tail} for i in range(m)]
    if wrap: f.append({i:tail for i in range(m)})
    return f

def merge(a,b):
    if any(k in a and a[k]!=v for k,v in b.items()): return None
    return a|b

def faces(a,b):
    for f in inc_faces(a,1,False):
        for g in inc_faces(b,1,True):
            for h in inc_faces(b,-1,True):
                gh=merge(g,h)
                if gh is not None: yield f|{a+k:v for k,v in gh.items()}

def face_points(f,m,maxwt):
    free=[j for j in range(m) if j not in f]
    base=sum(v<<j for j,v in f.items())
    for z in range(1<<len(free)):
        if z.bit_count()<=maxwt: yield base|sum(((z>>i)&1)<<j for i,j in enumerate(free))

def poly_eval(coeff,x): return sum(1 for c in coeff if c&x==c)%2

def transition_error(coeff,rule,a,b,x):
    t=x&((1<<a)-1); j=x>>a; L=1<<b
    vals=[poly_eval(coeff,t|(((j+dj)%L)<<a)) for dj in [-1,0,1]]
    y=(rule>>mask(vals))&1
    return y^poly_eval(coeff,(t+1)|(j<<a))

rng=random.Random(20261204)
face_partition_checks=0; identity_checks=0; face_degree_checks=0; valid=0
for a,b in product(range(1,5),repeat=2):
    m=a+b; fs=list(faces(a,b)); counts={}
    for f in fs:
        for x in face_points(f,m,m): counts[x]=counts.get(x,0)+1
    for x in range(1<<m):
        assert counts.get(x,0)==int((x&((1<<a)-1))!=(1<<a)-1)
        face_partition_checks+=1
    for d in [0,1,2]:
        allowed=[x for x in range(1<<m) if x.bit_count()<=d]
        for trial in range(12):
            coeff=[x for x in allowed if rng.randrange(2)]
            rule=rng.randrange(256)
            if trial==0: coeff=[];rule=0
            if trial==1: coeff=[0];rule=255
            D=max(1,3)*d
            full=all(not transition_error(coeff,rule,a,b,x) for x in counts)
            sample=all(not transition_error(coeff,rule,a,b,x) for f in fs for x in face_points(f,m,D))
            assert full==sample
            identity_checks+=1;valid+=full
            # Independently compute every coefficient of the restricted defect by Mobius transform.
            for f in fs:
                pts=list(face_points(f,m,m)); vals=[transition_error(coeff,rule,a,b,x) for x in pts]; zdim=(len(pts)-1).bit_length()
                for i in range(zdim):
                    for z in range(len(vals)):
                        if (z>>i)&1: vals[z]^=vals[z^(1<<i)]
                assert all(not v for z,v in enumerate(vals) if z.bit_count()>D)
                face_degree_checks+=1
print(dict(face_partition_checks=face_partition_checks,identity_checks=identity_checks,valid_candidates=valid,face_degree_checks=face_degree_checks))

def response(t,b,taps,target):
    dp={0:1}
    for i in range(b):
        nxt={}; ds=taps if (t>>i)&1 else (0,)
        for c,v in dp.items():
            for e in ds:
                z=c+e-((target>>i)&1)
                if z%2==0: nxt[z//2]=nxt.get(z//2,0)^v
        dp=nxt
    return sum(dp.values())%2
linear_checks=0
for b in range(1,7):
    L=1<<b
    for tapmask in range(8):
        taps=tuple(j-1 for j in range(3) if (tapmask>>j)&1)
        # Evolution of impulse at zero: value at j = coefficient of X^-j.
        row=[1]+[0]*(L-1)
        for t in range(L):
            for j in range(L):
                assert row[j]==response(t,b,taps,(-j)%L)
                linear_checks+=1
            row=[sum(row[(j+e)%L] for e in taps)%2 for j in range(L)]
print(dict(linear_impulse_checks=linear_checks))

# Independent check that augmented-row elimination preserves all solutions,
# including inconsistent RHS rows.
def basis(rows):
    d={}
    for r in rows:
        while r:
            p=r.bit_length()-1
            if p in d:r^=d[p]
            else:d[p]=r;break
    return list(d.values())
def satrows(rows,x,k):
    a=x|(1<<k)
    return all(not ((r&a).bit_count()%2) for r in rows)
rank_checks=0
for k in range(1,9):
    for _ in range(100):
        rows=[rng.randrange(1<<(k+1)) for __ in range(rng.randrange(1,20))]
        r=basis(rows)
        for x in range(1<<k):
            assert satrows(rows,x,k)==satrows(r,x,k)
            rank_checks+=1
print(dict(augmented_rank_assignment_checks=rank_checks))
