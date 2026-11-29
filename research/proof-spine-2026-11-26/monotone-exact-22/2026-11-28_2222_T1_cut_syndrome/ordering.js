// Run: node run.js compile.js registry.json benchmarks.json
const fs=require('fs');
function sha(s){
 const K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
 const h=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19], R=(x,n)=>(x>>>n)|(x<<(32-n));
 const n=s.length, a=new Uint8Array(Math.ceil((n+9)/64)*64);for(let i=0;i<n;i++){if(s.charCodeAt(i)>127)throw Error("nonascii");a[i]=s.charCodeAt(i)}a[n]=128;const dv=new DataView(a.buffer);dv.setUint32(a.length-4,(n*8)>>>0);dv.setUint32(a.length-8,Math.floor(n*8/4294967296));const w=new Uint32Array(64);
 for(let o=0;o<a.length;o+=64){for(let i=0;i<16;i++)w[i]=dv.getUint32(o+4*i);for(let i=16;i<64;i++){let x=w[i-15],y=w[i-2];w[i]=(w[i-16]+(R(x,7)^R(x,18)^(x>>>3))+w[i-7]+(R(y,17)^R(y,19)^(y>>>10)))>>>0}let [A,B,C,D,E,F,G,H]=h;for(let i=0;i<64;i++){let t=(H+(R(E,6)^R(E,11)^R(E,25))+((E&F)^(~E&G))+K[i]+w[i])>>>0,u=((R(A,2)^R(A,13)^R(A,22))+((A&B)^(A&C)^(B&C)))>>>0;H=G;G=F;F=E;E=(D+t)>>>0;D=C;C=B;B=A;A=(t+u)>>>0}const v=[A,B,C,D,E,F,G,H];for(let i=0;i<8;i++)h[i]=(h[i]+v[i])>>>0}
 return h.map(x=>x.toString(16).padStart(8,"0")).join("")
}
function pilot(compile,sha,registry,corpus,mode){
 const mod=(a)=>a&1, low=x=>x&-x;
 function basis(vs){let b=new Map();for(let x of vs){while(x){let k=low(x);if(b.has(k))x^=b.get(k);else{b.set(k,x);break}}}return b}
 function rank(v){return basis(v).size}
 function reduce(x,b){for(const [k,v] of [...b].sort((a,b)=>a[0]<b[0]?-1:1)){if(x&k)x^=v}return x}
 function chart(net){
  let m=net.types.length*4,p=Int32Array.from({length:m},(_,i)=>i),s=new Uint8Array(m),size=new Int32Array(m).fill(1),visits=0;
  function f(i){if(p[i]===i)return [i,0];let [r,t]=f(p[i]);s[i]^=t;p[i]=r;return [r,s[i]]}
  function join(i,j,k){visits++;let [a,x]=f(i),[b,y]=f(j);if(a===b){if((x^y)!==k)throw Error("parity contradiction");return}if(size[a]<size[b]){[a,b]=[b,a];[x,y]=[y,x]}p[b]=a;s[b]=x^y^k;size[a]+=size[b]}
  for(let v=0;v<net.types.length;v++)if(net.types[v]==="E")for(let j=1;j<4;j++)join(4*v,4*v+j,0);
  for(const [a,b,k] of net.edges)join(a,b,k);
  const ids=new Map(),rows=[],keyToRow=new Map();let B=0;
  for(let v=0;v<net.types.length;v++)if(net.types[v]==="B"){B++;let terms=[];for(let j=0;j<4;j++){let [r,t]=f(4*v+j);if(!ids.has(r))ids.set(r,ids.size);terms.push([ids.get(r),t])}let vs=[...new Set(terms.map(t=>t[0]))].sort((a,b)=>a-b), words=[];for(let x=0;x<2**vs.length;x++){if(terms.reduce((z,[i,t])=>z+(((x>>vs.indexOf(i))&1)^t),0)===2)words.push(x)}let key=vs+":"+words;if(keyToRow.has(key))rows[keyToRow.get(key)].owners.push(v);else{keyToRow.set(key,rows.length);rows.push({vs,words,owners:[v],terms})}}
  return {n:ids.size,rows,B,visits,ports:m}
 }
 function peel(chart){
  let rows=chart.rows.map(r=>({...r,vs:r.vs.slice(),words:r.words.slice()})),n=chart.n,passes=0,deleted=0,scans=0,trace=[];
  while(true){passes++;const freq=new Int32Array(n);for(const r of rows)for(const v of r.vs)freq[v]++;let next=[],changed=false;for(const r of rows){scans++;if(!r.words.length)return {rows,contradiction:true,passes,deleted,scans,trace};let keep=r.vs.filter(v=>freq[v]>1);let words=[...new Set(r.words.map(x=>keep.reduce((a,v,j)=>a|(((x>>r.vs.indexOf(v))&1)<<j),0)))].sort((a,b)=>a-b);if(keep.length!==r.vs.length){changed=true;trace.push({owners:r.owners,from:r.vs,to:keep,words});deleted+=r.vs.length-keep.length}if(words.length===2**keep.length){changed=true;continue}next.push({...r,vs:keep,words})}
   let seen=new Set();rows=next.filter(r=>{let k=r.vs+":"+r.words;if(seen.has(k)){changed=true;return false}seen.add(k);return true});if(!changed)return {rows,passes,deleted,scans,trace}
  }
 }
 function obsChart(ch){
  let rows=ch.rows,n=ch.n,b=new Map(),ops=0;
  // Each raw B4 row imposes parity of four ports = 0.
  for(const r of rows){let x=0n,c=0;for(const [v,t] of r.terms){x^=1n<<BigInt(v);c^=t}while(x){let k=low(x);if(b.has(k)){let q=b.get(k);x^=q[0];c^=q[1];ops++}else{b.set(k,[x,c]);break}}if(!x&&c)return {contradiction:true,ops}}
  let sorted=[...b].sort((a,b)=>a[0]<b[0]?-1:1),forms=[],map=new Map(),edges=[],units=[],forcedContradiction=false;
  function observation(t,u){let x=(1n<<BigInt(t[0]))^(1n<<BigInt(u[0])),c=t[1]^u[1];for(const [k,[v,z]] of sorted){ops++;if(x&k){x^=v;c^=z}}if(!x)return c? -2:-1;let key=x.toString(16)+":"+c;if(!map.has(key)){map.set(key,forms.length);forms.push([x,c])}return map.get(key)}
  for(const r of rows){let [a,b,c]=r.terms,i=observation(a,b),j=observation(a,c);if(i===-2||j===-2)continue;if(i===-1&&j===-1){forcedContradiction=true;break}if(i===-1||j===-1||i===j)units.push(Math.max(i,j));else edges.push([i,j])}
  // Linear dependencies among observations give syndrome H z=t for z=1-y.
  let piv=new Map(),dep=[],target=0n;
  for(let j=0;j<forms.length;j++){let [x,c]=forms[j];let mask=1n<<BigInt(j),t=1^c;while(x){let k=low(x);if(piv.has(k)){let q=piv.get(k);x^=q[0];mask^=q[1];t^=q[2];ops++}else{piv.set(k,[x,mask,t]);break}}if(!x){if(t)target|=1n<<BigInt(dep.length);dep.push(mask)}}
  let cols=Array(forms.length).fill(0n);for(let i=0;i<dep.length;i++)for(let j=0;j<forms.length;j++){ops++;if(dep[i]&(1n<<BigInt(j)))cols[j]|=1n<<BigInt(i)}
  return {n:forms.length,cols,target,edges,units,parityRank:b.size,depRank:dep.length,obsRank:piv.size,ops,forcedContradiction}
 }
 function makeTree(n,edges,units,cols){
  // Unit y=1 and zero syndrome columns can always take z=0.
  let ban=new Set(units),active=Array.from({length:n},(_,i)=>i).filter(i=>!ban.has(i)&&cols[i]!==0n),adj=Array.from({length:n},()=>new Set()),ops=0;
  for(const [i,j] of edges){adj[i].add(j);adj[j].add(i)}
  function comps(v,complement){let unseen=new Set(v),out=[];while(unseen.size){let x=unseen.values().next().value;unseen.delete(x);let q=[x];for(let p=0;p<q.length;p++)for(const y of [...unseen]){ops++;if(adj[q[p]].has(y)!==complement){unseen.delete(y);q.push(y)}}out.push(q)}return out}
  let prime=0,primeMax=0;
  let proposalOps=0;
 function order(cs){
   if(mode==="base"||cs.length<3)return cs;
   let masks=cs.map(v=>v.reduce((a,i)=>a|cols[i],0n));
   if(mode==="pivot"){return cs.map((v,i)=>({v,i,p:low(masks[i])})).sort((a,b)=>a.p<b.p?-1:a.p>b.p?1:a.i-b.i).map(x=>x.v)}
   let adj=cs.map(()=>[]),D=0;for(let i=0;i<cs.length;i++)for(let j=i+1;j<cs.length;j++){proposalOps++;if(masks[i]&masks[j]){adj[i].push(j);adj[j].push(i)}}D=Math.max(1,...adj.map(x=>x.length));let z=cs.map((_,i)=>BigInt(2*i-cs.length+1));for(let step=0;step<5;step++)z=z.map((x,i)=>{proposalOps+=adj[i].length+1;return BigInt(2*D-adj[i].length)*x+adj[i].reduce((a,j)=>a+z[j],0n)});
   return cs.map((v,i)=>({v,i,z:z[i]})).sort((a,b)=>a.z<b.z?-1:a.z>b.z?1:a.i-b.i).map(x=>x.v)
 }
 function combine(nodes,kind){if(nodes.length===1)return nodes[0];let h=nodes.length>>1,l=combine(nodes.slice(0,h),kind),r=combine(nodes.slice(h),kind);return {kind,l,r,v:[...l.v,...r.v]}}
  function rec(v){if(v.length<=1)return {kind:"leaf",v};let cs=comps(v,false);if(cs.length>1)return combine(order(cs).map(rec),"union");cs=comps(v,true);if(cs.length>1)return combine(cs.map(rec),"join");prime++;primeMax=Math.max(primeMax,v.length);return {kind:"prime",v}}
  let tree=rec(active);return {tree,active,prime,primeMax,ops,adj,proposalOps}
 }
 function terminal(o,cap=12){
  if(o.forcedContradiction||o.contradiction)return {status:"NO-local"};
  let {tree,active,prime,primeMax,ops,proposalOps}=makeTree(o.n,o.edges,o.units,o.cols),rankAll=rank(active.map(i=>o.cols[i])),allBasis=basis(active.map(i=>o.cols[i]));if(reduce(o.target,allBasis)!==0n)return {status:"NO-span",active:active.length,rankAll,prime,primeMax,ops};
  let width=0,nodes=0,maxStates=0,attempts=0,leafCuts=0,cutOps=0;
  function annotate(t){let set=new Set(t.v),outside=active.filter(i=>!set.has(i)),inside=t.v.map(i=>o.cols[i]),other=outside.map(i=>o.cols[i]);t.out=basis(other);let r=rank(inside);t.w=r+t.out.size-rankAll;cutOps+=inside.length+other.length;width=Math.max(width,t.w);nodes++;if(t.kind==="leaf")leafCuts++;if(t.l){annotate(t.l);annotate(t.r)}}
  annotate(tree);
  if(prime||width>cap)return {status:"UNKNOWN",active:active.length,rankAll,prime,primeMax,width,nodes,ops,proposalOps,cutOps};
  function solve(t){let result=new Map();const add=(x,w)=>{attempts++;if(reduce(x^o.target,t.out))return;let k=x.toString(16)+":"+(w.length?1:0);if(!result.has(k))result.set(k,[x,w])};
   if(t.kind==="leaf"){add(0n,[]);if(t.v.length)add(o.cols[t.v[0]],t.v)}else{let l=solve(t.l),r=solve(t.r);for(const [x,a] of l.values())for(const [y,b] of r.values())if(t.kind==="union"||!a.length||!b.length)add(x^y,[...a,...b])}maxStates=Math.max(maxStates,result.size);return result}
  const root=solve(tree),hit=[...root.values()].find(([x])=>x===o.target);if(hit){let [x,w]=hit,S=new Set(w);if(w.reduce((a,i)=>a^o.cols[i],0n)!==o.target||o.edges.some(([a,b])=>S.has(a)&&S.has(b))||o.units.some(i=>S.has(i)))throw Error("witness");}
  return {status:hit?"SAT-syndrome":"NO-syndrome",active:active.length,rankAll,prime,primeMax,width,nodes,ops,proposalOps,cutOps,attempts,maxStates,witness:hit?.[1]}
 }
 function cnfProbe(instance,cap=300){let F=instance.dimacs.trim().split("\n").slice(1).map(s=>s.split(/\s+/).map(Number).slice(0,-1)),nodes=0,visits=0;function go(a){if(++nodes>cap)return "UNKNOWN";let changed=true;while(changed){changed=false;for(const row of F){let un=[],sat=false;for(const l of row){visits++;let v=a[Math.abs(l)];if(v===undefined)un.push(l);else if(v===(l>0?1:0)){sat=true;break}}if(sat)continue;if(!un.length)return "NO";if(un.length===1){a[Math.abs(un[0])]=un[0]>0?1:0;changed=true}}}let freq=new Int32Array(instance.nvars+1);for(const row of F){if(row.some(l=>a[Math.abs(l)]===(l>0?1:0)))continue;for(const l of row)if(a[Math.abs(l)]===undefined)freq[Math.abs(l)]++}let v=0;for(let j=1;j<freq.length;j++)if(freq[j]>freq[v])v=j;if(!v)return "SAT";let x=go({...a,[v]:0});if(x!=="NO")return x;return go({...a,[v]:1})}return {status:go({}),nodes,visits}}
 const output={roots:[],controls:[],randomControls:{count:0,sat:0,no:0,unknown:0,discrepancies:0},note:"partial interleaved pilot, not eight complete lanes; no physical memory or total bit clock measured"};
 for(const id of ["JOINT-24","RANDOM-3CNF-40"]){
  let inst=corpus.instances.find(x=>x.id===id),reg=registry.instances.find(x=>x.alias==="EB-"+id),g=compile(inst),bytes=JSON.stringify(g.network)+"\n",map=JSON.stringify(g.source_map)+"\n",hash=sha(bytes),mapHash=sha(map),cnfHash=sha(inst.dimacs);
  if(hash!==reg.sha256||bytes.length*8!==reg.N_bits||mapHash!==reg.source_map_sha256||cnfHash!==reg.source_cnf.sha256||inst.dimacs.length*8!==reg.source_cnf.N_bits)throw Error("authentication "+id);
  const ch=chart(g.network),p=peel(ch),o=obsChart(ch),t=terminal(o);output.roots.push({id,hash,N:bytes.length*8,mapHash,cnfHash,cnfN:inst.dimacs.length*8,B:ch.B,ports:ch.ports,carriers:ch.n,uniqueRows:ch.rows.length,closureRows:p.rows.length,privateProjections:p.deleted,closureScans:p.scans,unionAttempts:ch.visits,parityRank:o.parityRank,observations:o.n,dependencies:o.depRank,observationRank:o.obsRank,observationOperations:o.ops,edgeCount:o.edges?.length,units:o.units?.length,terminal:t,companion:cnfProbe(inst)})
 }
 // Exact comparison with exhaustive independent-set syndrome enumeration.
 let seed=981723;function rng(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n}
 for(let z=0;z<200;z++){let n=2+rng(9),cols=Array.from({length:n},()=>BigInt(rng(16))),edges=[];function make(v){if(v.length<2)return;let k=1+rng(v.length-1),a=v.slice(0,k),b=v.slice(k);if(rng(2))for(const i of a)for(const j of b)edges.push([i,j]);make(a);make(b)}make(Array.from({length:n},(_,i)=>i));let target=BigInt(rng(16)),units=[];if(z%5===0)units.push(0);let o={n,cols,edges,units,target},r=terminal(o),truth=false;for(let m=0;m<2**n;m++){if(edges.some(([a,b])=>(m>>a&1)&&(m>>b&1))||units.some(i=>m>>i&1))continue;let s=0n;for(let i=0;i<n;i++)if(m>>i&1)s^=cols[i];if(s===target){truth=true;break}}let q=output.randomControls;q.count++;if(r.status.startsWith("SAT"))q.sat++;else if(r.status.startsWith("NO"))q.no++;else q.unknown++;if(r.status!=="UNKNOWN"&&r.status.startsWith("SAT")!==truth)q.discrepancies++}
 for(const k of [4,8,16,32,64,128]){
  // Disjoint cliques, independent syndrome coordinate per clique. Full ambient rank k, cut rank 0 or 1.
  let n=3*k,cols=Array.from({length:n},(_,i)=>1n<<BigInt(Math.floor(i/3))),edges=[];for(let i=0;i<k;i++)for(let a=0;a<3;a++)for(let b=a+1;b<3;b++)edges.push([3*i+a,3*i+b]);let target=(1n<<BigInt(k))-1n;let sat=terminal({n,cols,edges,target,units:[]}),no=terminal({n,cols,edges,target,units:[0,1,2]});output.controls.push({k,n,sat:{...sat,witness:sat.witness?.length},no})
 }
 // Strict-native K5 SAT and UNSAT controls: pure E with one inconsistent signed edge.
 for(const flip of [false,true]){let types=Array(5).fill("E"),used=Array(5).fill(0),edges=[];for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)edges.push([4*i+used[i]++,4*j+used[j]++,Number(flip&&i===0&&j===1)]);let net={format:"STRICT-EB4-v1",types,edges},s=JSON.stringify(net)+"\n",hit=false;for(let x=0;x<32;x++)if(edges.every(([a,b,k])=>(((x>>Math.floor(a/4))^(x>>Math.floor(b/4)))&1)===k))hit=true;let admitted;try{chart(net);admitted=true}catch{admitted=false}if(hit!==admitted)throw Error("K5 control");output.controls.push({nativeK5:flip?"one flipped edge":"all zero signs",hash:sha(s),N:s.length*8,status:hit?"SAT":"NO",net})}
 
 // Independently enumerate all 10 physical edge bits for mixed K5 controls.
 let q={tested:0,actualSAT:0,actualNO:0,terminalSAT:0,terminalNO:0,unknown:0,discrepancies:0};
 for(let trial=0;trial<128;trial++){
 let types=Array.from({length:5},()=>rng(2)?"E":"B"),used=Array(5).fill(0),edges=[];
 for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)edges.push([4*i+used[i]++,4*j+used[j]++,rng(2)]);
 let net={format:"STRICT-EB4-v1",types,edges},truth=false;
 for(let x=0;x<1024;x++){let a=Array(20);for(let i=0;i<10;i++){let [u,v,s]=edges[i];a[u]=x>>i&1;a[v]=a[u]^s}if(types.every((t,i)=>{let v=a.slice(4*i,4*i+4);return t==="E"?v.every(y=>y===v[0]):v.reduce((s,y)=>s+y,0)===2})){truth=true;break}}
 let status;try{status=terminal(obsChart(chart(net))).status}catch(e){if(String(e).includes("parity contradiction"))status="NO-parity";else throw e}
 q.tested++;q[truth?"actualSAT":"actualNO"]++;if(status==="UNKNOWN")q.unknown++;else{let yes=status.startsWith("SAT");q[yes?"terminalSAT":"terminalNO"]++;if(yes!==truth)q.discrepancies++}
 }
 output.mixedK5=q;
 output.spanFeasibleNo=terminal({n:2,cols:[1n,2n],target:3n,edges:[[0,1]],units:[]});
 return output
}
const c=fs.readFileSync(process.argv[2],'utf8');const compile=new Function(c.slice(c.indexOf('function compile'),c.indexOf('function auditLocal'))+'\nreturn compile;')();const a=JSON.parse(fs.readFileSync(process.argv[3])),b=JSON.parse(fs.readFileSync(process.argv[4]));const full={};for(const mode of ['base','pivot','diffusion']){let r=pilot(compile,sha,a,b,mode);full[mode]={roots:r.roots,randomControls:r.randomControls,mixedK5:r.mixedK5,spanFeasibleNo:r.spanFeasibleNo}}console.log(JSON.stringify(full,null,2));
