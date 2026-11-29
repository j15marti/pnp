// Node: node replay.js compile.js benchmarks.json instance-registry-v1.json
const fs=require('node:fs');const raw=fs.readFileSync(process.argv[2],'utf8');const compile=new Function(raw.slice(raw.indexOf('function compile('),raw.indexOf('function auditLocal('))+';return compile')();
function sha256(s){const K=[],H=[];for(let n=2;K.length<64;n++){let prime=true;for(let d=2;d*d<=n;d++)if(n%d===0){prime=false;break}if(prime){if(H.length<8)H.push((Math.sqrt(n)%1*2**32)|0);K.push((Math.cbrt(n)%1*2**32)|0)}}const len=s.length,bytes=new Uint8Array(Math.ceil((len+9)/64)*64);for(let i=0;i<len;i++){if(s.charCodeAt(i)>127)throw Error("ASCII");bytes[i]=s.charCodeAt(i)}bytes[len]=128;let bits=BigInt(len)*8n;for(let i=0;i<8;i++){bytes[bytes.length-1-i]=Number(bits&255n);bits>>=8n}const rr=(x,n)=>(x>>>n)|(x<<(32-n));const W=new Int32Array(64);for(let o=0;o<bytes.length;o+=64){for(let i=0;i<16;i++){let j=o+4*i;W[i]=(bytes[j]<<24)|(bytes[j+1]<<16)|(bytes[j+2]<<8)|bytes[j+3]}for(let i=16;i<64;i++){let a=W[i-15],b=W[i-2];W[i]=(W[i-16]+(rr(a,7)^rr(a,18)^(a>>>3))+W[i-7]+(rr(b,17)^rr(b,19)^(b>>>10)))|0}let [a,b,c,d,e,f,g,h]=H;for(let i=0;i<64;i++){let t1=(h+(rr(e,6)^rr(e,11)^rr(e,25))+((e&f)^(~e&g))+K[i]+W[i])|0,t2=((rr(a,2)^rr(a,13)^rr(a,22))+((a&b)^(a&c)^(b&c)))|0;h=g;g=f;f=e;e=(d+t1)|0;d=c;c=b;b=a;a=(t1+t2)|0}let t=[a,b,c,d,e,f,g,h];for(let i=0;i<8;i++)H[i]=(H[i]+t[i])|0}return H.map(x=>(x>>>0).toString(16).padStart(8,"0")).join("")}
function native(G){
 let n=4*G.types.length,P=Int32Array.from({length:n},(_,i)=>i),D=new Uint8Array(n),Z=new Int32Array(n).fill(1),joins=0,finds=0;
 function find(x){finds++;if(P[x]===x)return [x,0];let [r,s]=find(P[x]);D[x]^=s;P[x]=r;return [r,D[x]]}
 function union(a,b,s){joins++;let [x,u]=find(a),[y,v]=find(b);if(x===y){if((u^v)!==s)throw Error("parity contradiction");return}if(Z[x]<Z[y])[x,y]=[y,x];P[y]=x;D[y]=u^v^s;Z[x]+=Z[y]}
 for(let v=0;v<G.types.length;v++)if(G.types[v]==="E")for(let j=1;j<4;j++)union(4*v,4*v+j,0);
 for(let [a,b,s] of G.edges)union(a,b,s);
 let roots=new Map(),next=1,portMap=[];for(let i=0;i<n;i++){let [a,b]=find(i);if(!roots.has(a))roots.set(a,next++);portMap.push(b?-roots.get(a):roots.get(a))}
 let raw=[],dedup=new Map(),visits=0,ledger=[],peak=0;
 function key(t){return t.v.join(",")+":"+t.s.join(",")}
 for(let i=0;i<G.types.length;i++)if(G.types[i]==="B"){
  let l=portMap.slice(i*4,i*4+4),v=[...new Set(l.map(Math.abs))].sort((a,b)=>a-b),s=[];
  for(let w=0;w<2**v.length;w++){visits++;if(l.reduce((a,x)=>a+(((w>>v.indexOf(Math.abs(x)))&1)^Number(x<0)),0)===2)s.push(w)}
  let t={id:"B"+i,v,s,parents:[i]};let k=key(t);if(dedup.has(k))dedup.get(k).parents.push(i);else{dedup.set(k,t);raw.push(t)}
 }
 let occ=new Map();for(let t of raw)for(let x of t.v)occ.set(x,(occ.get(x)||0)+1);let anchor=[...occ].sort((a,b)=>b[1]-a[1]||a[0]-b[0])[0][0];
 // global complement symmetry: anchor=0, not an imported assumption
 let F=raw.map(t=>{let j=t.v.indexOf(anchor);if(j<0)return t;let v=t.v.filter(x=>x!==anchor),s=t.s.filter(w=>!((w>>j)&1)).map(w=>(w&((1<<j)-1))|((w>>(j+1))<<j));return {...t,v,s}});
 let scan=0,rejected=0,elim=0,terminal=null;
 function updatePeak(){peak=Math.max(peak,F.reduce((a,t)=>a+t.s.length,0))}
 updatePeak();
 while(true){if(F.some(t=>!t.s.length)){terminal="UNSAT";break}let O=new Map();for(let t of F)for(let x of t.v){scan++;if(!O.has(x))O.set(x,[]);O.get(x).push(t)}
  let cand=[];for(let [x,L] of O){scan++;if(L.length>2){rejected++;continue}let v=[...new Set(L.flatMap(t=>t.v))].sort((a,b)=>a-b);if(v.length>9){rejected++;continue}cand.push({x,L,v})}
  cand.sort((a,b)=>a.L.length-b.L.length||a.v.length-b.v.length||a.x-b.x);if(!cand.length)break;
  let {x,L,v}=cand[0],out=v.filter(y=>y!==x),S=new Set(),sets=L.map(t=>new Set(t.s));for(let w=0;w<2**v.length;w++){visits++;if(L.every((t,i)=>{let q=t.v.reduce((a,y,j)=>a|(((w>>v.indexOf(y))&1)<<j),0);return sets[i].has(q)})){let q=out.reduce((a,y,j)=>a|(((w>>v.indexOf(y))&1)<<j),0);S.add(q)}}
  let t={id:"J"+elim,v:out,s:[...S].sort((a,b)=>a-b)};ledger.push({x,parents:L.map(t=>t.id),child:t});elim++;F=F.filter(t=>!L.includes(t));if(t.s.length!==2**out.length)F.push(t);updatePeak();
 }
 let C=[],seen=new Set();for(let t of F){let S=new Set(t.s);for(let w=0;w<2**t.v.length;w++){visits++;if(!S.has(w)){let l=t.v.map((x,j)=>((w>>j)&1)?-x:x);let k=l.join(",");if(!seen.has(k)){seen.add(k);C.push({l,source:t.id})}}}}
 let active=[...new Set(C.flatMap(t=>t.l.map(Math.abs)))].sort((a,b)=>a-b);
 return {C,active,terminal,stats:{ports:n,components:roots.size,rawB:G.types.filter(x=>x==="B").length,uniqueB:raw.length,anchor,anchorDegree:occ.get(anchor),joins,finds,visits,scan,rejected,elim,peakSupportEntries:peak,residualFactors:F.length,clauses:C.length,active:active.length},proof:{raw,ledger,portMap,anchor},F}
}
function closure(C,active){
 const n=active.length,ix=new Map(active.map((x,i)=>[x,i])),p=3;let mod=x=>(x%p+p)%p;
 const key=a=>a.slice().sort((a,b)=>a-b).join(",");
 let binary=new Map();C.forEach((c,i)=>{if(c.l.length===2)binary.set(key(c.l),i)});
 let equations=[],pairChecks=0;
 C.forEach((c,i)=>{if(c.l.length<2)return;let ps=[];for(let a=0;a<c.l.length;a++)for(let b=a+1;b<c.l.length;b++){pairChecks++;let q=binary.get(key([-c.l[a],-c.l[b]]));if(q===undefined)return;ps.push(q)}let row=Array(n+1).fill(0);row[n]=1;for(let l of c.l){row[ix.get(Math.abs(l))]+=l>0?1:-1;if(l<0)row[n]--}equations.push({row:row.map(mod),clause:i,pairs:ps})});
 let pins=new Map(),certs=[],rowOps=0,checks=0,probes=0,clauseVisits=0,terminal="UNKNOWN";
 function up(m){let steps=[];for(;;){let changed=false;for(let i=0;i<C.length;i++){clauseVisits++;let c=C[i].l;if(c.some(l=>m.get(Math.abs(l))===Number(l>0)))continue;let U=c.filter(l=>!m.has(Math.abs(l)));if(!U.length)return {conflict:i,steps};if(U.length===1){let l=U[0];m.set(Math.abs(l),Number(l>0));steps.push([Math.abs(l),Number(l>0),i]);changed=true}}if(!changed)return {conflict:null,steps}}}
 function ge(m){let A=equations.map(e=>e.row.slice());for(let [v,b] of m){let r=Array(n+1).fill(0);r[ix.get(v)]=1;r[n]=b;A.push(r)}let orig=A.map(r=>r.slice()),L=A.length,T=A.map((r,i)=>Array.from({length:L},(_,j)=>Number(i===j)));let k=0;
  for(let j=0;j<n;j++){let l=A.findIndex((r,i)=>i>=k&&r[j]);if(l<0)continue;[A[k],A[l]]=[A[l],A[k]];[T[k],T[l]]=[T[l],T[k]];let u=A[k][j];A[k]=A[k].map(x=>mod(x*u));T[k]=T[k].map(x=>mod(x*u));rowOps+=n+1+L;for(let i=0;i<L;i++)if(i!==k&&A[i][j]){let t=A[i][j];A[i]=A[i].map((x,j)=>mod(x-t*A[k][j]));T[i]=T[i].map((x,j)=>mod(x-t*T[k][j]));rowOps+=n+1+L}k++}
  let q=A.findIndex(r=>r.slice(0,n).every(x=>!x)&&r[n]);if(q<0)return null;let t=T[q],check=Array(n+1).fill(0);for(let i=0;i<L;i++)for(let j=0;j<=n;j++){checks++;check[j]=mod(check[j]+t[i]*orig[i][j])}if(check.some((x,j)=>x!==A[q][j])||!check[n])throw Error("bad dual");return {coeff:t,rhs:check[n],pins:[...m],rank:k}
 }
 function test(m){let u=up(m);if(u.conflict!==null)return {type:"clause",...u,pins:[...m]};let g=ge(m);return g?{type:"mod3",steps:u.steps,...g}:null}
 let rounds=[];
 for(let iter=0;iter<=n;iter++){let m=new Map(pins),root=test(m);if(root){certs.push({kind:"root",certificate:root});terminal="UNSAT";break}for(let [v,b] of m)if(!pins.has(v)){pins.set(v,b);certs.push({kind:"unit",v,b,steps:"root UP replay"})}if(pins.size===n){if(!C.every(c=>c.l.some(l=>pins.get(Math.abs(l))===Number(l>0))))throw Error("invalid");terminal="SAT";break}
  let next=[];for(let v of active)if(!pins.has(v))for(let b of [0,1]){probes++;let m=new Map(pins);m.set(v,b);let c=test(m);if(c){next.push([v,1-b]);certs.push({kind:"failed-literal",v,excluded:b,prior:[...pins],certificate:c});break}}
  rounds.push(next);if(!next.length)break;for(let [v,b] of next)pins.set(v,b);
 }
 return {terminal,stats:{equations:equations.length,pairChecks,probes,clauseVisits,rowOps,dualChecks:checks,pins:pins.size,rounds:rounds.map(r=>r.length),certs:certs.length},equations,certs,pins:[...pins],rounds}
}
function cnf(instance){let C=instance.dimacs.trimEnd().split("\n").slice(1).map((l,i)=>({l:l.trim().split(/\s+/).slice(0,-1).map(Number),source:i+1}));return {C,active:[...new Set(C.flatMap(c=>c.l.map(Math.abs)))].sort((a,b)=>a-b)}}
function lift(N,result,G){let bits=new Map(result.pins);bits.set(N.proof.anchor,0);for(let q of N.proof.ledger.slice().reverse()){let parents=q.parents.map(id=>N.proof.raw.find(t=>t.id===id)||N.proof.ledger.find(z=>z.child.id===id)?.child); // raw parents before gauge: anchor fixed
 for(let v of parents.flatMap(t=>t.v))if(v!==q.x&&!bits.has(v))bits.set(v,0);
 let found=false;for(let b of [0,1]){bits.set(q.x,b);if(parents.every(t=>t.s.includes(t.v.reduce((a,v,i)=>a|((bits.get(v)||0)<<i),0)))){found=true;break}}if(!found)throw Error("lift failed")
 }let P=N.proof.portMap.map(x=>(bits.get(Math.abs(x))||0)^Number(x<0));for(let i=0;i<G.types.length;i++){let a=P.slice(4*i,4*i+4);if(G.types[i]==="B"?a.reduce((x,y)=>x+y,0)!==2:!a.every(x=>x===a[0]))throw Error("vertex lift")}for(let [a,b,s] of G.edges)if((P[a]^P[b])!==s)throw Error("edge lift");return sha256(P.join(""))}
const corp=JSON.parse(fs.readFileSync(process.argv[3],'utf8')),reg=JSON.parse(fs.readFileSync(process.argv[4],'utf8'));for(const id of ['JOINT-24','RANDOM-3CNF-40']){const x=corp.instances.find(x=>x.id===id),e=reg.instances.find(x=>x.alias==='EB-'+id),{network:G,source_map:M}=compile(x),s=JSON.stringify(G)+'\n';if(sha256(s)!==e.sha256||s.length*8!==e.N_bits||sha256(x.dimacs)!==e.source_cnf.sha256||sha256(JSON.stringify(M)+'\n')!==e.source_map_sha256)throw Error('auth');const N=native(G),R=closure(N.C,N.active),Q=cnf(x),S=closure(Q.C,Q.active);console.log(JSON.stringify({id,native:N.stats,nativeResult:N.terminal||R.terminal,nativeClosure:R.stats,companionResult:S.terminal,companion:S.stats}));fs.writeFileSync(id+'.certificate.json',JSON.stringify({native:{...N,closure:R},companion:{...Q,closure:S}}));}
