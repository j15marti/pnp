from itertools import product
from random import Random

# Gates (u,v,t): truth-table t uses bit (2*u+v).
def f(t,a,b): return (t >> (2*a+b)) & 1

def evaluate(inputs,gates):
    v=list(inputs)
    for a,b,t in gates: v.append(f(t,v[a],v[b]))
    return v[-1]

def analyze(inputs,gates,target):
    n=len(inputs)
    rails=[{0,1} if x is None else {x} for x in inputs]
    for a,b,t in gates:
        rails.append({f(t,u,v) for u in rails[a] for v in rails[b]})
    demand=[set() for _ in rails]
    demand[-1].add(1 if target else -1)
    for i in range(len(gates)-1,-1,-1):
        a,b,t=gates[i]
        for w,other,port in ((a,b,0),(b,a,1)):
            if len(rails[w])==1: continue
            signs=set()
            for v in rails[other]:
                d=(f(t,1,v)-f(t,0,v)) if port==0 else (f(t,v,1)-f(t,v,0))
                if d: signs.add(d)
            demand[w].update(s*d for s in demand[n+i] for d in signs)
    conflicts=[i for i,x in enumerate(inputs) if x is None and len(demand[i])==2]
    if target not in rails[-1]: return False,conflicts,None
    if rails[-1]=={target}: return True,conflicts,None
    if conflicts: return None,conflicts,None
    ext=[(int(1 in demand[i]) if x is None else x) for i,x in enumerate(inputs)]
    return evaluate(ext,gates)==target,conflicts,ext

def solve(inputs,gates,target):
    ans,conflicts,_=analyze(inputs,gates,target)
    if ans is not None: return ans,1,0
    i=conflicts[0]; out=[]
    for v in (0,1):
        u=list(inputs); u[i]=v
        out.append(solve(u,gates,target))
    return any(z[0] for z in out),1+sum(z[1] for z in out),1+max(z[2] for z in out)

def brute(inputs,gates):
    idx=[i for i,x in enumerate(inputs) if x is None]; vals=set()
    for z in product((0,1),repeat=len(idx)):
        u=list(inputs)
        for i,b in zip(idx,z): u[i]=b
        vals.add(evaluate(u,gates))
    return vals

def main():
    rng=Random(20261202); states=leaves=nodes=0
    for trial in range(1500):
        n=rng.randint(1,7); gates=[]
        for j in range(rng.randint(1,12)):
            gates.append((rng.randrange(n+j),rng.randrange(n+j),rng.randrange(16)))
        for _ in range(8):
            inp=[rng.choice([None,None,0,1]) for i in range(n)]; exact=brute(inp,gates)
            for b in (0,1):
                a,c,ext=analyze(inp,gates,b)
                if a is not None:
                    assert a==(b in exact); leaves+=1
                res,count,depth=solve(inp,gates,b)
                assert res==(b in exact) and depth<=inp.count(None)
                nodes+=count;states+=1
    # High reconvergence but x-dependent coherent signs: z_i=y_i XOR x_i,
    # root AND_i [(z_i OR a_i) AND (z_i OR b_i)].
    controls=0
    for m in range(1,6):
        gates=[]; n=4*m
        def add(a,b,t): gates.append((a,b,t)); return n+len(gates)-1
        terms=[]
        for i in range(m):
            z=add(i,m+i,6); terms.append(add(add(z,2*m+i,14),add(z,3*m+i,14),8))
        root=terms[0]
        for term in terms[1:]: root=add(root,term,8)
        for _ in range(40):
            inp=[None]*m+[rng.randrange(2) for i in range(3*m)]
            for b in (0,1):
                res,count,depth=solve(inp,gates,b); assert depth==0 and res==(b in brute(inp,gates)); controls+=1
    # Constant-zero syntactic XOR of duplicated signals; exact tree explores all assignments.
    hard=[]
    for m in range(1,11):
        gates=[]
        def add(a,b,t): gates.append((a,b,t)); return m+len(gates)-1
        terms=[add(i,i,6) for i in range(m)]; root=terms[0]
        for t in terms[1:]: root=add(root,t,6)
        res,count,depth=solve([None]*m,gates,1)
        assert not res and count==2**(m+1)-1 and depth==m
        hard.append((m,count))
    print(dict(random_dags=1500,polarity_checks=states,immediate_decisions=leaves,visited_nodes=nodes,coherent_controls=controls,hard_tree_controls=hard,discrepancies=0))
if __name__=='__main__': main()
