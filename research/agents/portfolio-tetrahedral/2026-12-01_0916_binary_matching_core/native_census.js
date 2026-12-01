// Reproduce the native graph-only guard census from repository root.
// Pass optional path to a directory containing the pinned research/coordination tree.
// Node.js; no third-party packages. This is acquisition only, not SAT evaluation.
const fs=require('node:fs'), path=require('node:path'), crypto=require('node:crypto');
const base=path.join(process.argv[2]||'.','research/coordination');
const corpus=JSON.parse(fs.readFileSync(path.join(base,'shared-unsat-2026-11-27/benchmarks.json'),'utf8'));
const registry=JSON.parse(fs.readFileSync(path.join(base,'shared-eb-2026-11-27/instance-registry-v1.json'),'utf8'));
const src=fs.readFileSync(path.join(base,'shared-eb-2026-11-27/compile.js'),'utf8');
const compile=new Function(src.slice(src.indexOf('function compile'),src.indexOf('function auditLocal'))+';return compile;')();
const sha=s=>crypto.createHash('sha256').update(s,'ascii').digest('hex');
function acquire(G){const {types,edges}=G,n=types.length,adj=Array.from({length:n},()=>[]);for(let [a,b,s] of edges){let u=a>>2,v=b>>2;adj[u].push([v,s]);adj[v].push([u,s])}let parent=Array.from({length:n},(_,i)=>i);function root(v){while(parent[v]!==v){parent[v]=parent[parent[v]];v=parent[v]}return v}function join(a,b){parent[root(a)]=root(b)}let seen=new Int8Array(n).fill(-1),P=[];for(let [a,b,s] of edges)if(types[a>>2]==="B"&&types[b>>2]==="B")join(a>>2,b>>2);for(let r=0;r<n;r++)if(types[r]==="E"&&seen[r]<0){let q=[r],c=new Map();seen[r]=0;for(let u of q)for(let [v,s] of adj[u]){let b=seen[u]^s;if(types[v]==="E"){if(seen[v]<0){seen[v]=b;q.push(v)}else if(seen[v]!==b)throw Error("E contradiction")}else{c.set(v,(c.get(v)||0)+(b?-1:1))}}let a=[];for(let [v,x] of c)for(let i=0;i<Math.abs(x);i++)a.push(v);if(a.length===2)join(...a);else if(a.length)P.push(a)}
let R=[...new Set(types.flatMap((t,i)=>t==="B"?[root(i)]:[]))],rid=new Map(R.map((v,i)=>[v,i])),F=Array.from({length:R.length+P.length},()=>new Set()),guard=new Set();for(let j=0;j<P.length;j++){let count=new Map();for(let v of P[j]){let r=rid.get(root(v));count.set(r,(count.get(r)||0)+1)}for(let [r,c] of count){F[r].add(R.length+j);F[R.length+j].add(r);if(c>2)guard.add(R.length+j)}}function core(){let alive=F.map((_,i)=>!guard.has(i)),d=F.map((s,i)=>alive[i]?[...s].filter(j=>alive[j]).length:0),q=[];for(let i=0;i<F.length;i++)if(alive[i]&&d[i]<2)q.push(i);for(let i of q)if(alive[i]){alive[i]=false;for(let j of F[i])if(alive[j]&&--d[j]===1)q.push(j)}return {alive,d}}
let rounds=0,initial=core(),initialHigh=initial.d.slice(0,R.length).filter((d,i)=>initial.alive[i]&&d>2).length;while(true){let {alive,d}=core(),scores=new Map();for(let r=0;r<R.length;r++)if(alive[r]&&d[r]>2)for(let j of F[r])if(alive[j])scores.set(j,(scores.get(j)||0)+1);if(!scores.size)break;let j=[...scores].sort((a,b)=>b[1]-a[1]||a[0]-b[0])[0][0];guard.add(j);rounds++}return {regions:R.length,phases:P.length,initialHigh,guards:guard.size,rounds}}
for(const id of ['JOINT-24','RANDOM-3CNF-40']){
 const x=corpus.instances.find(x=>x.id===id),G=compile(x).network,bytes=JSON.stringify(G)+'\n',r=registry.instances.find(r=>r.source_cnf.alias===id);
 if(sha(bytes)!==r.sha256||8*bytes.length!==r.N_bits||sha(x.dimacs)!==r.source_cnf.sha256)throw Error('hash mismatch');
 const y=acquire(G);if(y.guards!==(id==='JOINT-24'?22:25))throw Error('unexpected guard census');
 console.log(JSON.stringify({id,N:r.N_bits,sha:r.sha256,...y}));
}
