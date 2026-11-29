// Run: node coset-frontier.js frontier-forget.js compile.js registry.json benchmarks.json
const fs=require('fs');
const src=fs.readFileSync(process.argv[2],'utf8'),cs=fs.readFileSync(process.argv[3],'utf8');
const H=new Function(src.slice(0,src.indexOf('if(typeof module'))+'\nreturn {sha256,normalized,buckets,affineCover,basisAdd,projected,subset,parity,project}')();
const compile=new Function(cs.slice(cs.indexOf('function compile'),cs.indexOf('function auditLocal'))+'\nreturn compile')();
function experiment(H,compile,reg,corpus){
 const {sha256,normalized,buckets,affineCover,basisAdd,projected,subset,parity,project}=H;
 function independent(net){
  const P=4*net.types.length,adj=Array.from({length:P},()=>[]);let edges=0,visits=0;
  function link(a,b,s){adj[a].push([b,s]);adj[b].push([a,s]);edges++}
  for(const [a,b,s] of net.edges)link(a,b,s);
  net.types.forEach((t,i)=>{if(t==="E")for(let j=1;j<4;j++)link(4*i,4*i+j,0)});
  let m=Array(P),n=0;
  for(let i=0;i<P;i++)if(!m[i]){let q=[i];m[i]=[n,0];for(let k=0;k<q.length;k++){let a=q[k];for(let [v,s] of adj[a]){visits++;let t=m[a][1]^s;if(!m[v]){m[v]=[n,t];q.push(v)}else if(m[v][0]!==n||m[v][1]!==t)throw Error("signed graph")}}n++}
  let factors=new Map(),checks=0;
  net.types.forEach((t,i)=>{if(t!=="B")return;let ports=m.slice(4*i,4*i+4),v=[...new Set(ports.map(x=>x[0]))].sort((a,b)=>a-b),rows=[];for(let w=0;w<2**v.length;w++){checks++;if(ports.filter(([r,s])=>((w>>v.indexOf(r)&1)^s)===1).length===2)rows.push(w)}let k=v.join(",")+":"+rows.join(",");if(!factors.has(k))factors.set(k,{v,rows,owners:[]});factors.get(k).owners.push(i)});
  return {m,n,factors:[...factors.values()],visits,checks,edges}
 }
 function order(f,n){
  let C=f.map(t=>({...t,...affineCover(t,n)})),remain=new Map(),past=new Set(),out=[],selection=0;
  for(let t of C)for(let v of t.v)remain.set(v,(remain.get(v)||0)+1);
  while(C.length){let best=0,score=Infinity;for(let i=0;i<C.length;i++){selection++;let t=C[i],u=new Set([...past,...t.v]),w=0;for(let x of u)if((remain.get(x)||0)-(t.v.includes(x)?1:0)>0)w++;let q=100000*w+100*t.pieces.length-t.v.filter(v=>past.has(v)).length;if(q<score){score=q;best=i}}let t=C.splice(best,1)[0];for(let v of t.v){remain.set(v,remain.get(v)-1);past.add(v)}let forget=[...past].filter(v=>remain.get(v)===0);for(let v of forget)past.delete(v);out.push({...t,forget,boundary:[...past]})}
  return {out,selection,coverTests:out.reduce((s,t)=>s+t.tests,0)}
 }
 function affine(O,n,merge){
  const mask=(1n<<BigInt(n))-1n, bit=1n<<BigInt(n);let live=[[]],peak=1,rawPeak=1,trans=0,adds=0,proj=0,dom=0,joins=0,groupScans=0,steps=[],layers=[],storedRows=0,peakStoredRows=0;
  function done(status,why,witness){return {status,why,peak,rawPeak,trans,adds,proj,dom,joins,groupScans,peakStoredRows,steps,...(witness===undefined?{}:{witness:witness.toString()})}}
  for(let t of O){let next=new Map(),raw=[];
   for(let B of live)for(let p of t.pieces){if(++trans>150000)return done("UNKNOWN","transition cap");let A=B;for(let e of p.eq){adds++;A=basisAdd(A,e,n);if(A===null)break}if(A===null)continue;let Q=projected(A,t.forget,n);proj++;let k=Q.join(",");if(!next.has(k)){next.set(k,Q);raw.push({Q,A});if(next.size>6000)return done("UNKNOWN","raw cap")}}
   rawPeak=Math.max(rawPeak,next.size);let a=[...next.values()];storedRows+=raw.reduce((s,z)=>s+z.A.length+z.Q.length,0);peakStoredRows=Math.max(peakStoredRows,storedRows);layers.push({raw,t});
   if(merge){for(;;){let groups=new Map(),out=new Map(),changed=false;for(let A of a){groupScans++;let key=A.map(x=>x&mask).join(",");if(!groups.has(key))groups.set(key,A);else{let B=groups.get(key);groups.delete(key);let i=A.findIndex((x,j)=>x!==B[j]);if(i<0)throw Error("duplicate");let C=[];for(let j=0;j<A.length;j++)if(j!==i){let x=A[j];if(A[j]!==B[j])x^=A[i];C=basisAdd(C,x,n)}if(C===null||!subset(A,C,n)||!subset(B,C,n)||C.length!==A.length-1)throw Error("coset proof");out.set(C.join(","),C);joins++;changed=true}}for(let A of groups.values())out.set(A.join(","),A);a=[...out.values()];if(!changed)break}}
   a.sort((x,y)=>x.length-y.length);let keep=[];for(let A of a){let contained=false;if(a.length<=128)for(let B of keep){dom++;if(subset(A,B,n)){contained=true;break}}if(!contained)keep.push(A)}live=keep;peak=Math.max(peak,live.length);steps.push({owners:t.owners,boundary:t.boundary.length,raw:next.size,live:live.length});if(!live.length)return done("UNSAT");if(live.length>1500)return done("UNKNOWN","live cap");
  }
  // Reverse replay across the unmerged transition relations; a merged state represents their exact union.
  let known=new Map();
  for(let i=layers.length-1;i>=0;i--){let {raw,t}=layers[i],found=false;for(let {A} of raw){let Q=A;for(let v of t.boundary){if(!known.has(v))throw Error("missing boundary");Q=basisAdd(Q,(1n<<BigInt(v))|(known.get(v)?bit:0n),n);if(Q===null)break}if(Q===null)continue;let w=0n;for(let x of Q)if(x&bit)w|=(x&mask)&-(x&mask);for(let v of t.forget)known.set(v,Number(w>>BigInt(v)&1n));found=true;break}if(!found)throw Error("reverse")}
  let w=0n;for(let [v,b] of known)if(b)w|=1n<<BigInt(v);if(!O.every(t=>t.rows.includes(t.v.reduce((a,v,j)=>a+Number(w>>BigInt(v)&1n)*2**j,0))))throw Error("chart witness");return done("SAT",null,w)
 }
 function scalar(O){
  let live=new Set([0n]),peak=1,trans=0,steps=[],past=new Set();
  for(let t of O){let next=new Set(),scope=t.v.reduce((m,v)=>m|1n<<BigInt(v),0n),overlap=t.v.filter(v=>past.has(v)).reduce((m,v)=>m|1n<<BigInt(v),0n),bm=t.boundary.reduce((m,v)=>m|1n<<BigInt(v),0n),rows=t.rows.map(w=>t.v.reduce((m,v,j)=>m|(BigInt(w>>j&1)<<BigInt(v)),0n));
   for(let a of live)for(let b of rows){if(++trans>150000)return {status:"UNKNOWN",why:"transition cap",peak,trans,steps};if((a&overlap)!==(b&overlap))continue;next.add((a|b)&bm);if(next.size>6000)return {status:"UNKNOWN",why:"raw cap",peak:Math.max(peak,next.size),trans,steps}}
   live=next;past=new Set(t.boundary);peak=Math.max(peak,live.size);steps.push({owners:t.owners,live:live.size});if(!live.size)return {status:"UNSAT",peak,trans,steps};if(live.size>1500)return {status:"UNKNOWN",why:"live cap",peak,trans,steps}
  }return {status:"SAT",peak,trans,steps}
 }
 function solve(f,n){let o=order(f,n);return {selection:o.selection,coverTests:o.coverTests,baseline:affine(o.out,n,false),merged:affine(o.out,n,true),scalar:scalar(o.out)}}
 let native=[];
 for(let id of ["JOINT-24","RANDOM-3CNF-40"]){let x=corpus.instances.find(z=>z.id===id),r=reg.instances.find(z=>z.alias==="EB-"+id),g=compile(x),bytes=JSON.stringify(g.network)+"\n";if(sha256(bytes)!==r.sha256||8*bytes.length!==r.N_bits||sha256(x.dimacs)!==r.source_cnf.sha256||sha256(JSON.stringify(g.source_map)+"\n")!==r.source_map_sha256)throw Error("authentication");
  let a=normalized(g.network),i=independent(g.network);if(a.bad||JSON.stringify(a.map)!==JSON.stringify(i.m)||JSON.stringify(a.factors)!==JSON.stringify(i.factors))throw Error("independent graph");let b=buckets(i.factors,i.n),vars=[...new Set(b.f.flatMap(t=>t.v))].sort((a,b)=>a-b),f=b.f.map(t=>({...t,v:t.v.map(x=>vars.indexOf(x))}));native.push({id:r.instance_id,short:r.short_id,N:r.N_bits,guard:"EMPTY",residual:"ROOT",chart:sha256(JSON.stringify(f)+"\n"),trace:sha256(JSON.stringify(b.trace)+"\n"),graphVisits:i.visits,graphChecks:i.checks,normalized:i.n,eliminated:b.trace.length,projectionTests:b.tests,projectionReplay:b.verify,active:vars.length,originalCarriers:vars, ...solve(f,vars.length)})
 }
 let controls={count:0,SAT:0,UNSAT:0,errors:0,merges:0},seed=9031,rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed>>>16};
 for(let z=0;z<100;z++){let n=4+z%4,f=[];for(let j=0;j<3+z%6;j++){let v=[];while(v.length<3){let x=rand()%n;if(!v.includes(x))v.push(x)}v.sort((a,b)=>a-b);f.push({v,rows:Array.from({length:8},(_,i)=>i).filter(()=>rand()%3!==0),owners:[j]})}let sat=false;for(let w=0;w<2**n;w++)if(f.every(t=>t.rows.includes(t.v.reduce((a,v,j)=>a+((w>>v)&1)*2**j,0))))sat=true;let s=solve(f,n),label=sat?"SAT":"UNSAT";controls.count++;controls[label]++;controls.merges+=s.merged.joins;if([s.baseline,s.merged,s.scalar].some(q=>q.status!==label))controls.errors++}
 return {native,controls}
}
console.log(JSON.stringify(experiment(H,compile,JSON.parse(fs.readFileSync(process.argv[4],'utf8')),JSON.parse(fs.readFileSync(process.argv[5],'utf8'))),null,2));
