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

function experiment(){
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

function mux(A,B){let n=Math.max(...A.flat().map(Math.abs),...B.flat().map(Math.abs)),s=++n,G=[],meta=[];for(let [F,sign] of [[A,1],[B,-1]])for(let C of F)for(let r=0;r<2;r++){let t=++n;G.push([sign*s,C[0],t],[-t,C[1],C[2]]);meta.push({C,sign,t})}return {G,n,s,meta}}
function recover(B,h){let k=B.length/44;assert(Number.isInteger(k),"size");let L=3*k, mp=new Int32Array(L+1),v=0;for(let j=0;j<L;){let start=-B[k+11*j][0],u=start;v++;do{let c=B[k+11*j];assert(c[0]===-u&&u>0&&u<=L&&!mp[u],"cycle");mp[u]=v;u=c[1];j++;assert(j<=L,"arc count")}while(u!==start)}
let G=B.slice(0,k).map(c=>c.map(l=>Math.sign(l)*mp[Math.abs(l)]));let re=balance(G,v);assert(re.h===h&&JSON.stringify(re.B)===JSON.stringify(B),"exact grammar recompilation");return {G,n:v,sec:re.sec}}
function sc(k,odd){let E=[];for(let i=0;i<k;i++)for(let j=0;j<4;j++)E.push([i,(i+j)%k]);if(odd)E.push([0,4]);let A=[];for(let side=0;side<2;side++)for(let i=0;i<k;i++){let l=E.flatMap((e,j)=>e[side]===i?[(side?-1:1)*(j+1)]:[]);for(let a=0;a<l.length;a++)for(let b=a+1;b<l.length;b++)for(let c=b+1;c<l.length;c++)A.push([l[a],l[b],l[c]])}let x=[0,...E.map(([a,b])=>+((b-a+k)%k<2))];assert(bad(A,x)===+odd,"SC witness");return {A,x,n:E.length}}
function xor(k,odd,offset){let E=[];for(let i=0;i<k;i++){E.push([i,(i+1)%k],[k+i,k+(i+1)%k],[i,k+i])}let B=[],equations=[];for(let i=0;i<2*k;i++){let l=E.flatMap((e,j)=>e.includes(i)?[offset+j+1]:[]);assert(l.length===3,"cubic");let b=+(odd&&i===0);equations.push({l,b});for(let a=0;a<8;a++)if(((a&1)^((a>>1)&1)^((a>>2)&1))!==b)B.push(l.map((v,j)=>a&(1<<j)?-v:v))}return {B,equations,n:offset+E.length}}
function readMux(G){let s=G[0][0],A=[],B=[],ts=new Set();assert(s>0&&G.length%4===0,"mux");for(let i=0;i<G.length;i+=4){let [a,b,c,d]=G.slice(i,i+4);assert(Math.abs(a[0])===s&&a[0]===c[0]&&a[1]===c[1]&&b[0]===-a[2]&&d[0]===-c[2]&&b[1]===d[1]&&b[2]===d[2]&&a[2]>0&&c[2]>0&&!ts.has(a[2])&&!ts.has(c[2])&&a[2]!==c[2],"mux pair");ts.add(a[2]);ts.add(c[2]);(a[0]>0?A:B).push([a[1],b[1],b[2]])}assert([...A,...B].flat().every(l=>Math.abs(l)!==s&&!ts.has(Math.abs(l))),"private t");return {A,B,s}}
function scCheck(F){let nbr=new Map(),sets=new Set(F.map(c=>c.slice().sort((a,b)=>a-b).join(",")));for(let c of F)for(let l of c){if(!nbr.has(l))nbr.set(l,new Set());for(let q of c)nbr.get(l).add(q)}let seen=new Set(),demand=0,groups=0,checks=0;for(let l of nbr.keys()){if(seen.has(l))continue;let q=[l];seen.add(l);for(let i=0;i<q.length;i++)for(let v of nbr.get(q[i]))if(!seen.has(v)){q.push(v);seen.add(v)}assert(q.length===4||q.length===5,"cluster size");groups++;demand+=q.length-2;for(let i=0;i<q.length;i++)for(let j=i+1;j<q.length;j++)for(let k=j+1;k<q.length;k++){checks++;assert(sets.has([q[i],q[j],q[k]].sort((a,b)=>a-b).join(",")),"SC complete")}}assert(checks===sets.size&&[...seen].every(l=>seen.has(-l)),"opposite slots");return {unsat:demand>seen.size/2,demand,available:seen.size/2,groups,checks}}
function xorCheck(F){let map=new Map();for(let c of F){let z=c.slice().sort((a,b)=>Math.abs(a)-Math.abs(b)),key=z.map(Math.abs).join(","),a=z.reduce((q,l,i)=>q+(l<0?1<<i:0),0);if(!map.has(key))map.set(key,new Set());map.get(key).add(a)}let occ=new Map(),par=0;for(let [key,words] of map){let p=[...words].map(a=>(a&1)^((a>>1)&1)^((a>>2)&1));assert(words.size===4&&p.every(v=>v===p[0]),"parity packet");par^=1^p[0];for(let v of key.split(","))occ.set(v,(occ.get(v)||0)+1)}assert([...occ.values()].every(v=>v===2),"parity degree");return {unsat:!!par,packets:map.size,vars:occ.size}}
let rows=[],sect=0,localMux=0;
for(let a=0;a<8;a++)for(let s=0;s<2;s++){let bits=[a&1,(a>>1)&1,(a>>2)&1],ex=0;for(let t=0;t<2;t++){ex+=+(!!(s||bits[0]||t)&&!!(!t||bits[1]||bits[2]));localMux++}assert(!!ex===!!(s||bits.some(Boolean)),"local mux")}
for(let k of [5,8,16,32,64])for(let odd of [false,true]){let p=sc(k,true),q=xor(k,odd,p.n),o=mux(p.A,q.B),b=balance(o.G,o.n);check(b.B,b.h);let r=recover(b.B,b.h),d=readMux(r.G),left=scCheck(d.A),right=xorCheck(d.B);assert(left.unsat&&right.unsat===odd,"source-only certificates");
for(let arm of [0,1]){let f=arm===0?p.A:q.B;let active=0;let mapping=new Map();for(let j=0;j<o.meta.length;j++){let m=o.meta[j],on=(m.sign>0)===(arm===0);mapping.set(m.t,on?-m.C[0]:0)}let out=[];for(let C of b.B){let z=C.map(l=>{let v=b.sec[Math.abs(l)];if(typeof v==="string")return String(l>0?+v:1-v);if(v===o.s)return String(l>0?arm:1-arm);if(mapping.has(v)){let t=mapping.get(v);return t?Math.sign(l)*t:String(l>0?0:1)}return Math.sign(l)*v});sect++;if(z.includes("1")||z.some(l=>typeof l==="number"&&z.includes(-l)))continue;let y=[...new Set(z.filter(l=>typeof l==="number"))];assert(y.length===3,"section clause");out.push(y.slice().sort((a,b)=>a-b).join(","))}let counts=new Map();for(let z of out)counts.set(z,(counts.get(z)||0)+1);assert(counts.size===new Set(f.map(c=>c.slice().sort((a,b)=>a-b).join(","))).size&&f.every(c=>counts.get(c.slice().sort((a,b)=>a-b).join(","))===2),"section equality")}
let x=Array(o.n+1).fill(0);x[o.s]=1; // activate XOR, all-zero satisfies even charge, violates precisely one odd packet
for(let m of o.meta)x[m.t]=+(m.sign<0&&!val(m.C[0],x));let y=lift(b.sec,x);assert(bad(b.B,y)===2*Number(odd),"lifted violation");
let raw=dimacs(b.B,b.h);rows.push({k,label:odd?"UNSAT":"SAT",n:b.h,m:b.B.length,N:raw.length*8,sha256:sha256(raw),left,right,sectionWitnessViolations:bad(b.B,y)})}
let common=[];let manifest=run(o=>{let F=o.target.trim().split("\n").slice(1).map(l=>l.trim().split(/ +/).slice(0,-1).map(Number));let h=+o.target.split(/\s+/)[2];let r=recover(F,h);let y=o.near.split("").map(Number);assert(bad(F,[0,...y])===1,"common near");common.push({id:o.id,N:o.target.length*8,sha256:sha256(o.target),sourceSha256:sha256(o.source),decodedClauses:r.G.length,nearViolations:1})});return {rows,common,sect,localMux,local:manifest.localTruthEvaluations};

}

console.log(JSON.stringify(experiment(),null,2));
