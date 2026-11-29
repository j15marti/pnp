// Reproduce: node pilot.js compile.js benchmarks.json
const fs=require("node:fs");
const c=fs.readFileSync(process.argv[2],"utf8");
const compile=Function(c.slice(c.indexOf("function compile("),c.indexOf("function auditLocal"))+"\nreturn compile")();
function sha256(s){
 const K=[],H=[];for(let p=2;K.length<64;p++){let ok=true;for(let d=2;d*d<=p;d++)if(p%d===0){ok=false;break}if(ok){if(H.length<8)H.push((Math.sqrt(p)%1*2**32)|0);K.push((Math.cbrt(p)%1*2**32)|0)}}
 const R=(x,n)=>(x>>>n)|(x<<(32-n)),W=new Int32Array(64),len=s.length,blocks=Math.ceil((len+9)/64);for(let j=0;j<blocks;j++){for(let i=0;i<16;i++){let v=0;for(let t=0;t<4;t++){let k=j*64+i*4+t;v=(v<<8)|(k<len?s.charCodeAt(k):k===len?128:k>=blocks*64-4?((len*8)>>>((blocks*64-1-k)*8))&255:0)}W[i]=v}for(let i=16;i<64;i++){let a=W[i-15],b=W[i-2];W[i]=(W[i-16]+(R(a,7)^R(a,18)^(a>>>3))+W[i-7]+(R(b,17)^R(b,19)^(b>>>10)))|0}let [a,b,c,d,e,f,g,h]=H;for(let i=0;i<64;i++){let t=(h+(R(e,6)^R(e,11)^R(e,25))+((e&f)^(~e&g))+K[i]+W[i])|0,u=((R(a,2)^R(a,13)^R(a,22))+((a&b)^(a&c)^(b&c)))|0;[a,b,c,d,e,f,g,h]=[(t+u)|0,a,b,c,(d+t)|0,e,f,g]}[a,b,c,d,e,f,g,h].forEach((v,i)=>H[i]=(H[i]+v)|0)}return H.map(v=>(v>>>0).toString(16).padStart(8,"0")).join("")
}
function planes(groups,masks,ded){
 const mod=x=>(x%3+3)%3,A=[...groups.values()],key=a=>a.map(x=>x.join(":")).join(",");let pairs=0,planes=0,tests=0,coefficientOps=0,contradiction=false;
 function sum(a,b,s){const M=new Map(a);for(const [k,v] of b){const w=mod((M.get(k)||0)+s*v);if(w)M.set(k,w);else M.delete(k);coefficientOps++}const q=[...M].sort((a,b)=>a[0]-b[0]),sign=q[0][1];return [key(q.map(([k,v])=>[k,mod(v*sign)])),sign]}
 // A and B are linearly independent normalized directions. Their span contains four directions.
 for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++){pairs++;const a=A[i],b=A[j];const [k1,s1]=sum(a.co,b.co,1),[k2,s2]=sum(a.co,b.co,2),c=groups.get(k1),d=groups.get(k2);if(!c&&!d)continue;
  // Each direction representative is enough for soundness; parallel groups handled separately.
  const items=[[a,1,0],[b,0,1]];if(c)items.push([c,s1,s1]);if(d)items.push([d,s2,mod(2*s2)]);
  // Unique pair of the two smallest original column IDs to avoid repeated planes.
  const two=items.map(x=>x[0].j).sort((x,y)=>x-y);if(a.j!==two[0]||b.j!==two[1])continue;planes++;
  const allowed=[];for(let u=0;u<3;u++)for(let v=0;v<3;v++){tests++;const row=items.map(([g,x,y])=>mod(g.sign*(x*u+y*v+g.off)));if(row.every(Boolean))allowed.push(row)}
  if(!allowed.length){contradiction=true;return {pairs,planes,tests,coefficientOps,contradiction}}
  for(let l=0;l<items.length;l++){if(allowed.every(r=>r[l]===allowed[0][l]))ded.push([masks[items[l][0].j],allowed[0][l]===2?1:0]);for(let h=0;h<l;h++)if(allowed.every(r=>mod(r[l]*r[h])===mod(allowed[0][l]*allowed[0][h])))ded.push([masks[items[l][0].j]^masks[items[h][0].j],mod(allowed[0][l]*allowed[0][h])===2?1:0])}
 }
 return {pairs,planes,tests,coefficientOps,contradiction}
}
function pilot(G){
 const n=4*G.types.length,P=Array.from({length:n},(_,i)=>i),S=new Uint8Array(n),sz=new Int32Array(n).fill(1);let dsuOps=0,xorOps=0,fieldOps=0;
 function find(i){let a=i,s=0;while(P[a]!==a){s^=S[a];a=P[a];dsuOps++}return [a,s]}
 function join(i,j,s){let [a,u]=find(i),[b,v]=find(j);if(a===b){if((u^v)!==s)throw Error("inconsistent wire");return}if(sz[a]<sz[b])[a,b]=[b,a];P[b]=a;S[b]=u^v^s;sz[a]+=sz[b];dsuOps++}
 G.types.forEach((t,v)=>{if(t==="E")for(let j=1;j<4;j++)join(4*v,4*v+j,0)});G.edges.forEach(([a,b,s])=>join(a,b,s));
 let ids=new Map(),rows=[];G.types.forEach((t,v)=>{if(t==="B"){rows.push(Array.from({length:4},(_,j)=>{const [r,s]=find(4*v+j);if(!ids.has(r))ids.set(r,ids.size);return [1n<<BigInt(ids.get(r)),s]}))}});
 const basis=new Map();
 function red(m,s){for(const [p,[a,b]] of basis){if(m&p){m^=a;s^=b;xorOps++}}return [m,s]}
 function add(m,s){[m,s]=red(m,s);if(!m){if(s)throw Error("parity contradiction");return false}const p=m&-m;basis.set(p,[m,s]);return true}
 for(const row of rows){let m=0n,s=0;for(const [a,b] of row){m^=a;s^=b}add(m,s)}
 const initialRank=basis.size, epochs=[];
 for(let ep=0;ep<=ids.size;ep++){
  const cols=new Map([[0n,0]]),masks=[0n],r3=[],seen=new Set();let duplicate=0;
  function column(m){if(!cols.has(m)){cols.set(m,masks.length);masks.push(m)}return cols.get(m)}
  for(const raw of rows){const row=raw.map(([m,s])=>red(m,s));for(const t of [0n,...row.map(x=>x[0])]){let a=new Map();for(const [m,s] of row){const k=column(m^t);a.set(k,((a.get(k)||0)+(s?2:1))%3)}for(const [k,v] of a)if(!v)a.delete(k);if(!a.size)continue;const key=[...a].sort((a,b)=>a[0]-b[0]).map(x=>x.join(":")).join(",");if(seen.has(key)){duplicate++;continue}seen.add(key);r3.push(a)}}
  // Fix chi_0=1. Sparse echelon, then backwards elimination.
  const B=new Map(),mod=x=>((x%3)+3)%3;let conflict=false,peak=0;
  function sub(a,b,k){for(const [j,v] of b){const w=mod((a.get(j)||0)-k*v);if(w)a.set(j,w);else a.delete(j);fieldOps++}peak=Math.max(peak,a.size)}
  for(let a of r3){a=new Map(a);while(true){const p=Math.max(0,...a.keys());if(!p){if(a.get(0))conflict=true;break}if(B.has(p)){sub(a,B.get(p),a.get(p));continue}const q=a.get(p);if(q===2)for(const [j,v] of a){a.set(j,mod(2*v));fieldOps++}B.set(p,a);break}if(conflict)break}
  if(conflict){epochs.push({columns:cols.size,rows:r3.length,duplicate,rank:B.size,conflict,peak});return {result:"UNSAT-relaxation",representatives:ids.size,initialRank,epochs,dsuOps,xorOps,fieldOps}}
  const order=[...B.keys()].sort((a,b)=>a-b);for(const p of order){const a=B.get(p);for(const q of [...a.keys()])if(q!==p&&B.has(q))sub(a,B.get(q),a.get(q))}
  // Each column's affine expression in the free field variables, normalized up to sign.
  const groups=new Map(),ded=[];let zero=false;
  for(let j=1;j<masks.length;j++){let a=B.get(j),co=a?[...a].filter(([k])=>k!==0&&k!==j).map(([k,v])=>[k,mod(-v)]):[[j,1]],off=a?mod(-(a.get(0)||0)):0;co.sort((a,b)=>a[0]-b[0]);if(!co.length){if(!off){zero=true;break}ded.push([masks[j],off===2?1:0]);continue}
   const sign=co[0][1];co=co.map(([k,v])=>[k,mod(v*sign)]);off=mod(off*sign);const key=co.map(x=>x.join(":")).join(",");let old=groups.get(key);if(!old){groups.set(key,{j,sign,off,co});continue}
   // normalized values U,V lie in {1,2}; U-V=off-old.off.
   const delta=mod(off-old.off);if(!delta)ded.push([masks[j]^masks[old.j],sign===old.sign?0:1]);else{const u=delta===1?2:1,v=delta===1?1:2;ded.push([masks[j],mod(u*sign)===2?1:0],[masks[old.j],mod(v*old.sign)===2?1:0])}
  }
  const plane=planes(groups,masks,ded);if(plane.contradiction)zero=true;let gained=0;try{for(const [m,s] of ded)if(add(m,s))gained++}catch(e){zero=true}
  epochs.push({columns:cols.size,rows:r3.length,duplicate,rank:B.size,groups:groups.size,candidates:ded.length,gained,zero,peak,plane});
  if(zero||!gained)return {result:zero?"UNSAT-nonzero":"UNKNOWN",representatives:ids.size,initialRank,epochs,dsuOps,xorOps,fieldOps}
 }
 throw Error("epoch cap");
}
const reg={"JOINT-24":["e84a0ab6dc6f74deb8daeea2ccd41cca90e3d1294411877a813471760897c209",5363624],"RANDOM-3CNF-40":["8a18e86479df916ea5c7fdd760ccd561e4fea3737a94517ab8dc2d28cc7e6bdb",5027816]};
const instances=JSON.parse(fs.readFileSync(process.argv[3],"utf8")).instances;
for(const id of Object.keys(reg)){const G=compile(instances.find(x=>x.id===id)).network,bytes=JSON.stringify(G)+"\n",sha=sha256(bytes),N=bytes.length*8;if(sha!==reg[id][0]||N!==reg[id][1])throw Error("auth");console.log(JSON.stringify({id,sha,N,...pilot(G)}));}

function controls(planes){
 let cases=0,sat=0,unsat=0,errors=0,gains=0;
 for(let n of [2,8,32,128])for(let k of [3,4])for(let t=0;t<3**k;t++){
  const a=Array.from({length:n/2},(_,j)=>[j,1]),b=Array.from({length:n/2},(_,j)=>[j+n/2,1]),co=[a,b,[...a,...b],[...a,...b.map(([j])=>[j,2])]].slice(0,k),offs=co.map((_,i)=>Math.floor(t/3**i)%3),groups=new Map(co.map((x,i)=>[x.map(y=>y.join(":")).join(","),{j:i+1,sign:1,off:offs[i],co:x}])),masks=[0n,1n,2n,4n,8n],ded=[];
  const q=planes(groups,masks,ded);const truth=[];for(let u=0;u<3;u++)for(let v=0;v<3;v++){const vals=[u,v,u+v,u+2*v].slice(0,k).map((x,i)=>(x+offs[i])%3);if(vals.every(x=>x!==0))truth.push(vals)}
  cases++;if(truth.length)sat++;else unsat++;if(q.contradiction!==!truth.length)errors++;
  for(const [m,s] of ded){gains++;for(const row of truth){let val=0;for(let i=0;i<k;i++)if(m&masks[i+1])val^=Number(row[i]===2);if(val!==s)errors++}}
 }
 return {cases,sat,unsat,errors,gains}
}
console.log(JSON.stringify({controls:controls(planes)}));
