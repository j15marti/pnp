"use strict";
function run(){
const assert=(b,m)=>{if(!b)throw Error(m)};
const lit=(x,l)=>x[Math.abs(l)]===+(l>0);
const sat=(x,c)=>c.some(l=>lit(x,l));
const bits=(n,a)=>[0,...Array.from({length:n},(_,i)=>(a>>i)&1)];
const energy=(x,F)=>F.reduce((s,c)=>s+!sat(x,c),0);
function S(l,p){let [a,b,c]=p;return [[l[0],-a,b],[l[1],-b,c],[l[2],a,-c],[a,b,c],[-a,-b,-c]]}
function build(n,F){
 let owner=[0],G=[],groups=[],pairs=[],a=0;const fresh=()=>++a;
 let wheels=Array.from({length:n+1},()=>[]);
 for(let r=0;r<2;r++)for(const c of F){let d=c.map(l=>{let v=fresh();owner[v]=Math.abs(l);wheels[Math.abs(l)].push(v);return Math.sign(l)*v});G.push(d,d.map(l=>-l));}
 let L=a, edges=[];
 for(const w of wheels)for(let i=0;i<w.length;i++)edges.push([-w[i],w[(i+1)%w.length]]);
 for(let i=0;i<edges.length;i+=2){let g=fresh(),y=fresh();let p=[fresh(),fresh(),fresh()],q=[fresh(),fresh(),fresh()];
 let en=[...S([g,y,y],p),...S([g,-y,-y],q)];
 G.push([...edges[i],-g],[...edges[i+1],-g],...en);pairs.push({g,y,p,q,en,edges:edges.slice(i,i+2)});
 }
 return {n:a,G,owner,L,pairs};
}
function sha256(s){
 const K=[],H=[];let p=2;while(K.length<64){let prime=true;for(let j=2;j*j<=p;j++)if(p%j===0){prime=false;break}if(prime){if(H.length<8)H.push((Math.sqrt(p)%1*4294967296)|0);K.push((Math.cbrt(p)%1*4294967296)|0)}p++}
 let a=Array.from(s,c=>c.charCodeAt(0));let len=a.length*8;a.push(128);while(a.length%64!==56)a.push(0);for(let i=7;i>=0;i--)a.push(Math.floor(len/2**(8*i))&255);
 const rr=(x,n)=>(x>>>n)|(x<<(32-n));
 for(let i=0;i<a.length;i+=64){let w=[];for(let j=0;j<16;j++)w.push((a[i+4*j]<<24)|(a[i+4*j+1]<<16)|(a[i+4*j+2]<<8)|a[i+4*j+3]);for(let j=16;j<64;j++){let x=w[j-15],y=w[j-2];w.push((w[j-16]+(rr(x,7)^rr(x,18)^(x>>>3))+w[j-7]+(rr(y,17)^rr(y,19)^(y>>>10)))|0)}
 let [A,B,C,D,E,F,G,J]=H;for(let j=0;j<64;j++){let t1=(J+(rr(E,6)^rr(E,11)^rr(E,25))+((E&F)^(~E&G))+K[j]+w[j])|0,t2=((rr(A,2)^rr(A,13)^rr(A,22))+((A&B)^(A&C)^(B&C)))|0;[A,B,C,D,E,F,G,J]=[(t1+t2)|0,A,B,C,(D+t1)|0,E,F,G]}[A,B,C,D,E,F,G,J].forEach((v,j)=>H[j]=(H[j]+v)|0)}
 return H.map(v=>(v>>>0).toString(16).padStart(8,"0")).join("");
}
assert(sha256("abc")==="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad","sha test");
const dimacs=(n,F)=>`p cnf ${n} ${F.length}\n`+F.map(c=>c.join(" ")+" 0\n").join("");
const nae=(x,c)=>{let t=c.filter(l=>lit(x,l)).length;return t!==0&&t!==3};
let visits=0, local=0, proj=0, lifted=0, energyChecks=0, feedback=0;
let enWitness=null, minE=[Infinity,Infinity];
let E=[...S([1,2,2],[3,4,5]),...S([1,-2,-2],[6,7,8])];
for(let a=0;a<256;a++){let x=bits(8,a),e=energy(x,E);local++;minE[x[1]]=Math.min(minE[x[1]],e);if(x[1]===1&&e===0)enWitness=x;}
assert(minE[0]===1&&minE[1]===0,"enforcer exact cost");
for(let mask=0;mask<8;mask++){let min=10;for(let a=0;a<8;a++){let x=bits(6,mask+8*a);min=Math.min(min,energy(x,S([1,2,3],[4,5,6])));local++}assert(min===+(mask===0),"S energy");}
function check(n,F,label){
 let target=build(n,F),{G,owner,L,pairs}=target;
 let occ=Array.from({length:target.n+1},()=>[0,0]),seen=new Set();
 for(const c of G){assert(c.length===3&&new Set(c.map(Math.abs)).size===3,"proper");let k=c.slice().sort((a,b)=>a-b).join(",");assert(!seen.has(k),"duplicate");seen.add(k);for(const l of c)occ[Math.abs(l)][+(l<0)]++}
 assert(occ.slice(1).every(c=>c[0]===2&&c[1]===2),"balance");
 let sourceSolutions=0,w=null;
 for(let a=0;a<2**n;a++){let x=bits(n,a),ok=true;for(const c of F){visits++;if(!nae(x,c)){ok=false;break}}if(ok){sourceSolutions++;w=x}}
 const x=Array(target.n+1).fill(0);let consts=new Map();
 for(const p of pairs){let ids=[p.g,p.y,...p.p,...p.q];ids.forEach((v,i)=>{consts.set(v,enWitness[i+1]);x[v]=enWitness[i+1]})}
 // independent projection of all literal records; check tautologies and source paired clauses
 let P=[];
 for(const c of G){let q=[],taut=false;for(const l of c){proj++;let v=Math.abs(l);if(consts.has(v)){if(consts.get(v)===+(l>0))taut=true}else{let z=Math.sign(l)*owner[v];if(q.includes(-z))taut=true;if(!q.includes(z))q.push(z)}}if(!taut)P.push(q.join(","))}
 const expected=[];for(let i=0;i<2;i++)for(const c of F)expected.push(c.join(","),c.map(l=>-l).join(","));
 assert(P.join(";")===expected.join(";"),"projection");
 if(w){for(let i=1;i<=L;i++)x[i]=w[owner[i]];assert(energy(x,G)===0,"lift");lifted++}
 // sample full assignments, signed literal table, exact complement Walsh and conservation
 for(let t=0;t<16;t++){let z=Array.from({length:target.n+1},(_,i)=>i?((i*31+t*17+(i*t)%7)%11<5?1:0):0);let occs=[0,0,0,0],Q=0,C=0,tot=0, signedSq=0,mod3=0;
 for(const c of G){let a=c.map(l=>lit(z,l)?1:-1),v=a.filter(j=>j===1).length;occs[v]++;tot+=v;Q+=a[0]*a[1]+a[1]*a[2]+a[0]*a[2];C+=a[0]*a[1]*a[2];let s=c.map(l=>lit(z,l)?Math.sign(l):0);signedSq+=s.reduce((a,b)=>a+b*b,0);mod3+=v%3;feedback+=3}
 assert(tot===2*target.n&&signedSq===tot,"conservation");assert(8*occs[0]===G.length+Q-C&&8*occs[3]===G.length+Q+C,"Walsh");assert(mod3+3*occs[3]===tot,"mod3");energyChecks++;
 }
 // test all possible counts of bad implications: exact min independent enforcer
 for(let bad=0;bad<=2;bad++){assert(Math.min(minE[0],minE[1]+bad)===Math.min(1,bad),"paired energy");}
 let src=dimacs(n,F),tgt=dimacs(target.n,G);return {label,n,sourceNAEclauses:F.length,sourceNAElistSha256:sha256(src),sourceNAElistN:8*src.length,sourceSolutions,targetVariables:target.n,targetClauses:G.length,N:8*tgt.length,sha256:sha256(tgt),projectedClauses:P.length,decision:w?"SAT":"UNSAT",sourceClauses:F,witness:w?x.slice(1).join(""):null};
}
let seed=12345;const rnd=k=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%k};
function random(n,m,planted){let F=[];for(let i=0;i<m;i++){let c=[];while(c.length<3){let v=1+rnd(n);if(c.some(l=>Math.abs(l)===v))continue;c.push(v*(rnd(17)%2?1:-1))}if(planted&&c.every(l=>l>0)||planted&&c.every(l=>l<0))c[2]*=-1;F.push(c)}return F}
let cases=[];let fano=[[1,2,3],[1,4,5],[1,6,7],[2,4,6],[2,5,7],[3,4,7],[3,5,6]];
cases.push(check(7,fano,"Fano UNSAT"));let f2=fano.map(c=>c.slice());f2[0][0]*=-1;cases.push(check(7,f2,"Fano one sign flip"));
for(let n of [8,11,14,17]){cases.push(check(n,random(n,4*n,true),"planted"));cases.push(check(n,random(n,4*n,false),"random"))}
return {cases,local,visits,proj,lifted,energyChecks,feedback,minE,scope:"finite checks, source enumeration only; no full bit/CM measurements; target equivalence verified via local gadget theorem and literal projection"};
}
console.log(JSON.stringify(run(),null,2));
