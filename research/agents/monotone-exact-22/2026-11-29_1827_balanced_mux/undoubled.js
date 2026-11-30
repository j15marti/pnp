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

function mux(A,B){let n=Math.max(...A.flat().map(Math.abs),...B.flat().map(Math.abs)),s=++n,G=[],meta=[];for(let [F,sign] of [[A,1],[B,-1]])for(let C of F){let t=++n;G.push([sign*s,C[0],t],[-t,C[1],C[2]]);meta.push({C,sign,t})}return {G,n,s,meta}}
function recover(B,h){let k=B.length/44;assert(Number.isInteger(k),"size");let L=3*k, mp=new Int32Array(L+1),v=0;for(let j=0;j<L;){let start=-B[k+11*j][0],u=start;v++;do{let c=B[k+11*j];assert(c[0]===-u&&u>0&&u<=L&&!mp[u],"cycle");mp[u]=v;u=c[1];j++;assert(j<=L,"arc count")}while(u!==start)}
let G=B.slice(0,k).map(c=>c.map(l=>Math.sign(l)*mp[Math.abs(l)]));let re=balance(G,v);assert(re.h===h&&JSON.stringify(re.B)===JSON.stringify(B),"exact grammar recompilation");return {G,n:v,sec:re.sec}}
function sc(k,odd){let E=[];for(let i=0;i<k;i++)for(let j=0;j<4;j++)E.push([i,(i+j)%k]);if(odd)E.push([0,4]);let A=[];for(let side=0;side<2;side++)for(let i=0;i<k;i++){let l=E.flatMap((e,j)=>e[side]===i?[(side?-1:1)*(j+1)]:[]);for(let a=0;a<l.length;a++)for(let b=a+1;b<l.length;b++)for(let c=b+1;c<l.length;c++)A.push([l[a],l[b],l[c]])}let x=[0,...E.map(([a,b])=>+((b-a+k)%k<2))];assert(bad(A,x)===+odd,"SC witness");return {A,x,n:E.length}}
function xor(k,odd,offset){let E=[];for(let i=0;i<k;i++){E.push([i,(i+1)%k],[k+i,k+(i+1)%k],[i,k+i])}let B=[],equations=[];for(let i=0;i<2*k;i++){let l=E.flatMap((e,j)=>e.includes(i)?[offset+j+1]:[]);assert(l.length===3,"cubic");let b=+(odd&&i===0);equations.push({l,b});for(let a=0;a<8;a++)if(((a&1)^((a>>1)&1)^((a>>2)&1))!==b)B.push(l.map((v,j)=>a&(1<<j)?-v:v))}return {B,equations,n:offset+E.length}}
function readMux(G){let s=G[0][0],A=[],B=[],ts=new Set();assert(s>0&&G.length%2===0,"mux");for(let i=0;i<G.length;i+=2){let [a,b]=G.slice(i,i+2);assert(Math.abs(a[0])===s&&b[0]===-a[2]&&a[2]>0&&!ts.has(a[2]),"mux pair");ts.add(a[2]);(a[0]>0?A:B).push([a[1],b[1],b[2]])}assert([...A,...B].flat().every(l=>Math.abs(l)!==s&&!ts.has(Math.abs(l))),"private t");return {A,B,s}}
function scCheck(F){let nbr=new Map(),sets=new Set(F.map(c=>c.slice().sort((a,b)=>a-b).join(",")));for(let c of F)for(let l of c){if(!nbr.has(l))nbr.set(l,new Set());for(let q of c)nbr.get(l).add(q)}let seen=new Set(),demand=0,groups=0,checks=0;for(let l of nbr.keys()){if(seen.has(l))continue;let q=[l];seen.add(l);for(let i=0;i<q.length;i++)for(let v of nbr.get(q[i]))if(!seen.has(v)){q.push(v);seen.add(v)}assert(q.length===4||q.length===5,"cluster size");groups++;demand+=q.length-2;for(let i=0;i<q.length;i++)for(let j=i+1;j<q.length;j++)for(let k=j+1;k<q.length;k++){checks++;assert(sets.has([q[i],q[j],q[k]].sort((a,b)=>a-b).join(",")),"SC complete")}}assert(checks===sets.size&&[...seen].every(l=>seen.has(-l)),"opposite slots");return {unsat:demand>seen.size/2,demand,available:seen.size/2,groups,checks}}
function denseXor(k,odd,offset){
let state=1234567+k;function rand(n){state=(Math.imul(state,1664525)+1013904223)>>>0;return (state>>>8)%n}
let seen=new Set(),B=[];for(let i=0;i<8*k;){let l=[rand(k),rand(k),rand(k)].sort((a,b)=>a-b);if(new Set(l).size!==3||seen.has(l.join(",")))continue;seen.add(l.join(","));let rhs=odd?rand(2):0;l=l.map(v=>v+offset+1);for(let a=0;a<8;a++)if(((a&1)^((a>>1)&1)^((a>>2)&1))!==rhs)B.push(l.map((v,j)=>a&(1<<j)?-v:v));i++}
return {B,n:offset+k}
}
function xorCheck(F){let map=new Map();for(let c of F){let z=c.slice().sort((a,b)=>Math.abs(a)-Math.abs(b)),key=z.map(Math.abs).join(","),a=z.reduce((q,l,i)=>q+(l<0?1<<i:0),0);if(!map.has(key))map.set(key,new Set());map.get(key).add(a)}let eq=[],vars=new Map();for(let [key,words] of map){let p=[...words].map(a=>(a&1)^((a>>1)&1)^((a>>2)&1));assert(words.size===4&&p.every(v=>v===p[0]),"parity packet");let mask=0n;for(let v of key.split(",").map(Number)){if(!vars.has(v))vars.set(v,vars.size);mask^=1n<<BigInt(vars.get(v))}eq.push({mask,rhs:1^p[0]})}
let piv=new Map(),steps=0,certificate=0n;for(let i=0;i<eq.length;i++){let {mask,rhs}=eq[i],cert=1n<<BigInt(i);while(mask){let p=mask.toString(2).length-1;if(!piv.has(p)){piv.set(p,{mask,rhs,cert});break}let q=piv.get(p);mask^=q.mask;rhs^=q.rhs;cert^=q.cert;steps++}if(!mask&&rhs){certificate=cert;break}}
if(certificate){let mask=0n,rhs=0,count=0;for(let i=0;i<eq.length;i++)if(certificate&(1n<<BigInt(i))){mask^=eq[i].mask;rhs^=eq[i].rhs;count++}assert(mask===0n&&rhs===1,"certificate replay");return {unsat:true,packets:eq.length,vars:vars.size,steps,certificateRows:count}}
let word=0n;function parity(x){let b=0;while(x){x&=x-1n;b^=1}return b}for(let p of [...piv.keys()].sort((a,b)=>a-b)){let q=piv.get(p);if(parity(q.mask&word)!==q.rhs)word|=1n<<BigInt(p)}
for(let q of eq)assert(parity(q.mask&word)===q.rhs,"GE witness");let witness=Object.fromEntries([...vars].map(([v,p])=>[v,Number((word>>BigInt(p))&1n)]));return {unsat:false,packets:eq.length,vars:vars.size,steps,witness}}
let rows=[],sect=0,localMux=0;
for(let a=0;a<8;a++)for(let s=0;s<2;s++){let bits=[a&1,(a>>1)&1,(a>>2)&1],ex=0;for(let t=0;t<2;t++){ex+=+(!!(s||bits[0]||t)&&!!(!t||bits[1]||bits[2]));localMux++}assert(!!ex===!!(s||bits.some(Boolean)),"local mux")}
for(let k of [16,32,64])for(let odd of [false,true]){let p=sc(k,true),q=denseXor(k,odd,p.n),o=mux(p.A,q.B),b=balance(o.G,o.n);check(b.B,b.h);let r=recover(b.B,b.h),d=readMux(r.G),left=scCheck(d.A),right=xorCheck(d.B);assert(left.unsat&&right.unsat===odd,"source-only certificates");
for(let arm of [0,1]){let f=arm===0?p.A:q.B;let active=0;let mapping=new Map();for(let j=0;j<o.meta.length;j++){let m=o.meta[j],on=(m.sign>0)===(arm===0);mapping.set(m.t,on?-m.C[0]:0)}let out=[];for(let C of b.B){let z=C.map(l=>{let v=b.sec[Math.abs(l)];if(typeof v==="string")return String(l>0?+v:1-v);if(v===o.s)return String(l>0?arm:1-arm);if(mapping.has(v)){let t=mapping.get(v);return t?Math.sign(l)*t:String(l>0?0:1)}return Math.sign(l)*v});sect++;if(z.includes("1")||z.some(l=>typeof l==="number"&&z.includes(-l)))continue;let y=[...new Set(z.filter(l=>typeof l==="number"))];assert(y.length===3,"section clause");out.push(y.slice().sort((a,b)=>a-b).join(","))}let counts=new Map();for(let z of out)counts.set(z,(counts.get(z)||0)+1);assert(counts.size===new Set(f.map(c=>c.slice().sort((a,b)=>a-b).join(","))).size&&f.every(c=>counts.get(c.slice().sort((a,b)=>a-b).join(","))===1),"section equality")}
let x=Array(o.n+1).fill(0);x[o.s]=odd?0:1;if(odd)for(let v=1;v<p.x.length;v++)x[v]=p.x[v];for(let m of o.meta)x[m.t]=+((m.sign>0?!x[o.s]:!!x[o.s])&&!val(m.C[0],x));let y=lift(b.sec,x);assert(bad(b.B,y)===Number(odd),"exact squeeze witness");
let raw=dimacs(b.B,b.h);rows.push({k,label:odd?"UNSAT":"SAT",n:b.h,m:b.B.length,N:raw.length*8,sha256:sha256(raw),left,right,sectionWitnessViolations:bad(b.B,y)})}
return {rows,sect,localMux,local};

}



console.log(JSON.stringify(experiment(),null,2));
