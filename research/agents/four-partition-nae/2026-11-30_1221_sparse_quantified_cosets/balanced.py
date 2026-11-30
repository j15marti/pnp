import hashlib, json
from collections import Counter
F=[[5,-4,6],[6,-4,-3],[-5,4,1],[2,4,1],[-2,-1,-3],[-6,-2,-1],[-5,3,2],[3,5,-6]]
assert all(len(set(map(abs,c)))==3 for c in F)
assert len({tuple(sorted(c)) for c in F})==8
assert Counter(l for c in F for l in c)==Counter({s*i:2 for i in range(1,7) for s in [-1,1]})
def sat(x):
    return all(any(bool(x>>(abs(l)-1)&1)==(l>0) for l in c) for c in F)
S={x for x in range(64) if sat(x)}
assert len(S)==19 and all(any(x&1==v for x in S) for v in [0,1])
assert all(any(x^v not in S for x in S) for v in range(1,64))
assert not any((x>>4&1)==0 and (x>>3&1)==1 and (x>>5&1)==0 for x in S)
def qdimacs(b,positive):
    clauses=[[((abs(l)+6*i) if l>0 else -(abs(l)+6*i)) for l in c] for i in range(b) for c in F]
    u={6*i+1 for i in range(b)}
    if not positive: u.update([4,5,6])
    e=set(range(1,6*b+1))-u
    lines=[f'p cnf {6*b} {8*b}','a '+' '.join(map(str,sorted(u)))+' 0','e '+' '.join(map(str,sorted(e)))+' 0']
    lines+=[' '.join(map(str,c))+' 0' for c in clauses]
    return ('\n'.join(lines)+'\n').encode()
rows=[]
for b in [1,2,4,8,16,64,256,1024]:
    a=qdimacs(b,True); z=qdimacs(b,False)
    rows.append(dict(b=b,n=6*b,m=8*b,log2_min_cosets=b*__import__('math').log2(19),yes_N=8*len(a),no_N=8*len(z),yes_sha256=hashlib.sha256(a).hexdigest(),no_sha256=hashlib.sha256(z).hexdigest()))
print(json.dumps(dict(local_models=sorted(S),witness_x1_zero=2,witness_x1_one=1,checked_nonzero_periods=63,rows=rows),indent=2))
