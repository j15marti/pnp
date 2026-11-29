"""Independent root CNF checker. Python 3 standard library only.
Run: python check_unrestricted.py benchmarks.json
Uses the exact original DIMACS bytes and the verified parent block partition.
"""
import json,sys,hashlib,itertools
EXPECTED='cfaccaa692ef736e2b5eaadde2eda83ca7351e30cf066237fbe5c63eedb55e67'
PACK=[[11,32,43,68],[21,42,88,147],[16,25,29,36,60,175],[38,45,46,48,50,62],[3,40,47,53,69,114],[13,19,23,56,57,83],[10,86,100,137],[7,12,20,54,72,146],[30,66,105,164],[8,37,55,58,129,133],[9,75,77,181],[26,52,64,78,94,156],[67,87,93,182],[18,33,44,84,97,166],[4,6,79,82,131,138],[15,51,70,71,81,96,110,145],[24,63,65,89,98,101,111,121],[5,31,41,115,132,170],[61,73,85,90,102,120,123,169],[1,39,76,80,108,117,126,130,174,178],[107,109,112,116,118,127,136,144,148,163],[103,152,158,165],[27,49,139,142,153,154,157,160],[17,74,92,99,134,150,151,155,161,162,167,168,171,176]]
GUARDS=[[(32,0)],[(32,1),(6,0)],[(32,1),(6,1),(9,0)],[(32,1),(6,1),(9,1)]]

def main():
    d=next(x['dimacs'] for x in json.load(open(sys.argv[1]))['instances'] if x['id']=='RANDOM-3CNF-40')
    assert hashlib.sha256(d.encode('ascii')).hexdigest()==EXPECTED and len(d)*8==17480
    lines=d.splitlines();assert lines[0]=='p cnf 40 184';C=[list(map(int,s.split()))[:-1] for s in lines[1:]];assert len(C)==184
    owned=set()
    for group in PACK:
        a=b=0
        for i in group:
            assert i not in owned;owned.add(i);b^=1
            for l in C[i-1]:a^=1<<(abs(l)-1);b^=int(l<0)
        assert a==0 and b==1
    blocks=PACK+[[i] for i in range(1,185) if i not in owned];assert sorted(sum(blocks,[]))==list(range(1,185))
    candidates=visits=0;tables=[]
    for ids in blocks:
        vs=sorted({abs(l)-1 for i in ids for l in C[i-1]});mask=sum(1<<v for v in vs);rows=[]
        for bits in itertools.product((0,1),repeat=len(vs)):
            candidates+=1;x=sum(b<<v for b,v in zip(bits,vs));ok=True
            for i in ids:
                sat=False
                for l in C[i-1]:
                    visits+=1
                    if ((x>>(abs(l)-1))&1)==int(l>0):sat=True;break
                if not sat:ok=False;break
            if ok:rows.append(x)
        tables.append((mask,rows))
    assert all(sum(all(bits[[32,6,9].index(v)]==b for v,b in g) for g in GUARDS)==1 for bits in itertools.product((0,1),repeat=3))
    result=[]
    for guard in GUARDS:
        R=[[x for x in rows if all(not(m>>(v-1)&1) or (x>>(v-1)&1)==b for v,b in guard)] for m,rows in tables]
        initial=sum(map(len,R));count=rounds=0;empty=None;cap=40_000_000
        while empty is None:
            rounds+=1;before=sum(map(len,R))
            for i in range(len(R)-1,-1,-1):
                if not R[i]:empty=i;break
                for j in range(len(R)-1,-1,-1):
                    if i==j:continue
                    mask=tables[i][0]&tables[j][0]
                    if not R[j]:empty=j;break
                    if not mask:continue
                    count+=len(R[i])+len(R[j]);assert count<=cap
                    support={x&mask for x in R[j]};R[i]=[x for x in R[i] if x&mask in support]
                    if not R[i]:empty=i;break
                if empty is not None:break
            if empty is None and before==sum(map(len,R)):break
        assert empty is not None
        result.append(dict(guard=guard,initial_rows=initial,remaining_rows=sum(map(len,R)),visits=count,rounds=rounds,empty_original_clause_ids=blocks[empty]))
    print(json.dumps(dict(instance_id='DIMACS-CNF-v1:sha256:'+EXPECTED,original_N_bits=17480,guard_id='EMPTY',residual_id='ROOT',blocks=len(blocks),candidates=candidates,literal_visits=visits,rows=sum(len(x) for m,x in tables),coverage=result,decision='UNSAT'),sort_keys=True,separators=(',',':')))
if __name__=='__main__':main()
