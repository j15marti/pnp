// Replays pinned regional tables; separately authenticate original native source and bucket projection.
// Usage: node replay-regional.js JOINT-24.json
function sha(s){const K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];let H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];const len=s.length,bytes=new Uint8Array(Math.ceil((len+9)/64)*64);for(let i=0;i<len;i++){let x=s.charCodeAt(i);if(x>127)throw Error("nonascii");bytes[i]=x}bytes[len]=128;let bits=len*8;for(let i=0;i<8;i++){bytes[bytes.length-1-i]=bits%256;bits=Math.floor(bits/256)}const W=new Int32Array(64),r=(x,n)=>(x>>>n)|(x<<(32-n));for(let p=0;p<bytes.length;p+=64){for(let j=0;j<16;j++){let i=p+4*j;W[j]=(bytes[i]<<24)|(bytes[i+1]<<16)|(bytes[i+2]<<8)|bytes[i+3]}for(let j=16;j<64;j++){let x=W[j-15],y=W[j-2];W[j]=(W[j-16]+(r(x,7)^r(x,18)^(x>>>3))+W[j-7]+(r(y,17)^r(y,19)^(y>>>10)))|0}let[a,b,c,d,e,f,g,h]=H;for(let j=0;j<64;j++){let t1=(h+(r(e,6)^r(e,11)^r(e,25))+((e&f)^(~e&g))+K[j]+W[j])|0,t2=((r(a,2)^r(a,13)^r(a,22))+((a&b)^(a&c)^(b&c)))|0;h=g;g=f;f=e;e=(d+t1)|0;d=c;c=b;b=a;a=(t1+t2)|0}H=H.map((x,i)=>(x+[a,b,c,d,e,f,g,h][i])|0)}return H.map(x=>(x>>>0).toString(16).padStart(8,"0")).join("")}
function replay(j,sha){
const c=j.certificate,ids=[...new Set(c.G.flatMap(f=>f.v))].sort((a,b)=>a-b),map=new Map(ids.map((x,i)=>[x,i])),roots=new Map(c.roots.map(([p,i])=>[i,p])),ports=ids.map(i=>roots.get(i)),gauge=roots.get(c.gauge)??null;
let G=c.G.map(f=>[f.id,f.v.map(x=>map.get(x)),f.a]).sort((a,b)=>a[0]-b[0]),digest=sha(JSON.stringify({G,ports,gauge})+"\n");
const par=x=>{let y=0;while(x){y^=1;x&=x-1n}return y},bit=i=>1n<<BigInt(i),piv=x=>x.toString(2).length-1;
function rank(rows){let B=new Map();for(let r of rows)while(r){let p=piv(r);if(B.has(p))r^=B.get(p);else{B.set(p,r);break}}return B}
function red(r,B){for(let p of [...B.keys()].sort((a,b)=>b-a))if(r&bit(p))r^=B.get(p);return r}
let B=new Map(),hist=[],checks={hull:0,affine:0,moments:0,gram:0,bfs:0,retract:0};
for(let iter=0;iter<=ports.length+G.reduce((s,f)=>s+f[2].length,0);iter++){
 let rows=[...B.values()],old=rows.length,before=G.reduce((s,f)=>s+f[2].length,0);
 if(G.some(f=>!f[2].length))return {digest,ports,gauge,status:"UNSAT",hist,checks};
 for(const [id,v,A] of G)for(let m=1;m<2**v.length;m++){
   let b=par(BigInt(m&A[0]));checks.hull+=A.length;
   if(A.every(w=>par(BigInt(w&m))===b)){let e=BigInt(b);for(let i=0;i<v.length;i++)if(m>>i&1)e^=bit(v[i]+1);rows.push(e)}
 }
 B=rank(rows);if(B.has(0))return {digest,ports,gauge,status:"UNSAT",hist,checks};
 G=G.map(([id,v,A])=>[id,v,A.filter(w=>{checks.affine++;return !rank([...B.values(),...v.map((x,i)=>bit(x+1)^BigInt(w>>i&1))]).has(0)})]);
 if(G.some(f=>!f[2].length)){hist.push({rank:B.size,words:G.reduce((s,f)=>s+f[2].length,0),empty:G.filter(f=>!f[2].length).map(f=>f[0])});return {digest,ports,gauge,status:"UNSAT",hist,checks}}
 let E=new Map(),local=[];
 const key=(a,b)=>`${a}:${b}`,neg=k=>k.slice(0,-1)+(k.endsWith("0")?"1":"0"),add=(u,v)=>{if(!E.has(u))E.set(u,new Set());E.get(u).add(v)};
 for(const [id,v,A] of G){
   let O=new Map(),fs=v.map(x=>red(bit(x+1),B)),masks=v.map((_,i)=>1<<i);
   for(let i=0;i<v.length;i++)for(let k=i+1;k<v.length;k++)masks.push((1<<i)^(1<<k));
   for(let m of masks){let f=0n;for(let i=0;i<v.length;i++)if(m>>i&1)f^=fs[i];if(f>>1n)O.set((f>>1n).toString(),A.map(w=>par(BigInt(w&m))^Number(f&1n)))}
   let obs=[...O];local.push(O);
   for(let i=0;i<obs.length;i++)for(let k=i+1;k<obs.length;k++){
    let[a,X]=obs[i],[b,Y]=obs[k],sx=0,sy=0,sxy=0;
    for(let t=0;t<A.length;t++){let x=1-2*X[t],y=1-2*Y[t];sx+=x;sy+=y;sxy+=x*y;checks.moments++}
    for(let x=0;x<2;x++)for(let y=0;y<2;y++){checks.gram++;let z=A.length+(1-2*x)*sx+(1-2*y)*sy+(1-2*(x^y))*sxy;if(z<0||z%4)throw Error("Gram");if(!z){add(key(a,x),key(b,1-y));add(key(b,y),key(a,1-x))}}
   }
 }
 let cache=new Map();function reach(u){if(cache.has(u))return cache.get(u);let S=new Set([u]),Q=[u];for(let i=0;i<Q.length;i++)for(let z of E.get(Q[i])??[]){checks.bfs++;if(!S.has(z)){S.add(z);Q.push(z)}}cache.set(u,S);return S}
 for(let u of E.keys())if(reach(u).has(neg(u))&&reach(neg(u)).has(u))return {digest,ports,gauge,status:"UNSAT",hist,checks};
 G=G.map(([id,v,A],i)=>[id,v,A.filter((w,j)=>{let S=new Set([...local[i]].map(([a,X])=>key(a,X[j])));for(let u of S)for(let z of reach(u)){checks.retract++;if(S.has(neg(z)))return false}return true})]);
 const words=G.reduce((s,f)=>s+f[2].length,0);hist.push({rank:B.size,words,edges:[...E.values()].reduce((s,x)=>s+x.size,0)});
 if(words===before&&B.size===old)return {digest,ports,gauge,status:"UNKNOWN",hist,checks}
}
throw Error("potential");
}
if(sha('abc')!=='ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad')throw Error('sha');
console.log(JSON.stringify(replay(JSON.parse(require('fs').readFileSync(process.argv[2],'utf8')),sha),null,2));
