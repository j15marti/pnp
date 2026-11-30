function common(manifest){
const assert=(x,s)=>{if(!x)throw Error(s)}, dimacs=(F,n)=>`p cnf ${n} ${F.length}\n`+F.map(c=>c.join(" ")+" 0\n").join(""), val=(l,x)=>l>0?x[l]:1-x[-l];
function sha256(s){const K=[],H=[];let p=2;while(K.length<64){let prime=true;for(let i=2;i*i<=p;i++)if(p%i===0){prime=false;break}if(prime){if(H.length<8)H.push((Math.sqrt(p)%1*4294967296)|0);K.push((Math.cbrt(p)%1*4294967296)|0)}p++}let b=Array.from(s,c=>c.charCodeAt(0));assert(b.every(x=>x<128),"ASCII");let len=b.length*8;b.push(128);while(b.length%64!==56)b.push(0);for(let j=7;j>=0;j--)b.push(Math.floor(len/256**j)&255);const r=(x,n)=>(x>>>n)|(x<<(32-n));for(let i=0;i<b.length;i+=64){let w=[];for(let j=0;j<16;j++){let k=i+4*j;w.push((b[k]<<24)|(b[k+1]<<16)|(b[k+2]<<8)|b[k+3])}for(let j=16;j<64;j++){let x=w[j-15],y=w[j-2];w.push((w[j-16]+(r(x,7)^r(x,18)^(x>>>3))+w[j-7]+(r(y,17)^r(y,19)^(y>>>10)))|0)}let [a,c,d,e,f,g,h,k]=H;for(let j=0;j<64;j++){let t=(k+(r(f,6)^r(f,11)^r(f,25))+((f&g)^(~f&h))+K[j]+w[j])|0;let u=((r(a,2)^r(a,13)^r(a,22))+((a&c)^(a&d)^(c&d)))|0;[a,c,d,e,f,g,h,k]=[(t+u)|0,a,c,d,(e+t)|0,f,g,h]}[a,c,d,e,f,g,h,k].forEach((x,j)=>H[j]=(H[j]+x)|0)}return H.map(x=>(x>>>0).toString(16).padStart(8,"0")).join("")}
assert(sha256("abc")==="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad","SHA");
function stats(F,x){let c=[0,0,0,0];for(let C of F)c[C.reduce((a,l)=>a+val(l,x),0)]++;return {E:c[0],t:c[0]+c[2],occupancy:c}}
function make(extra,sat){
let F=Array.from({length:8},(_,k)=>[1,2,3].map((v,i)=>((k>>i)&1)?-v:v));if(sat)F[7]=F[0].slice();let n=3;
for(let j=0;j<extra;j++){F.push([1,n+1,n+2]);n+=2}
let gn=n+3,s=n+1,p=n+2,q=n+3,G=[],ts=[];
for(const [a,b,c] of F)for(let r=0;r<2;r++){let t=++gn;ts.push(t);G.push([s,a,t],[-t,b,c])}for(const u of [p,-p])for(const v of [q,-q])G.push([-s,u,v]);
let h=0,B=[],sec=[0],groups=Array.from({length:gn+1},()=>[]),ports=[];
const fresh=v=>{sec.push(v);return ++h};
for(const C of G){let c=[];for(const l of C){let a=fresh(Math.abs(l));groups[Math.abs(l)].push(a);c.push(Math.sign(l)*a);ports.push(-Math.sign(l)*a)}B.push(c)}
const S=(l,a,b,c)=>[[l[0],-a,b],[l[1],-b,c],[l[2],a,-c],[a,b,c],[-a,-b,-c]],P=(l,a,b,c)=>[[l[0],a,-b],[l[1],b,c],[l[2],-a,c],[a,-b,-c],[-a,b,-c]];
for(let i=1;i<=gn;i++){let g=groups[i];for(let j=0;j<g.length;j++){let u=g[j],v=g[(j+1)%g.length],a=fresh("1"),z=fresh("0");B.push([-u,v,-a]);ports.push(-a);for(const l of [[a,z,z],[a,-z,-z]]){let A=fresh("1"),D=fresh("0"),C=fresh("0");B.push(...S(l,A,D,C))}}}
for(let i=0;i<ports.length;i+=3){let a=fresh("1"),b=fresh("1"),c=fresh("1");B.push(...P(ports.slice(i,i+3),a,b,c))}
let x=Array(gn+1).fill(0);x[s]=1;let near=sec.map(v=>typeof v==="string"?+v:x[v]);
let y=Array(gn+1).fill(0);for(let i=1;i<=n;i++)y[i]=1;for(let j=0;j<ts.length;j++)y[ts[j]]=+(!val(F[Math.floor(j/2)][0],y));let yes=sec.map(v=>typeof v==="string"?+v:y[v]);
return {F,n,B,h,near,yes}
}
// Independent sparse parity elimination on the target only. Rows represented by sorted distinct indices.
function xor(a,b){let c=[],i=0,j=0;while(i<a.length||j<b.length){if(i===a.length)c.push(b[j++]);else if(j===b.length)c.push(a[i++]);else if(a[i]<b[j])c.push(a[i++]);else if(a[i]>b[j])c.push(b[j++]);else{i++;j++}}return c}
function parityZero(F,n){let B=Array(n+1).fill(null),rhs=new Uint8Array(n+1),rank=0,xors=0,terms=0,maxRow=0,scans=0,retained=0,maxRetained=0;for(const C of F){scans++;let a=C.map(Math.abs).sort((a,b)=>a-b),b=1^(C.filter(l=>l<0).length%2);while(a.length&&B[a[0]]){let p=a[0];terms+=a.length+B[p].length;a=xor(a,B[p]);b^=rhs[p];xors++;maxRow=Math.max(maxRow,a.length)}if(!a.length){if(b)return {feasible:false,rank,scans,xors,terms,maxRow,maxRetained};continue}B[a[0]]=a;rhs[a[0]]=b;rank++;retained+=a.length;maxRetained=Math.max(maxRetained,retained)}
return {feasible:true,rank,d:n-rank,exactCountPowerOfTwo:n-rank,scans,xors,terms,maxRow,maxRetained}}
let rows=[],literalChecks=0,shaBytes=0;
for(const extra of [0,4,16,64,256])for(const sat of [false,true]){
let id=`BAL-NEAR-${extra}-${sat?"SAT":"UNSAT"}`,r=manifest.rows.find(x=>x.id===id),{F,n,B,h,near,yes}=make(extra,sat);
let b=dimacs(B,h),s=dimacs(F,n),nb=near.slice(1).join(""),yb=yes.slice(1).join("");
assert(8*b.length===r.N&&8*s.length===r.sourceN&&sha256(b)===r.sha256&&sha256(s)===r.sourceSha256&&sha256(nb)===r.nearWitnessSha256&&(!sat||sha256(yb)===r.satWitnessSha256),"auth "+id);shaBytes+=b.length+s.length+nb.length+(sat?yb.length:0);
let deg=Array.from({length:h+1},()=>[0,0]),seen=new Set();for(let C of B){assert(C.length===3&&new Set(C.map(Math.abs)).size===3,"distinct");let k=C.slice().sort((a,b)=>a-b).join();assert(!seen.has(k),"duplicate");seen.add(k);for(let l of C)deg[Math.abs(l)][+(l<0)]++}
assert(3*B.length===4*h&&deg.slice(1).every(a=>a[0]===2&&a[1]===2),"strict");
let ns=stats(B,near),ys=sat?stats(B,yes):null;literalChecks+=3*B.length*(sat?2:1);assert(ns.E===1&&(!sat||ys.E===0),"witness");
if(!sat){for(let z=0;z<8;z++){let w=[0,z&1,z>>1&1,z>>2&1];assert(stats(F.slice(0,8),w).E===1,"source no");literalChecks+=24}}
else{assert(stats(F,Array(n+1).fill(1)).E===0,"source yes");literalChecks+=3*F.length}
let root=parityZero(B,h);rows.push({id,N:r.N,n:h,m:B.length,sha256:r.sha256,sourceSha256:r.sourceSha256,sourceN:r.sourceN,near:ns,satWitness:ys,parityZero:root,ordinaryTarget:"UNKNOWN",nearFiber:"UNKNOWN: t exceeds 12",scope:"target-only zero syndrome count; near and SAT witness diagnostic only"});assert(ns.t>12,"near cap")
}
return {rows,shaBytes,literalChecks}
}
if(require.main===module)console.log(JSON.stringify(common(JSON.parse(require('fs').readFileSync(process.argv[2],'utf8'))),null,2));
module.exports=common;
