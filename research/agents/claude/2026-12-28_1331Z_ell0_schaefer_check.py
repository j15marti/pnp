import itertools
R={t for t in itertools.product([0,1],repeat=3) if t[0]==1 or (t[1]^t[2])==1}
def closed(op,ar):
    return all(tuple(op(*[a[i] for a in ts]) for i in range(3)) in R for ts in itertools.product(R,repeat=ar))
print("R =",sorted(R))
print("AND(Horn)",closed(lambda a,b:a&b,2))
print("OR(dualHorn)",closed(lambda a,b:a|b,2))
print("MAJ(bijunctive)",closed(lambda a,b,c:(a&b)|(b&c)|(a&c),3))
print("MINORITY(affine)",closed(lambda a,b,c:a^b^c,3))
# pp-define 3-clause a|b|c with R + constants: exists w: R(a,b,w)? test small gadget search
cl={t for t in itertools.product([0,1],repeat=3) if any(t)}
# gadget: R(a, w, 1) means a or not w ; R(b?) brute force over 2 aux vars, up to 3 R-atoms over vars {a,b,c,w1,w2,0,1}
V=['a','b','c','w1','w2','0','1']
atoms=list(itertools.product(V,repeat=3))
def val(env,v): return int(v) if v in '01' else env[v]
found=None
for k in (2,3):
  for G in itertools.combinations(atoms,k):
    ok=True
    for t in itertools.product([0,1],repeat=3):
      env0=dict(a=t[0],b=t[1],c=t[2])
      sat=any(all((val({**env0,'w1':w1,'w2':w2},x),val({**env0,'w1':w1,'w2':w2},y),val({**env0,'w1':w1,'w2':w2},z)) in R for x,y,z in G) for w1 in (0,1) for w2 in (0,1))
      if sat!=(t in cl): ok=False;break
    if ok: found=G;break
  if found: break
print("3-clause gadget:",found)
