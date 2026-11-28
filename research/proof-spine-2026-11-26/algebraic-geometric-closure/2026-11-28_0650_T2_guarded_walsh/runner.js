// Node: node runner.js compile.js benchmarks.json registry.json prior-checker.js
const fs=require('node:fs');
const src=fs.readFileSync(process.argv[2],'utf8'),cor=fs.readFileSync(process.argv[3],'utf8'),reg=fs.readFileSync(process.argv[4],'utf8'),old=fs.readFileSync(process.argv[5],'utf8');
const compile=new Function('return '+src.slice(src.indexOf('function compile'),src.indexOf('function auditLocal')))();
const {sha,native,solve,verify}=new Function(old.slice(old.indexOf('function sha'),old.indexOf('const data=JSON.parse'))+';return {sha,native,solve,verify}')();
function runAll(compile,sha,native,solve,verify,cor,reg){
const corpus=JSON.parse(cor),registry=JSON.parse(reg),hx=x=>x.toString(16),bit=i=>1n<<BigInt(i),pop=x=>{let n=0;while(x){x&=x-1n;n^=1}return n};
function runChart(C,seeds,cap=2000000,dpCap=150000){
 let P=new Map(),count={ge:0,word:0,spectral:0,dp:0,replay:0},facts=[],contr=false;
 function reduce(x,b=0){for(const [k,[y,c]]of P){count.ge++;if(x&k){x^=y;b^=c}}return [x,b]}
 function add(x,b){[x,b]=reduce(x,b);if(!x){if(b)contr=true;return 0}let k=x&-x;for(let v of P.values())if(v[0]&k){count.ge++;v[0]^=x;v[1]^=b}P.set(k,[x,b]);return 1}
 for(const {lits}of C.rows){let x=0n,b=0;for(let[i,s]of lits){x^=bit(i);b^=s}add(x,b)}
 for(let [a,b,h]of seeds){let[i,s]=C.map[a],[j,t]=C.map[b];add(bit(i)^bit(j),h^s^t)}
 let initRank=P.size;
 function makeForms(){return Array.from({length:C.n},(_,i)=>reduce(bit(i)))}
 function basis(V){let Q=new Map();for(let z of V){let x=z;while(x){count.ge++;let k=x&-x;if(Q.has(k))x^=Q.get(k);else{Q.set(k,x);break}}}return Q}
 function rep(Q,x){let t=0n,idx=new Map([...Q.keys()].map((k,i)=>[k,i]));while(x){count.ge++;let k=x&-x;if(!Q.has(k))return null;x^=Q.get(k);t^=bit(idx.get(k))}return t}
 function local(F,r){let A=r.lits.map(([i,s])=>[F[i][0],F[i][1]^s]),Q=basis(A.map(a=>a[0])),B=[...Q.values()],co=A.map(([x,s])=>[rep(Q,x),s]),W=[];for(let w=0;w<2**B.length;w++){count.word++;if(co.reduce((z,[t,s])=>z+(pop(t&BigInt(w))^s),0)===2)W.push(w)}return {B,W}}
 function width(F){let R=C.rows.map(r=>r.lits.map(([i])=>F[i][0])),p=new Map(),q=new Map(),a=[],b=[];function ins(Q,x){while(x){count.ge++;let k=x&-x;if(Q.has(k))x^=Q.get(k);else{Q.set(k,x);break}}}for(let i=0;i<R.length;i++){for(let x of R[i])ins(p,x);a[i]=p.size}for(let i=R.length-1;i>=0;i--){for(let x of R[i])ins(q,x);b[i]=q.size}let w=a.slice(0,-1).map((x,i)=>x+b[i+1]-p.size);return {max:Math.max(0,...w),sum:w.reduce((a,b)=>a+b,0),profile:w}}
 const pre=width(makeForms());let rounds=0;while(!contr&&count.ge+count.word<cap){rounds++;let F=makeForms(),newFacts=[];for(let r of C.rows){let{B,W}=local(F,r);if(!W.length){contr=true;facts.push({v:r.v,empty:true,round:rounds});break}for(let t=1;t<2**B.length;t++){let b=pop(BigInt(t&W[0]));if(!W.every(w=>pop(BigInt(t&w))===b))continue;let x=0n;for(let j=0;j<B.length;j++)if((t>>j)&1)x^=B[j];if(x)newFacts.push({v:r.v,x,b,B:B.map(hx),W,t,round:rounds})}}
 if(contr)break;let gain=0;for(let f of newFacts){let g=add(f.x,f.b);if(g||contr){facts.push({...f,x:hx(f.x)});gain+=g}if(contr)break}if(!gain)break;
 }
 const F=makeForms(),post=width(F),chartMap={rootPorts:C.roots,portMap:C.map,forms:F.map(([x,b])=>[hx(x),b])},artifact={rows:C.rows,forms:chartMap.forms};
 // exact checker for every admitted affine equation against the source parity and local truth table
 let saved=[...P].map(([k,v])=>[k,v.slice()]);P=new Map();contr=false;for(const {lits}of C.rows){let x=0n,b=0;for(let[i,s]of lits){x^=bit(i);b^=s}add(x,b)}for(let[a,b,h]of seeds){let[i,s]=C.map[a],[j,t]=C.map[b];add(bit(i)^bit(j),h^s^t)}
 let pos=0;while(pos<facts.length&&!contr){let rr=facts[pos].round,FF=makeForms();let group=[];while(pos<facts.length&&facts[pos].round===rr)group.push(facts[pos++]);for(let f of group){let r=C.rows.find(r=>r.v===f.v),{B,W}=local(FF,r);count.replay+=W.length+1;if(f.empty){if(W.length)throw Error("false empty");contr=true;break}if(JSON.stringify(B.map(hx))!==JSON.stringify(f.B)||JSON.stringify(W)!==JSON.stringify(f.W)||!W.every(w=>pop(BigInt(f.t&w))===f.b))throw Error("local proof");let x=0n;for(let j=0;j<B.length;j++)if((f.t>>j)&1)x^=B[j];if(hx(x)!==f.x)throw Error("lift");add(x,f.b)}}
 const finalRank=P.size;if(JSON.stringify([...P].map(([k,v])=>[hx(k),hx(v[0]),v[1]]))!==JSON.stringify(saved.map(([k,v])=>[hx(k),hx(v[0]),v[1]])))throw Error("rank replay");
 let terminal=contr?"NO":"UNKNOWN",spectralFacts=0; // rank-one L1 and two-row exact cancellation, checked on frozen chart
 if(!contr){const rows=[],idx=new Map(),seen=new Set();for(let r of C.rows){let A=r.lits.map(([i,s])=>[F[i][0],F[i][1]^s]),R=new Map();for(let [x,b]of A){let k=x^A[0][0];R.set(k,(R.get(k)||0)+((b^A[0][1])?-1:1))}let B=[...R].filter(x=>x[1]).sort((a,b)=>a[0]<b[0]?-1:1),key=B.map(([x,c])=>hx(x)+":"+c).join(",");if(!seen.has(key)){seen.add(key);let row={v:r.v,B};rows.push(row);for(let[k]of B)if(k){if(!idx.has(k))idx.set(k,[]);idx.get(k).push(row)}}}
 let proposed=new Set(),proofs=[];outer:for(let[k,a]of idx){for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++){let U=a[i],V=a[j],u=U.B.find(x=>x[0]===k)[1],v=V.B.find(x=>x[0]===k)[1],R=new Map();for(let[x,c]of U.B)R.set(x,(R.get(x)||0)+v*c);for(let[x,c]of V.B)R.set(x,(R.get(x)||0)-u*c);let W=[...R].filter(x=>x[1]),L=W.reduce((s,[x,c])=>s+Math.abs(c),0);
 for(let h=0;h<W.length;h++)for(let l=h+1;l<W.length;l++){if(++count.spectral>100000)break outer;let[x,c]=W[h],[y,d]=W[l];if(2*(Math.abs(c)+Math.abs(d))<=L)continue;let f=x^y,b=c*d>0?1:0;if(!f)continue;let key=hx(f)+":"+b;if(proposed.has(key))continue;proposed.add(key); // independent local pair support replay of spectral fact
 let rr=C.rows.find(r=>r.v===U.v),ss=C.rows.find(r=>r.v===V.v),A=rr.lits.concat(ss.lits).map(([i,s])=>[F[i][0],F[i][1]^s]),Q=basis(A.map(x=>x[0])),co=A.map(([x,s])=>[rep(Q,x),s]),g=rep(Q,f);if(g===null)throw Error("spectral lift");let ok=true;for(let w=0;w<2**Q.size;w++){count.replay++;let z=co.map(([t,s])=>pop(t&BigInt(w))^s);if(z.slice(0,4).reduce((a,b)=>a+b,0)===2&&z.slice(4).reduce((a,b)=>a+b,0)===2&&pop(g&BigInt(w))!==b)ok=false}if(!ok)throw Error("spectral witness");proofs.push({vertices:[U.v,V.v],cancel:hx(k),f:hx(f),b,L,row:W.map(([x,c])=>[hx(x),c])});spectralFacts++;
 }}}facts.push({spectralProofs:proofs});}
 // exact path DP with boundary subspace intersection, for admitted width
 let dp={kind:"UNKNOWN",reason:post.max>16?"width admission":"not attempted",states:0,transitions:0};
 if(!contr&&post.max<=16&&count.ge+count.word<=cap){
  const R=C.rows.map(r=>r.lits.map(([i,s])=>[F[i][0],F[i][1]^s]));
  function intersect(A,B){let Q=new Map([...B].map(([k,x])=>[k,[x,0n]])),ans=[];for(let x of A.values()){let t=x,z=x;while(z){count.ge++;let k=z&-z;if(Q.has(k)){let[y,u]=Q.get(k);z^=y;t^=u}else{Q.set(k,[z,t]);break}}if(!z&&t)ans.push(t)}return ans}
  function tagged(V){let Q=new Map(),relations=[];V.forEach((v,i)=>{let x=v,t=bit(i);while(x){count.ge++;let k=x&-x;if(Q.has(k)){let[y,u]=Q.get(k);x^=y;t^=u}else{Q.set(k,[x,t]);break}}if(!x)relations.push(t)});return {Q,relations}}
  function taggedRep(Q,x){let t=0n;while(x){count.ge++;let k=x&-x;if(!Q.has(k))throw Error("boundary span");let[y,u]=Q.get(k);x^=y;t^=u}return t}
  const suff=Array(R.length+1);suff[R.length]=new Map();for(let i=R.length-1;i>=0;i--)suff[i]=basis([...suff[i+1].values(),...R[i].map(x=>x[0])]);
  let prefix=new Map(),I=[],states=new Map([[0n,null]]),layers=[],peak=1,failed=false;
  for(let i=0;i<R.length;i++){let W=basis(R[i].map(x=>x[0])),B=[...W.values()],co=R[i].map(([x,s])=>[rep(W,x),s]),allowed=[];for(let w=0;w<2**B.length;w++)if(co.reduce((s,[t,b])=>s+(pop(t&BigInt(w))^b),0)===2)allowed.push(BigInt(w));
   let newPrefix=basis([...prefix.values(),...B]),J=intersect(newPrefix,suff[i+1]),T=tagged(I.concat(B)),out=new Map(),form=J.map(x=>taggedRep(T.Q,x));
   for(let a of states.keys()){for(let b of allowed){dp.transitions++;if(++count.dp>dpCap){failed=true;break}let z=a|(b<<BigInt(I.length));if(T.relations.some(t=>pop(t&z)))continue;let y=0n;form.forEach((t,j)=>{if(pop(t&z))y|=bit(j)});if(!out.has(y))out.set(y,[a,b]);if(out.size>4096){failed=true;break}}if(failed)break}
   if(failed){dp.reason="state/transition cap";break}layers.push({B,prev:I,out});states=out;prefix=newPrefix;I=J;peak=Math.max(peak,out.size);dp.states+=out.size;if(!out.size){dp.kind="NO";dp.reason="empty layer";dp.vertex=C.rows[i].v;break}
  }
  dp.peak=peak;
  if(!failed&&dp.kind!=="NO"&&layers.length===R.length){let y=0n,P2=new Map();function ins(x,b){while(x){let k=x&-x;if(P2.has(k)){let[u,c]=P2.get(k);x^=u;b^=c}else{P2.set(k,[x,b]);return}}if(b)throw Error("backtrack conflict")}
   for(let j=layers.length-1;j>=0;j--){let l=layers[j],[a,b]=l.out.get(y);l.B.forEach((x,i)=>ins(x,Number((b>>BigInt(i))&1n)));y=a}
   let t=0n;for(let[k,[x,b]]of [...P2].sort((a,b)=>a[0]>b[0]?-1:1)){if((pop(x&t)^b))t^=k}
   let x=F.map(([f,b])=>pop(f&t)^b);let port=C.map.map(([i,s])=>x[i]^s);let ok=C.G.edges.every(([a,b,s])=>(port[a]^port[b])===s)&&C.G.types.every((z,i)=>{let a=port.slice(4*i,4*i+4);return z==="E"?a.every(x=>x===a[0]):a.reduce((a,b)=>a+b,0)===2})&&seeds.every(([a,b,h])=>(port[a]^port[b])===h);if(!ok)throw Error("DP witness");dp.kind="YES";dp.reason="lift verified";dp.witness=x;
  }
 }
 return {initRank,finalRank,rounds,contr,pre:{max:pre.max,sum:pre.sum},post:{max:post.max,sum:post.sum},facts,spectralFacts,dp,counts:count,mapSha:sha(JSON.stringify(chartMap)+"\n"),resSha:sha(JSON.stringify(artifact)+"\n")};
}
let all=[];
for(let id of ["JOINT-24","RANDOM-3CNF-40","SAT-control","NO-control"]){
 let inst=id==="SAT-control"?{id,nvars:3,dimacs:"p cnf 3 2\n1 2 3 0\n-1 2 -3 0\n"}:id==="NO-control"?{id,nvars:1,dimacs:"p cnf 1 2\n1 0\n-1 0\n"}:corpus.instances.find(x=>x.id===id);
 let compiled=compile(inst),G=compiled.network,s=JSON.stringify(G)+"\n",digest=sha(s),N=s.length*8,cnf=sha(inst.dimacs),map=sha(JSON.stringify(compiled.source_map)+"\n"),reg=registry.instances.find(r=>r.alias==="EB-"+id);
 if(reg&&(digest!==reg.sha256||N!==reg.N_bits||cnf!==reg.source_cnf.sha256||map!==reg.source_map_sha256||inst.dimacs.length*8!==reg.source_cnf.N_bits))throw Error("authentication");
 let C=native(G),root=runChart(C,[]),seeds=id==="JOINT-24"?[[962,969,0],[960,1026,0],[969,1602,0],[561,2082,0]]:id==="RANDOM-3CNF-40"?[[41,233,0],[49,64,1],[49,80,0],[49,81,0]]:[],reproof=[],accepted=[];
 for(let [a,b,h]of seeds){let[i,s]=C.map[a],[j,t]=C.map[b],pins=[[i,0],[j,1^h^s^t]],R=solve(C,pins,250000),V=verify(C,pins,R);reproof.push({ports:[a,b,h],pins,R,V});if(R.kind==="NO"&&V.ok)accepted.push([a,b,h])}
 let hybrid=accepted.length?runChart(C,accepted):null,ablation=accepted.length?accepted.map((_,i)=>runChart(C,accepted.filter((_,j)=>i!==j),2000000,0)):[],guards=[];
 if(id==="SAT-control"){for(let h of [0,1]){let a=C.roots[0],b=C.roots[1];guards.push({ports:[a,b,h],result:runChart(C,[[a,b,h]])})}}
 let full="STRICT-EB4-v1:sha256:"+digest;for(let z of [root,hybrid,...ablation].filter(Boolean))z.residual_id="RESIDUAL-v1:sha256:"+sha(JSON.stringify(["PNP-RESIDUAL-v1",full,"EMPTY","EB-AFFINE-CARRIER-CHART-v1",z.resSha,z.mapSha])+"\n");
 for(let z of guards){let artifact={schema:"EB-PORT-XOR-v1",ports:z.ports.slice(0,2),rhs:z.ports[2]},gsha=sha(JSON.stringify(artifact)+"\n");z.guard_id="GUARD-v1:sha256:"+sha(JSON.stringify(["PNP-GUARD-v1",full,"EB-PORT-XOR-v1",gsha])+"\n");z.result.residual_id="RESIDUAL-v1:sha256:"+sha(JSON.stringify(["PNP-RESIDUAL-v1",full,z.guard_id,"EB-AFFINE-CARRIER-CHART-v1",z.result.resSha,z.result.mapSha])+"\n")}
 all.push({id,instance:(reg?.short_id??id+"@"+digest.slice(0,12)),instance_id:full,original_N_bits:N,original_ids:{vertices:[0,G.types.length-1],ports:[0,G.types.length*4-1],edges:[0,G.edges.length-1]},cnf,cnfN:inst.dimacs.length*8,map,root,accepted,reproof,hybrid,ablation,guards});
}
return all}
console.log(JSON.stringify(runAll(compile,sha,native,solve,verify,cor,reg))); 
