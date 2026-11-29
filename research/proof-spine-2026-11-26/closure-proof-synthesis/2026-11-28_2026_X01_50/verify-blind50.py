"""Verify a prefix guard cover in linear number of exact semijoin calls, no SAT oracle."""
import json,sys,hashlib
from pathlib import Path
from cover50 import parse,tables,replay,native_lift

def verify(name):
 p=Path(__file__).parent;cert=json.loads((p/(name+'.cover50.json')).read_bytes());raw=(p/(name+'.cnf')).read_bytes()
 assert cert['model']=='DIMACS-CNF-v1' and cert['guard']=='EMPTY' and cert['residual']=='ROOT'
 assert (hashlib.sha256(raw).hexdigest(),8*len(raw))==(cert['source_hash'],cert['N_bits'])
 G=cert['guard_cover'];prefix=[];seen=set()
 for leaf in G[:-1]:
  assert leaf[:-1]==prefix and len(leaf)==len(prefix)+1
  v,b=leaf[-1];assert v not in seen and b in (0,1);seen.add(v);prefix=prefix+[[v,1-b]]
 assert G[-1]==prefix
 C=parse(raw);T,w,l=tables(C,cert['groups']);checks=[replay(T,g) for g in G];assert all(c['status']=='UNSAT' for c in checks)
 out={'verified':'UNSAT','source':cert['source_hash'],'N_bits':cert['N_bits'],'rows':sum(len(t[2]) for t in T),'build_words':w,'literal_checks':l,'guard_leaves':checks}
 if name=='random':out['native_lift']=native_lift(C)
 return out
if __name__=='__main__':print(json.dumps(verify(sys.argv[1]),indent=2))
