function sha256(s){
 const bytes=Array.from(s,c=>c.charCodeAt(0));if(bytes.some(x=>x>127))throw Error("ASCII only");const len=bytes.length*8;bytes.push(128);while(bytes.length%64!==56)bytes.push(0);for(let j=7;j>=0;j--)bytes.push(Math.floor(len/2**(j*8))%256);
 const H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19],K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
 const R=(x,n)=>(x>>>n)|(x<<(32-n));for(let p=0;p<bytes.length;p+=64){let w=[];for(let j=0;j<16;j++)w[j]=(bytes[p+4*j]<<24)|(bytes[p+4*j+1]<<16)|(bytes[p+4*j+2]<<8)|bytes[p+4*j+3];for(let j=16;j<64;j++){let a=w[j-15],b=w[j-2];w[j]=(w[j-16]+(R(a,7)^R(a,18)^(a>>>3))+w[j-7]+(R(b,17)^R(b,19)^(b>>>10)))|0;}let [a,b,c,d,e,f,g,h]=H;for(let j=0;j<64;j++){let t=(h+(R(e,6)^R(e,11)^R(e,25))+((e&f)^(~e&g))+K[j]+w[j])|0,u=((R(a,2)^R(a,13)^R(a,22))+((a&b)^(a&c)^(b&c)))|0;[a,b,c,d,e,f,g,h]=[(t+u)|0,a,b,c,(d+t)|0,e,f,g];} [a,b,c,d,e,f,g,h].forEach((v,j)=>H[j]=(H[j]+v)|0);}
 return H.map(x=>(x>>>0).toString(16).padStart(8,"0")).join("");
}

function run(manifest){
const assert=(x,m)=>{if(!x)throw Error(m)};
const S=(l,a,b,c)=>[[l[0],-a,b],[l[1],-b,c],[l[2],a,-c],[a,b,c],[-a,-b,-c]], P=(l,a,b,c)=>[[l[0],a,-b],[l[1],b,c],[l[2],-a,c],[a,-b,-c],[-a,b,-c]];
function build(extra,sat){let F=Array.from({length:8},(_,k)=>[1,2,3].map((v,i)=>k>>i&1?-v:v));if(sat)F[7]=F[0].slice();let n=3;for(let j=0;j<extra;j++){F.push([1,n+1,n+2]);n+=2}let s=++n,p=++n,q=++n,G=[],ts=[];for(const [a,b,c] of F)for(let r=0;r<2;r++){let t=++n;ts.push(t);G.push([s,a,t],[-t,b,c])}for(const u of [p,-p])for(const v of [q,-q])G.push([-s,u,v]);let h=0,B=[],sec=[0],groups=Array.from({length:n+1},()=>[]),ports=[];const fresh=v=>{sec.push(v);return ++h};for(const C of G){let c=[];for(const l of C){let a=fresh(Math.abs(l));groups[Math.abs(l)].push(a);c.push(l>0?a:-a);ports.push(l>0?-a:a)}B.push(c)}for(let i=1;i<=n;i++){let g=groups[i];for(let j=0;j<g.length;j++){let a=fresh("1"),z=fresh("0");B.push([-g[j],g[(j+1)%g.length],-a]);ports.push(-a);for(const l of [[a,z,z],[a,-z,-z]])B.push(...S(l,fresh("1"),fresh("0"),fresh("0")))}}for(let i=0;i<ports.length;i+=3)B.push(...P(ports.slice(i,i+3),fresh("1"),fresh("1"),fresh("1")));let x=Array(n+1).fill(0);x[s]=1;const lift=x=>sec.map(v=>typeof v==="string"?+v:x[v]);let y=Array(n+1).fill(0);for(let i=1;i<=3+2*extra;i++)y[i]=1;for(let j=0;j<ts.length;j++){const l=F[Math.floor(j/2)][0];y[ts[j]]=+(l>0?!y[l]:!!y[-l])}return {B,h,F,sourceN:3+2*extra,near:lift(x),yes:lift(y)}}
const dimacs=(F,n)=>`p cnf ${n} ${F.length}\n`+F.map(c=>c.join(" ")+" 0\n").join("");

const energy=(F,x)=>F.reduce((e,c)=>e+Number(c.every(l=>x[Math.abs(l)]!==+(l>0))),0);
const common=[];
for(const row of manifest.rows){
const {B,h,F,sourceN,near,yes}=build(+row.id.split("-")[2],row.label==="SAT");
const s=dimacs(B,h),src=dimacs(F,sourceN);
assert(s.length*8===row.N&&sha256(s)===row.sha256&&src.length*8===row.sourceN&&sha256(src)===row.sourceSha256,"source/target hash");
assert(sha256(near.slice(1).join(""))===row.nearWitnessSha256&&energy(B,near)===1,"near");
if(row.label==="SAT")assert(sha256(yes.slice(1).join(""))===row.satWitnessSha256&&energy(B,yes)===0,"yes");
else for(let a=0;a<8;a++)assert(energy(F.slice(0,8),[0,a&1,(a>>1)&1,(a>>2)&1])===1,"source NO");
const counts=Array.from({length:h+1},()=>[0,0]);for(const c of B){assert(new Set(c.map(Math.abs)).size===3,"proper");for(const l of c)counts[Math.abs(l)][+(l<0)]++;}
assert(counts.slice(1).every(c=>c[0]===2&&c[1]===2),"balance");
common.push({id:row.id,N:row.N,sha256:row.sha256,n:h,m:B.length,near:1,sat:row.label==="SAT"?0:null});
}
function masks(n,r){let a=[];for(let i=0;i<2**n;i++){let k=i.toString(2).replace(/0/g,"").length;if(k<=r)a.push(i)}return a;}
function feature(x,ms){let a=0n;ms.forEach((m,i)=>{if((x&m)===m)a|=1n<<BigInt(i)});return a;}
function coreset(items,ms,K){
 let remaining=items.slice(),out=[],passes=[];
 for(let j=0;j<K&&remaining.length;j++){
 let piv=new Map(),next=[],taken=0;
 for(const x of remaining){let v=feature(x.x,ms);
 while(v){let p=v.toString(2).length-1;if(piv.has(p))v^=piv.get(p);else{piv.set(p,v);break}}
 if(v){out.push(x);taken++}else next.push(x);
 }passes.push(taken);remaining=next;
 }return {out,passes};
}
let seed=7812026;function rng(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n}
function randF(n){for(let t=0;t<100000;t++){let a=[];for(let v=1;v<=n;v++)a.push(v,v,-v,-v);for(let i=a.length-1;i>0;i--){let j=rng(i+1);[a[i],a[j]]=[a[j],a[i]]}let f=[];for(let i=0;i<a.length;i+=3)f.push(a.slice(i,i+3));if(f.every(c=>new Set(c.map(Math.abs)).size===3))return f}throw Error("generator cap")}
let comparisons=0,assignments=0,tests=0,maxSaved=0,selected=0,sourceItems=0;
function test(F,n,r,K){
 const ms=masks(n,r),items=Array.from({length:2**n},(_,x)=>({x,e:energy(F,[0,...Array.from({length:n},(_,i)=>(x>>i)&1)])})).sort((a,b)=>a.e-b.e||a.x-b.x);assignments+=items.length;
 const c=coreset(items,ms,K);assert(c.out.length<=K*ms.length,"size");maxSaved=Math.max(maxSaved,items.length-c.out.length);sourceItems+=items.length;selected+=c.out.length;
 const guards=ms.filter(m=>m.toString(2).replace(/0/g,"").length===r);
 const bybin=Array.from({length:F.length+1},(_,e)=>coreset(items.filter(x=>x.e===e),ms,K).out);
 for(const g of guards)for(let v=g;;v=(v-1)&g){
 for(let e=0;e<=F.length;e++){
 let a=items.filter(t=>(t.x&g)===v&&t.e<=e).length,b=c.out.filter(t=>(t.x&g)===v&&t.e<=e).length;
 assert(Math.min(K,a)===Math.min(K,b),"cumulative");
 a=items.filter(t=>(t.x&g)===v&&t.e===e).length;b=bybin[e].filter(t=>(t.x&g)===v).length;
 assert(Math.min(K,a)===Math.min(K,b),"exact");
 comparisons+=2;
 }if(v===0)break;
 }tests++;
}
for(const n of [3,6,9])for(let i=0;i<5;i++){const F=randF(n);for(const r of [0,1,2])for(const K of [1,2,4])test(F,n,r,K);}
const tight=[];for(const n of [6,8,10,12])for(const r of [1,2]){const tags=2,K=4,d=n-tags,ms=masks(d,r).filter(m=>m.toString(2).replace(/0/g,"").length===r);const items=[];for(const m of ms)for(let j=0;j<K;j++)items.push({x:m|(j<<d),e:0});const c=coreset(items,masks(n,r),K);assert(c.out.length===items.length,"tight coreset");tight.push({n,r,K,size:items.length});}
return {common,tests,assignments,comparisons,selected,sourceItems,maxSaved,tight};
}
if(typeof module!=="undefined")module.exports={run};if(typeof require!=="undefined"&&require.main===module)console.log(JSON.stringify(run(JSON.parse(require("fs").readFileSync(process.argv[2],"utf8"))),null,2));
