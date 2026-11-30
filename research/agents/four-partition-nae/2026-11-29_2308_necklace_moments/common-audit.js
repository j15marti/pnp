'use strict';
function audit(manifest){
const assert=(v,m)=>{if(!v)throw Error(m)};
function sha256(s){const K=[],H=[];let p=2;while(K.length<64){let prime=true;for(let i=2;i*i<=p;i++)if(p%i===0){prime=false;break}if(prime){if(H.length<8)H.push((Math.sqrt(p)%1*4294967296)|0);K.push((Math.cbrt(p)%1*4294967296)|0)}p++}let b=Array.from(s,c=>c.charCodeAt(0));assert(b.every(x=>x<128),"ASCII");let len=b.length*8;b.push(128);while(b.length%64!==56)b.push(0);for(let j=7;j>=0;j--)b.push(Math.floor(len/256**j)&255);const r=(x,n)=>(x>>>n)|(x<<(32-n));for(let i=0;i<b.length;i+=64){let w=[];for(let j=0;j<16;j++){let k=i+4*j;w.push((b[k]<<24)|(b[k+1]<<16)|(b[k+2]<<8)|b[k+3])}for(let j=16;j<64;j++){let x=w[j-15],y=w[j-2];w.push((w[j-16]+(r(x,7)^r(x,18)^(x>>>3))+w[j-7]+(r(y,17)^r(y,19)^(y>>>10)))|0)}let [a,c,d,e,f,g,h,k]=H;for(let j=0;j<64;j++){let t=(k+(r(f,6)^r(f,11)^r(f,25))+((f&g)^(~f&h))+K[j]+w[j])|0;let u=((r(a,2)^r(a,13)^r(a,22))+((a&c)^(a&d)^(c&d)))|0;[a,c,d,e,f,g,h,k]=[(t+u)|0,a,c,d,(e+t)|0,f,g,h]}[a,c,d,e,f,g,h,k].forEach((x,j)=>H[j]=(H[j]+x)|0)}return H.map(x=>(x>>>0).toString(16).padStart(8,"0")).join("")}
assert(sha256("abc")==="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad","sha");
const S=(l,a,b,c)=>[[l[0],-a,b],[l[1],-b,c],[l[2],a,-c],[a,b,c],[-a,-b,-c]];
const P=(l,a,b,c)=>[[l[0],a,-b],[l[1],b,c],[l[2],-a,c],[a,-b,-c],[-a,b,-c]];
const dimacs=(F,n)=>`p cnf ${n} ${F.length}\n`+F.map(c=>c.join(" ")+" 0\n").join("");
const val=(l,x)=>l>0?x[l]:1-x[-l], bad=(F,x)=>F.reduce((u,c)=>u+ +!c.some(l=>val(l,x)),0);
let rows=[],clauseReads=0;
for(let extra of [0,4,16,64,256])for(let sat of [false,true]){
let F=Array.from({length:8},(_,k)=>[1,2,3].map((v,i)=>((k>>i)&1)?-v:v));if(sat)F[7]=F[0].slice();let n=3;for(let j=0;j<extra;j++){F.push([1,n+1,n+2]);n+=2}
let sn=n, s=++sn,p=++sn,q=++sn,G=[],ts=[];for(const [a,b,c] of F)for(let r=0;r<2;r++){let t=++sn;ts.push(t);G.push([s,a,t],[-t,b,c])}for(const u of [p,-p])for(const v of [q,-q])G.push([-s,u,v]);
let h=0,B=[],sec=[0],groups=Array.from({length:sn+1},()=>[]),ports=[];const fresh=(v)=>{sec.push(v);return ++h};
for(let C of G){let c=[];for(let l of C){let a=fresh(Math.abs(l));groups[Math.abs(l)].push(a);c.push(l>0?a:-a);ports.push(l>0?-a:a)}B.push(c)}
for(let g of groups)for(let j=0;j<g.length;j++){let u=g[j],v=g[(j+1)%g.length],a=fresh("1"),z=fresh("0");B.push([-u,v,-a]);ports.push(-a);for(let l of [[a,z,z],[a,-z,-z]]){let A=fresh("1"),D=fresh("0"),C=fresh("0");B.push(...S(l,A,D,C))}}
for(let i=0;i<ports.length;i+=3){let a=fresh("1"),b=fresh("1"),c=fresh("1");B.push(...P(ports.slice(i,i+3),a,b,c))}
const id=`BAL-NEAR-${extra}-${sat?"SAT":"UNSAT"}`,row=manifest.rows.find(r=>r.id===id);
let target=dimacs(B,h),source=dimacs(F,n),targetHash=sha256(target),sourceHash=sha256(source);
assert(targetHash===row.sha256&&sourceHash===row.sourceSha256&&target.length*8===row.N&&source.length*8===row.sourceN,"hash "+id);
let near=Array(sn+1).fill(0);near[s]=1;let y=Array(sn+1).fill(0);for(let i=1;i<=n;i++)y[i]=1;for(let j=0;j<ts.length;j++)y[ts[j]]=+(!val(F[Math.floor(j/2)][0],y));let lift=x=>sec.map(v=>typeof v==="string"?+v:x[v]),nb=lift(near),yb=lift(y);
assert(bad(B,nb)===1&&sha256(nb.slice(1).join(""))===row.nearWitnessSha256,"near");
if(sat)assert(!bad(F,Array(n+1).fill(1))&&!bad(B,yb)&&sha256(yb.slice(1).join(""))===row.satWitnessSha256,"sat");else for(let k=0;k<8;k++)assert(bad(F.slice(0,8),[0,k&1,(k>>1)&1,(k>>2)&1])===1,"source no");
let key=C=>C.slice().sort((a,b)=>a-b).join(","),S0=new Set(B.map(key)),paired=B.filter(C=>S0.has(key(C.map(l=>-l)))).length;
assert(S0.size===B.length,"duplicate");let occ=Array.from({length:h+1},()=>[0,0]);for(let C of B){assert(new Set(C.map(Math.abs)).size===3,"distinct");for(let l of C)occ[Math.abs(l)][+(l<0)]++}assert(occ.slice(1).every(a=>a[0]===2&&a[1]===2),"balance");
clauseReads+=2*B.length; rows.push({id,n:h,m:B.length,N:row.N,targetHash,sourceHash,paired,unpaired:B.length-paired,guard:"EMPTY",residual:"ROOT",sourceCertificate:sat?"all-true source":"all-eight sign clauses"});
}
return {rows,clauseReads,hashMethod:"same pinned generator SHA256 helper, selftest abc; no independent cryptographic implementation"};
}
console.log(JSON.stringify(audit(require(process.argv[2])),null,2));
