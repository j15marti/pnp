// Grok 4.7, 2026-12-12 18:49 KST. Linear-time inverter for the pinned RT01 adapter compile.js
// (research/coordination/shared-eb-2026-11-27/compile.js, blob 7cb03035). Place compile.js next to this file.
// node 2026-12-12_1849_compile_inverter.js
"use strict";
const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const src=fs.readFileSync(path.join(__dirname,"compile.js"),"utf8");
const blob=crypto.createHash("sha1").update("blob "+Buffer.byteLength(src)+"\0").update(src).digest("hex");
const {compile}=new Function("require","process",src.slice(0,src.indexOf("function fnv"))+"\nreturn {compile};")(require,{argv:[]});
const ser=net=>JSON.stringify(net)+"\n";               // canonical serialization used by compile.js

// ---- the inverter R: string x -> {member:true,H} or {member:false} ----
function invert(x){
  let net; try{net=JSON.parse(x)}catch(e){return {member:false,why:"json"}}
  if(!net||net.format!=="STRICT-EB4-v1"||!Array.isArray(net.types)||!Array.isArray(net.edges))return {member:false,why:"shape"};
  const T=net.types,Vn=T.length;let nb=0;while(nb<Vn&&T[nb]==="B")nb++;
  if(nb%4)return {member:false,why:"B count"};
  for(let v=nb;v<Vn;v++)if(T[v]!=="E")return {member:false,why:"type order"};
  const m=nb/4,partner=new Int32Array(4*Vn).fill(-1),sign=new Int8Array(4*Vn);
  for(const e of net.edges){if(!Array.isArray(e)||e.length!==3)return {member:false,why:"edge"};const [a,b,s]=e;
    if(!Number.isInteger(a)||!Number.isInteger(b)||a<0||b<0||a>=4*Vn||b>=4*Vn||partner[a]>=0||partner[b]>=0||a===b)return {member:false,why:"port"};
    partner[a]=b;partner[b]=a;sign[a]=s;sign[b]=s}
  // E-components (union-find over E-E edges)
  const par=new Int32Array(Vn);for(let v=0;v<Vn;v++)par[v]=v;
  const find=v=>{while(par[v]!==v){par[v]=par[par[v]];v=par[v]}return v};
  for(const [a,b] of net.edges){const u=a>>2,w=b>>2;if(u>=nb&&w>=nb){const ru=find(u),rw=find(w);if(ru!==rw)par[ru]=rw}}
  // literal positions: row0 ports 0,1 ; row1 port 1 ; both copies k=0,1
  const compOf=p=>{const q=partner[p];if(q<0||(q>>2)<nb)return -1;return find(q>>2)};
  const portCount=new Int32Array(Vn);
  for(let p=0;p<4*nb;p++){const c=compOf(p);if(c<0)return {member:false,why:"B-B edge or free port"};portCount[c]++}
  const varId=new Int32Array(Vn).fill(0);let nv=0;const H=[];
  const litSign=p=>{ // sign of occurrence p inside its group (see Lemma 2)
    const c=compOf(p);if(portCount[c]===2)return 0;     // two-occurrence group: polarity not encoded, choose +
    const v1=partner[p]>>2,v0=v1-1;if(v0<nb)return -1;  // carrier group: sign sits on the carrier side of the wire
    return sign[4*v0+3]};
  for(let i=0;i<m;i++){const r0=4*(4*i),r1=4*(4*i+2),cl=[];
    for(const p of [r0,r0+1,r1+1]){const c=compOf(p);if(!varId[c])varId[c]=++nv;const s=litSign(p);if(s!==0&&s!==1)return {member:false,why:"sign"};cl.push(s?-varId[c]:varId[c])}
    H.push(cl)}
  const dimacs=`p cnf ${nv} ${m}\n`+H.map(c=>c.join(" ")+" 0").join("\n")+(m?"\n":"");
  let y;try{y=ser(compile({nvars:nv,dimacs}).network)}catch(e){return {member:false,why:"recompile throws"}}
  return y===x?{member:true,H,nv,dimacs}:{member:false,why:"regeneration mismatch"};
}

// ---- canonical form of a ternary list (Lemma 3): rename vars by first occurrence, polarity + for 2-occ vars ----
function canon(F){const id=new Map(),cnt=new Map();for(const c of F)for(const l of c)cnt.set(Math.abs(l),(cnt.get(Math.abs(l))||0)+1);
  return F.map(c=>c.map(l=>{const a=Math.abs(l);if(!id.has(a))id.set(a,id.size+1);const s=cnt.get(a)===1?1:Math.sign(l);return s*id.get(a)}))}
// NB: a variable occupying exactly one literal position of the ternary list has a 2-occurrence group (copies k=0,1).

let rng=12345;const rnd=k=>{rng=(Math.imul(rng,1103515245)+12345)>>>0;return rng%k};
const out=[];const log=s=>{out.push(s);console.log(s)};
log(`compile.js git blob ${blob} ${blob.startsWith("7cb03035")?"(matches pin 7cb03035)":"(MISMATCH)"}`);
// Test 1: random general CNFs (empty, unit, binary, ternary w/ repeats, long clauses)
let t1=0,f1=0;
for(let trial=0;trial<3000;trial++){const n=1+rnd(8),mm=rnd(9),cls=[];
  for(let i=0;i<mm;i++){const r=rnd(20),len=r===0?0:r<3?1:r<5?2:r<15?3:4+rnd(5);const c=[];for(let k=0;k<len;k++)c.push((1+rnd(n))*(rnd(2)?1:-1));cls.push(c)}
  const dimacs=`p cnf ${n} ${mm}\n`+cls.map(c=>[...c,0].join(" ")).join("\n")+(mm?"\n":"");
  let G;try{G=compile({nvars:n,dimacs})}catch(e){continue}
  t1++;const x=ser(G.network),R=invert(x);
  if(!R.member||JSON.stringify(canon(R.H))!==JSON.stringify(canon(G.source_map.ternary_clauses)))f1++}
log(`Test1 random general CNFs compiled: ${t1}, inverter failures (not member or canon mismatch): ${f1}`);
// Test 2: exhaustive kernel check, all ordered pairs of ternary clauses over 3 vars (216^2 = 46656 formulas)
const lits=[1,-1,2,-2,3,-3],cl3=[];for(const a of lits)for(const b of lits)for(const c of lits)cl3.push([a,b,c]);
const byNet=new Map();let t2=0,f2=0;
for(const A of cl3)for(const B of cl3){const F=[A,B],x=ser(compile({nvars:3,dimacs:`p cnf 3 2\n${A.join(" ")} 0\n${B.join(" ")} 0\n`}).network);t2++;
  const k=JSON.stringify(canon(F));if(!byNet.has(x))byNet.set(x,new Set());byNet.get(x).add(k);const R=invert(x);if(!R.member||JSON.stringify(canon(R.H))!==k)f2++}
let multi=0;for(const s of byNet.values())if(s.size!==1)multi++;
const canonClasses=new Set();for(const A of cl3)for(const B of cl3)canonClasses.add(JSON.stringify(canon([A,B])));
log(`Test2 exhaustive m=2,n=3: ${t2} formulas, ${byNet.size} distinct networks, ${canonClasses.size} canonical classes, networks with >1 canon class: ${multi}, inverter failures: ${f2}`);
// Test 3: non-members: single sign flips, single edge-endpoint swaps, truncations, type flips
let t3=0,acc3=0,base=[];
for(let trial=0;trial<200;trial++){const n=3+rnd(6),mm=1+rnd(8),cls=[];for(let i=0;i<mm;i++){const c=[];for(let k=0;k<3;k++)c.push((1+rnd(n))*(rnd(2)?1:-1));cls.push(c)}
  const G=compile({nvars:n,dimacs:`p cnf ${n} ${mm}\n`+cls.map(c=>[...c,0].join(" ")).join("\n")+"\n"});base.push(G.network)}
for(const net of base)for(let r=0;r<10;r++){const N2=JSON.parse(JSON.stringify(net)),kind=r%4,e=rnd(N2.edges.length);
  if(kind===0)N2.edges[e][2]^=1;else if(kind===1){const f=rnd(N2.edges.length);const t=N2.edges[e][1];N2.edges[e][1]=N2.edges[f][1];N2.edges[f][1]=t;if(e===f)N2.edges[e][2]^=1}
  else if(kind===2)N2.edges.pop();else{const v=rnd(N2.types.length);N2.types[v]=N2.types[v]==="B"?"E":"B"}
  const x=ser(N2);if(x===ser(net))continue;t3++;
  // a mutant may coincidentally be another member; check against brute regeneration of its decoded H
  const R=invert(x);if(R.member)acc3++}
log(`Test3 mutants: ${t3}, accepted as members: ${acc3} (any acceptance is certified by exact regeneration)`);
// Test 4: timing on large random proper 3-CNFs (m capped at 3e4: the pinned compile.js itself overflows a JS Set (2^24 entries) between 3e4 and 6e4 clauses)
for(const m of [1e3,3e3,1e4,3e4]){const n=Math.max(3,Math.floor(m/4));const cls=[];
  for(let i=0;i<m;i++){let a,b,c;do{a=1+rnd(n);b=1+rnd(n);c=1+rnd(n)}while(a===b||b===c||a===c);cls.push([a*(rnd(2)?1:-1),b*(rnd(2)?1:-1),c*(rnd(2)?1:-1)])}
  const x=ser(compile({nvars:n,dimacs:`p cnf ${n} ${m}\n`+cls.map(c=>[...c,0].join(" ")).join("\n")+"\n"}).network);
  const t0=process.hrtime.bigint(),R=invert(x),dt=Number(process.hrtime.bigint()-t0)/1e6;
  const ok=R.member&&JSON.stringify(canon(R.H))===JSON.stringify(canon(cls));
  log(`Test4 m=${m} N=${x.length} chars, member=${R.member} canon-match=${ok}, time=${dt.toFixed(0)} ms, ns/char=${(dt*1e6/x.length).toFixed(0)}`)}
fs.writeFileSync(path.join(__dirname,"2026-12-12_1849_compile_inverter_output.txt"),out.join("\n")+"\n");
