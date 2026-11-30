// Run with node check.js. No dependencies.
function run(emit=()=>{}){
const assert=(v,m)=>{if(!v)throw Error(m)};
const val=(l,x)=>l>0?x[l]:1-x[-l];
const bad=(F,x)=>F.reduce((u,c)=>u+ +!c.some(l=>val(l,x)),0);
const S=(l,a,b,c)=>[[l[0],-a,b],[l[1],-b,c],[l[2],a,-c],[a,b,c],[-a,-b,-c]];
const P=(l,a,b,c)=>[[l[0],a,-b],[l[1],b,c],[l[2],-a,c],[a,-b,-c],[-a,b,-c]];
let local=0;
for(let k=0;k<8;k++){let countS=0,countP=0;for(let j=0;j<8;j++){let x=[0,...[0,1,2].map(i=>(k>>i)&1),...[0,1,2].map(i=>(j>>i)&1)];countS+=+(bad(S([1,2,3],4,5,6),x)===0);countP+=+(bad(P([1,2,3],4,5,6),x)===0);local+=2}assert(!!countS===!!k,"S projection");assert(countP>0,"P projection")}
function guard(F,n){let s=++n,p=++n,q=++n,G=[],ts=[];for(const [a,b,c] of F)for(let r=0;r<2;r++){let t=++n;ts.push(t);G.push([s,a,t],[-t,b,c])}for(const u of [p,-p])for(const v of [q,-q])G.push([-s,u,v]);return {G,n,s,p,q,ts}}
function balance(G,n){let h=0,B=[],sec=[0],groups=Array.from({length:n+1},()=>[]),ports=[],owners=[],copies=[];
const fresh=(v)=>{sec.push(v);return ++h};
for(let i=0;i<G.length;i++){let c=[];for(const l of G[i]){let a=fresh(l>0?Math.abs(l):Math.abs(l));groups[Math.abs(l)].push(a);c.push(l>0?a:-a);ports.push(l>0?-a:a)} B.push(c);owners.push(["source",i]);copies.push(c)}
let arcs=0;
for(let i=1;i<=n;i++){let g=groups[i];if(!g.length)continue;assert(g.length>=2,"singleton");for(let j=0;j<g.length;j++){let u=g[j],v=g[(j+1)%g.length],a=fresh("1"),z=fresh("0");B.push([-u,v,-a]);owners.push(["arc",i,j]);ports.push(-a);for(const l of [[a,z,z],[a,-z,-z]]){let A=fresh("1"),D=fresh("0"),C=fresh("0");B.push(...S(l,A,D,C));for(let k=0;k<5;k++)owners.push(["enforcer",a,k])}arcs++}}
assert(ports.length%3===0,"ports");for(let i=0;i<ports.length;i+=3){let a=fresh("1"),b=fresh("1"),c=fresh("1");B.push(...P(ports.slice(i,i+3),a,b,c));for(let k=0;k<5;k++)owners.push(["padding",i,k])}
return {B,h,sec,groups,arcs,owners,copies}}
function lift(sec,x){return sec.map(v=>typeof v==="string"?+v:x[v])}
function check(B,h){let d=Array.from({length:h+1},()=>[0,0]),seen=new Set();for(const c of B){assert(c.length===3&&new Set(c.map(Math.abs)).size===3,"distinct");let k=c.slice().sort((a,b)=>a-b).join(",");assert(!seen.has(k),"duplicate");seen.add(k);for(const l of c)d[Math.abs(l)][+(l<0)]++}assert(d.slice(1).every(a=>a[0]===2&&a[1]===2),"balance");assert(3*B.length===4*h,"ratio")}
function sha256(s){const K=[],H=[];let p=2;while(K.length<64){let prime=true;for(let i=2;i*i<=p;i++)if(p%i===0){prime=false;break}if(prime){if(H.length<8)H.push((Math.sqrt(p)%1*4294967296)|0);K.push((Math.cbrt(p)%1*4294967296)|0)}p++}let b=Array.from(s,c=>c.charCodeAt(0));assert(b.every(x=>x<128),"ASCII");let len=b.length*8;b.push(128);while(b.length%64!==56)b.push(0);for(let j=7;j>=0;j--)b.push(Math.floor(len/256**j)&255);const r=(x,n)=>(x>>>n)|(x<<(32-n));for(let i=0;i<b.length;i+=64){let w=[];for(let j=0;j<16;j++){let k=i+4*j;w.push((b[k]<<24)|(b[k+1]<<16)|(b[k+2]<<8)|b[k+3])}for(let j=16;j<64;j++){let x=w[j-15],y=w[j-2];w.push((w[j-16]+(r(x,7)^r(x,18)^(x>>>3))+w[j-7]+(r(y,17)^r(y,19)^(y>>>10)))|0)}let [a,c,d,e,f,g,h,k]=H;for(let j=0;j<64;j++){let t=(k+(r(f,6)^r(f,11)^r(f,25))+((f&g)^(~f&h))+K[j]+w[j])|0;let u=((r(a,2)^r(a,13)^r(a,22))+((a&c)^(a&d)^(c&d)))|0;[a,c,d,e,f,g,h,k]=[(t+u)|0,a,c,d,(e+t)|0,f,g,h]}[a,c,d,e,f,g,h,k].forEach((x,j)=>H[j]=(H[j]+x)|0)}return H.map(x=>(x>>>0).toString(16).padStart(8,"0")).join("")}
assert(sha256("abc")==="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad","hash selftest");
const dimacs=(F,n)=>`p cnf ${n} ${F.length}\n`+F.map(c=>c.join(" ")+" 0\n").join("");
let rows=[],sectionClauses=0,litChecks=0;
for(const extra of [0,4,16,64,256])for(const sat of [false,true]){
let F=Array.from({length:8},(_,k)=>[1,2,3].map((v,i)=>((k>>i)&1)?-v:v));if(sat)F[7]=F[0].slice();
let n=3;for(let j=0;j<extra;j++){F.push([1,n+1,n+2]);n+=2}
let {G,n:gn,s,p,q,ts}=guard(F,n);
let {B,h,sec,groups,arcs,owners,copies}=balance(G,gn);check(B,h);assert(h===33*G.length&&B.length===44*G.length,"size");
let x=Array(gn+1).fill(0);x[s]=1;let near=lift(sec,x);assert(bad(G,x)===1&&bad(B,near)===1,"near");
let source=Array(n+1).fill(1);let y=Array(gn+1).fill(0);for(let i=1;i<=n;i++)y[i]=source[i];for(let j=0;j<ts.length;j++){const c=F[Math.floor(j/2)];y[ts[j]]=+(!val(c[0],y))}let yes=lift(sec,y);
if(sat)assert(!bad(F,source)&&!bad(G,y)&&!bad(B,yes),"sat witness");else assert(Array.from({length:8},(_,k)=>bad(F.slice(0,8),[0,k&1,(k>>1)&1,(k>>2)&1])).every(v=>v===1),"source NO certificate");
for(let i=0;i<B.length;i++){let c=B[i].map(l=>{let t=sec[Math.abs(l)];return typeof t==="string"?String(l>0?+t:1-t):Math.sign(l)*t});let ok=c.includes("1")||c.some(l=>typeof l==="number"&&c.includes(-l));if(!ok){assert(owners[i][0]==="source","non-tautology");assert(c.join(",")===G[owners[i][1]].join(","),"section");}sectionClauses++}
let b=dimacs(B,h),src=dimacs(F,n);litChecks+=3*B.length*(sat?3:2);
emit({id:`BAL-NEAR-${extra}-${sat?"SAT":"UNSAT"}`,source:src,target:b,near:near.slice(1).join(""),witness:sat?yes.slice(1).join(""):null,section:sec,groups,owners,guardVariable:s,sourceNO:sat?null:{kind:"all-eight-signs-on-1-2-3",clauseIndices:[0,1,2,3,4,5,6,7]}});
rows.push({id:`BAL-NEAR-${extra}-${sat?"SAT":"UNSAT"}`,label:sat?"SAT":"UNSAT",sourceSha256:sha256(src),sourceN:src.length*8,sha256:sha256(b),N:b.length*8,n:h,m:B.length,sourceClauses:F.length,guardClauses:G.length,nearViolations:1,guardCopies:groups[s].length,repairRadiusLowerBound:sat?groups[s].length:null,guard:"EMPTY",residual:"ROOT",nearWitnessSha256:sha256(near.slice(1).join("")),satWitnessSha256:sat?sha256(yes.slice(1).join("")):null,arcs,scope:"generated paired control; UNSAT proof by inverse reduction and 8 source falsifiers"});
}
return {schema:"BAL-NEAR-v1",encoding:"ASCII DIMACS exactly as dimacs(); N=8*bytes; fixed ordering",localTruthEvaluations:local,sectionClauses,nominalLiteralCheckBudget:litChecks,rows}
}
const fs = require("fs"), path = require("path");
const out = process.argv[2];
if(out) fs.mkdirSync(out,{recursive:true});
const manifest=run(out?o=>{const d=path.join(out,o.id);fs.mkdirSync(d,{recursive:true});fs.writeFileSync(path.join(d,"source.cnf"),o.source);fs.writeFileSync(path.join(d,"target.cnf"),o.target);fs.writeFileSync(path.join(d,"near.bits"),o.near);if(o.witness!==null)fs.writeFileSync(path.join(d,"sat.bits"),o.witness);delete o.source;delete o.target;delete o.near;delete o.witness;fs.writeFileSync(path.join(d,"certificate.json"),JSON.stringify(o,null,2)+"\n");}:undefined);
console.log(JSON.stringify(manifest,null,2));
