function sha256(s){
 const K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
 let H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
 const a=Array.from(s,c=>{let n=c.charCodeAt(0);if(n>127)throw Error("nonascii");return n});let bits=a.length*8;a.push(128);while(a.length%64!==56)a.push(0);for(let i=7;i>=0;i--)a.push(Math.floor(bits/2**(8*i))%256);
 const r=(x,n)=>(x>>>n)|(x<<(32-n)), W=new Int32Array(64);
 for(let j=0;j<a.length;j+=64){
  for(let i=0;i<16;i++)W[i]=(a[j+4*i]<<24)|(a[j+4*i+1]<<16)|(a[j+4*i+2]<<8)|a[j+4*i+3];
  for(let i=16;i<64;i++){let x=W[i-15],y=W[i-2];W[i]=(W[i-16]+(r(x,7)^r(x,18)^(x>>>3))+W[i-7]+(r(y,17)^r(y,19)^(y>>>10)))|0}
  let [a0,b,c,d,e,f,g,h]=H;
  for(let i=0;i<64;i++){let t1=(h+(r(e,6)^r(e,11)^r(e,25))+((e&f)^(~e&g))+K[i]+W[i])|0,t2=((r(a0,2)^r(a0,13)^r(a0,22))+((a0&b)^(a0&c)^(b&c)))|0;h=g;g=f;f=e;e=(d+t1)|0;d=c;c=b;b=a0;a0=(t1+t2)|0}
  H=H.map((x,i)=>(x+[a0,b,c,d,e,f,g,h][i])|0)
 }
 return H.map(x=>(x>>>0).toString(16).padStart(8,"0")).join("")
}
function pilot(G){
 const {types,edges}=G.network,nP=types.length*4;let parent=Int32Array.from({length:nP},(_,i)=>i),rel=new Uint8Array(nP),sz=new Int32Array(nP).fill(1),unions=0;
 function find(x){if(parent[x]===x)return [x,0];let [y,p]=find(parent[x]);rel[x]^=p;parent[x]=y;return [y,rel[x]]}
 function join(x,y,s){let [a,u]=find(x),[b,v]=find(y);if(a===b){if((u^v)!==s)throw Error("signed contradiction");return}if(sz[a]<sz[b])[a,b]=[b,a];parent[b]=a;rel[b]=u^v^s;sz[a]+=sz[b];unions++}
 for(let i=0;i<types.length;i++)if(types[i]==="E")for(let j=1;j<4;j++)join(4*i,4*i+j,0);
 for(const [a,b,s] of edges)join(a,b,s);
 let map=new Map(), B=[],owners=[];
 for(let i=0;i<types.length;i++)if(types[i]==="B"){let row=[];for(let j=0;j<4;j++){let [a,s]=find(4*i+j);if(!map.has(a))map.set(a,map.size);row.push([map.get(a),s])}B.push(row);owners.push(i)}
 let n=map.size,C=1n<<BigInt(n),mask=C-1n,bit=i=>1n<<BigInt(i),basis=Array(n).fill(0n),rank=0,xors=0;
 function put(row){for(let j=0;j<n;j++)if(row&bit(j)){if(basis[j]){row^=basis[j];xors++}else{basis[j]=row;rank++;return true}}if(row&C)throw Error("affine contradiction");return false}
 let phys=B.map(r=>r.map(([i,s])=>bit(i)^(s?C:0n)));
 for(const r of phys)put(r.reduce((a,b)=>a^b,0n));
 function chart(){let e=Array(n);for(let i=n-1;i>=0;i--){let r=basis[i];if(!r)e[i]=bit(i);else{let x=r&C;for(let j=i+1;j<n;j++)if(r&bit(j))x^=e[j];e[i]=x}}return e}
 function subst(r,e){let x=r&C;for(let j=0;j<n;j++)if(r&bit(j))x^=e[j];return x}
 // Canonical equation system, short event lists: event when both affine forms equal zero.
 let localXor=0;
 function canon(rows){let d=[];for(let row of rows){for(let v of d){let p=(v&mask)&-(v&mask);if(row&p){row^=v;localXor++}}if(!(row&mask)){if(row&C)return null;continue}let p=(row&mask)&-(row&mask);for(let i=0;i<d.length;i++)if(d[i]&p){d[i]^=row;localXor++}d.push(row);d.sort((a,b)=>{let u=(a&mask)&-(a&mask),v=(b&mask)&-(b&mask);return u<v?-1:u>v?1:0})}return d}
 let forced=0,es,all;
 for(let rounds=0;rounds<=n;rounds++){
  es=chart();all=phys.map(r=>canon([subst(r[0]^r[1],es),subst(r[0]^r[2],es)]));
  let change=false;
  for(let r of all)if(r){if(r.length===0)throw Error("constant violation");if(r.length===1){if(put(r[0]^C)){forced++;change=true}}}
  if(!change)break;
 }
 const unique=new Map();all.forEach((r,i)=>{if(r){const k=r.map(x=>x.toString(16)).join(",");if(!unique.has(k))unique.set(k,{r,owners:[]});unique.get(k).owners.push(owners[i])}});
 let factors=[...unique.values()],common=null,first16=0,second16=0,pairs=0;
 for(let {r} of factors){if(r.length!==2)throw Error("closure rank");let a=r[0]&mask,b=r[1]&mask,plane=[a,b,a^b];common=common===null?plane:common.filter(x=>plane.includes(x));first16+=4}
 for(let i=0;i<factors.length;i++)for(let j=i+1;j<factors.length;j++){let r=canon([...factors[i].r,...factors[j].r]);if(r)second16+=16>>r.length;pairs++}
 // chart hash input includes original owner lists and normalized event rows
 let descriptor=JSON.stringify({n,rank,basis:basis.map(x=>x.toString(16)),factors:factors.map(o=>({r:o.r.map(x=>x.toString(16)),owners:o.owners}))});
 return {carriers:n,rank,free:n-rank,physicalBalanceOwners:B.length,distinctEvents:factors.length,forcedRank:forced,commonPolarDirections:common?.length??0,firstMomentTimes16:first16,secondBinomialMomentTimes16:second16,pairs,localXor,parityXors:xors,unions,descriptor};
}
function sourceSolve(dimacs){
 const C=dimacs.trim().split("\n"),h=C.shift().split(/\s+/).map(Number),n=h[2],F=C.map(s=>s.trim().split(/\s+/).map(Number).slice(0,-1));let scans=0,nodes=0,verifyScans=0,verifyNodes=0;
 function prop(a,reverse=false){let changed=true;while(changed){changed=false;for(let k=0;k<F.length;k++){let c=F[reverse?F.length-1-k:k],ok=false,u=0,l0=0;for(let l of c){if(reverse)verifyScans++;else scans++;let v=a[Math.abs(l)];if(v<0){u++;l0=l}else if(v===+(l>0)){ok=true;break}}if(ok)continue;if(u===0)return false;if(u===1){a[Math.abs(l0)]=+(l0>0);changed=true}}}return true}
 function solve(a){nodes++;if(!prop(a))return {no:true};let scores=new Int32Array(n+1);let remaining=false;for(let c of F){if(c.some(l=>a[Math.abs(l)]===+(l>0)))continue;remaining=true;for(let l of c)if(a[Math.abs(l)]<0)scores[Math.abs(l)]++}if(!remaining)return {sat:Array.from(a)};let v=1;for(let i=2;i<=n;i++)if(scores[i]>scores[v])v=i;for(let b of [0,1]){let x=a.slice();x[v]=b;let r=solve(x);if(r.sat)return r;if(!b)var left=r;else return {v,left,right:r}}}
 let tree=solve(new Int8Array(n+1).fill(-1));
 function verify(a,t){verifyNodes++;if(!prop(a,true))return true;if(t.no||!t.v||a[t.v]>=0)return false;let b=a.slice();a[t.v]=0;b[t.v]=1;return verify(a,t.left)&&verify(b,t.right)}
 // Different propagation order can force a branch variable not forced by the producer only if contradiction (closure confluent).
 let verified=tree.sat?F.every(c=>c.some(l=>tree.sat[Math.abs(l)]===+(l>0))):verify(new Int8Array(n+1).fill(-1),tree);
 if(!verified)throw Error("source replay");
 return {decision:tree.sat?"SAT":"UNSAT",nodes,scans,verifyNodes,verifyScans,verified,tree};
}
function main(compile,corpus,registry){
 if(sha256("")!=="e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"||sha256("abc")!=="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad")throw Error("sha test");
 let data=[];
 for(let id of ["JOINT-24","RANDOM-3CNF-40"]){let x=corpus.instances.find(z=>z.id===id),ref=registry.instances.find(z=>z.alias==="EB-"+id),G=compile(x),native=JSON.stringify(G.network)+"\n",map=JSON.stringify(G.source_map)+"\n";
 let hashes={native:sha256(native),N:native.length*8,source:sha256(x.dimacs),sourceN:x.dimacs.length*8,map:sha256(map)};
 if(hashes.native!==ref.sha256||hashes.N!==ref.N_bits||hashes.source!==ref.source_cnf.sha256||hashes.sourceN!==ref.source_cnf.N_bits||hashes.map!==ref.source_map_sha256)throw Error("hash mismatch "+id);
 let q=pilot(G),chart=sha256(q.descriptor);delete q.descriptor;
 let source=sourceSolve(x.dimacs);data.push({id,hashes,chart,nativeDecision:"UNKNOWN",...q,source});
 }
 return data;
}
const fs=require('node:fs'),p=process.argv.slice(2),compile=new Function(fs.readFileSync(p[0],'utf8').split('function auditLocal')[0].replace('const fs=require("node:fs");','')+'\nreturn compile')(); console.log(JSON.stringify(main(compile,JSON.parse(fs.readFileSync(p[1],'utf8')),JSON.parse(fs.readFileSync(p[2],'utf8'))),null,2));
