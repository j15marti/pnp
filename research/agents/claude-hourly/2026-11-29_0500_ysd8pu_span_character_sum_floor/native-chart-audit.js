"use strict";
// Independent source-only native audit of STRICT-EB4-v1 roots (ROOT residual, EMPTY guard).
// Reads only the pinned compiler bytes and the pinned CNF corpus; authenticates SHA-256 and N
// against the pinned registry; rebuilds the GF(2) chart from the native network alone
// (no source map, no reference label, no peer certificate, no imported rank).
//
// Model:  E vertex -> four port bits equal (one signed carrier per vertex)
//         edge [a,b,s] -> bit(a) XOR bit(b) = s
//         B vertex -> four port bits sum to exactly 2  <=>  e1 = 0  AND  e2 = 1,
//                     e1 = b1+b2+b3+b4, e2 = sum_{k<l} b_k b_l  (weight 0 or 4 gives e2=0)
//
// Pipeline: signed union-find over ports -> carriers; parity rows -> exact RREF over GF(2);
// substitute carriers by affine forms in the free coordinates -> multilinear quadratic rows;
// rank over the monomial basis {1, x_i, x_i x_j}; constant-1 membership (refutation);
// variable-disjoint components with per-component rank.
//
// HARD GATE: every run spot-checks reconstructed assignments against every signed edge, every
// parity row, and a direct evaluation of e2+1 on the real four port bits. Nonzero mismatches
// abort; no rank is reported from an unverified chart.
const fs=require("node:fs"),crypto=require("node:crypto"),path=require("node:path");

function loadCompiler(file){
 const src=fs.readFileSync(file,"utf8");
 const cut=src.indexOf('if(process.argv[2]==="--audit")');
 if(cut<0)throw Error("pinned compiler layout changed");
 const body=src.slice(0,cut)+"\nreturn {compile,auditLocal};\n";
 return {api:new Function("require",body)(require),
         sha256:crypto.createHash("sha256").update(src).digest("hex"),bytes:Buffer.byteLength(src)};
}
const sha256=s=>crypto.createHash("sha256").update(s).digest("hex");

// ---------------- signed union-find over ports ----------------
function buildChart(network){
 const {types,edges}=network,V=types.length,P=4*V;
 const par=new Int32Array(P),off=new Uint8Array(P);
 for(let i=0;i<P;i++)par[i]=i;
 const find=p=>{let r=p,o=0;while(par[r]!==r){o^=off[r];r=par[r];}return [r,o];};
 const union=(a,b,s)=>{const [ra,oa]=find(a),[rb,ob]=find(b);
  if(ra===rb)return (oa^ob)===s;par[rb]=ra;off[rb]=oa^ob^s;return true;};
 let signedContradiction=false,unions=0;
 for(let v=0;v<V;v++)if(types[v]==="E")for(let i=1;i<4;i++){unions++;if(!union(4*v,4*v+i,0))signedContradiction=true;}
 for(const [a,b,s] of edges){unions++;if(!union(a,b,s))signedContradiction=true;}
 const varOf=new Map();let nv=0;const forms=new Array(P);
 for(let p=0;p<P;p++){const [r,o]=find(p);let id=varOf.get(r);
  if(id===undefined){id=nv++;varOf.set(r,id);}forms[p]=[id,o];}
 const bVerts=[];for(let v=0;v<V;v++)if(types[v]==="B")bVerts.push(v);
 return {forms,carriers:nv,bVerts,edges,types,unions,signedContradiction};
}

// ---------------- exact GF(2) RREF on the parity rows ----------------
// Row encoding: BigInt, bits 0..C-1 carrier coefficients, bit C the right-hand side.
function affineChart(ch){
 const C=ch.carriers;
 const low=x=>{let i=0;while(((x>>BigInt(i))&1n)===0n)i++;return i;};
 const pivot=new Map();let rank=0,inconsistent=false,ops=0;
 for(const v of ch.bVerts){
  let row=0n,c=0;
  for(let k=0;k<4;k++){const [id,o]=ch.forms[4*v+k];row^=(1n<<BigInt(id));c^=o;}
  if(c)row|=(1n<<BigInt(C));                     // sum of carriers = sum of offsets
  while(row!==0n){
   const f=low(row);
   if(f===C){inconsistent=true;break;}           // 0 = 1
   const q=pivot.get(f);
   if(q===undefined){pivot.set(f,row);rank++;break;}
   row^=q;ops++;
  }
 }
 // reduced row echelon: pivot columns in DESCENDING order, clear higher pivot columns
 const keys=[...pivot.keys()].sort((a,b)=>b-a);
 for(const k of keys){
  let r=pivot.get(k);
  for(const k2 of keys){
   if(k2<=k)continue;
   if(((r>>BigInt(k2))&1n)===1n){r^=pivot.get(k2);ops++;}
  }
  pivot.set(k,r);
 }
 const isPivot=new Uint8Array(C);for(const k of pivot.keys())isPivot[k]=1;
 const freeVars=[];for(let i=0;i<C;i++)if(!isPivot[i])freeVars.push(i);
 const fi=new Map();freeVars.forEach((v,i)=>fi.set(v,i));
 const form=new Array(C);
 for(let i=0;i<C;i++){
  if(!isPivot[i]){form[i]={lin:[fi.get(i)],c:0};continue;}
  const r=pivot.get(i),lin=[];
  for(const fv of freeVars)if(((r>>BigInt(fv))&1n)===1n)lin.push(fi.get(fv));
  form[i]={lin,c:Number((r>>BigInt(C))&1n)};     // x_i = sum(free) + rhs
 }
 return {rank,inconsistent,n:freeVars.length,form,ops};
}

// ---------------- quadratic rows in the free coordinates ----------------
function quadraticRows(ch,aff){
 const n=aff.n,dim=1+n+n*(n-1)/2;
 const mono=(i,j)=>{if(i===j)return 1+i;
  const a=Math.min(i,j),b=Math.max(i,j);return 1+n+(a*(2*n-a-1))/2+(b-a-1);};
 const decode=m=>{if(m===0)return null;if(m<=n)return [m-1];
  let idx=m-1-n,a=0;while(idx>=n-1-a){idx-=(n-1-a);a++;}return [a,a+1+idx];};
 const rows=[],supports=[];let terms=0;
 for(const v of ch.bVerts){
  const A=[0,1,2,3].map(k=>{const [id,o]=ch.forms[4*v+k];const f=aff.form[id];return {lin:f.lin,c:f.c^o};});
  const set=new Set([0]);                       // "= 1" moved to the left-hand side
  const tog=x=>{if(set.has(x))set.delete(x);else set.add(x);};
  for(let k=0;k<4;k++)for(let l=k+1;l<4;l++){
   const X=A[k],Y=A[l];
   for(const i of X.lin)for(const j of Y.lin){tog(mono(i,j));terms++;}
   if(Y.c)for(const i of X.lin){tog(1+i);terms++;}
   if(X.c)for(const j of Y.lin){tog(1+j);terms++;}
   if(X.c&&Y.c){tog(0);terms++;}
  }
  const sup=new Set();for(let k=0;k<4;k++)for(const i of A[k].lin)sup.add(i);
  rows.push(set);supports.push(sup);
 }
 return {rows,supports,dim,n,mono,decode,terms};
}

function echelon(rows,takeMax){
 const pivot=new Map();let rank=0,xors=0;
 const key=s=>{let best=null;for(const x of s)if(best===null||(takeMax?x>best:x<best))best=x;return best;};
 for(const r0 of rows){
  let cur=new Set(r0);
  for(;;){
   const f=key(cur);
   if(f===null)break;
   const q=pivot.get(f);
   if(q===undefined){pivot.set(f,cur);rank++;break;}
   for(const x of q){if(cur.has(x))cur.delete(x);else cur.add(x);}
   xors++;
  }
 }
 return {rank,xors,pivot};
}
// is the pure constant 1 in the row space?  (an unconditional refutation certificate)
function constantOneInSpan(rows){
 const {pivot}=echelon(rows,true);              // pivot on the LARGEST monomial index
 let cur=new Set([0]);
 for(;;){
  let best=null;for(const x of cur)if(best===null||x>best)best=x;
  if(best===null)return true;
  const q=pivot.get(best);
  if(q===undefined)return false;
  for(const x of q){if(cur.has(x))cur.delete(x);else cur.add(x);}
 }
}
function componentSplit(supports,n){
 const par=new Int32Array(n);for(let i=0;i<n;i++)par[i]=i;
 const find=x=>{while(par[x]!==x){par[x]=par[par[x]];x=par[x];}return x;};
 for(const s of supports){const a=[...s];for(let i=1;i<a.length;i++){const ra=find(a[0]),rb=find(a[i]);if(ra!==rb)par[rb]=ra;}}
 const size=new Map();for(let i=0;i<n;i++){const r=find(i);size.set(r,(size.get(r)||0)+1);}
 return {find,size};
}

// ---------------- verification gate ----------------
function verify(ch,aff,qr,trials){
 let s=20261129>>>0;const bit=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return (s>>>31)&1;};
 const res={trials,edgeChecks:0,parityChecks:0,quadChecks:0,edgeMismatch:0,parityMismatch:0,quadMismatch:0};
 for(let t=0;t<trials;t++){
  const x=new Uint8Array(aff.n);for(let i=0;i<aff.n;i++)x[i]=bit();
  const carrier=new Uint8Array(ch.carriers);
  for(let i=0;i<ch.carriers;i++){const f=aff.form[i];let v=f.c;for(const j of f.lin)v^=x[j];carrier[i]=v;}
  for(const [a,b,sg] of ch.edges){
   const [ia,oa]=ch.forms[a],[ib,ob]=ch.forms[b];res.edgeChecks++;
   if((((carrier[ia]^oa)^(carrier[ib]^ob))&1)!==sg)res.edgeMismatch++;
  }
  ch.bVerts.forEach((v,ri)=>{
   const b=[0,1,2,3].map(k=>{const [id,o]=ch.forms[4*v+k];return carrier[id]^o;});
   res.parityChecks++;
   if(((b[0]^b[1]^b[2]^b[3])&1)!==0)res.parityMismatch++;
   let e2=0;for(let k=0;k<4;k++)for(let l=k+1;l<4;l++)e2^=b[k]&b[l];
   let via=0;
   for(const m of qr.rows[ri]){
    const d=qr.decode(m);
    if(d===null){via^=1;continue;}
    via^=d.length===1?x[d[0]]:(x[d[0]]&x[d[1]]);
   }
   res.quadChecks++;
   if(via!==(e2^1))res.quadMismatch++;
  });
 }
 res.pass=(res.edgeMismatch===0&&res.parityMismatch===0&&res.quadMismatch===0);
 return res;
}

function run(root){
 const cPath=path.join(root,"research/coordination/shared-eb-2026-11-27/compile.js");
 const comp=loadCompiler(cPath);
 const selfTest={empty:sha256(""),abc:sha256("abc")};
 selfTest.pass=selfTest.empty==="e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
   &&selfTest.abc==="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad";
 const corpus=JSON.parse(fs.readFileSync(path.join(root,"research/coordination/shared-unsat-2026-11-27/benchmarks.json"),"utf8"));
 const registry=JSON.parse(fs.readFileSync(path.join(root,"research/coordination/shared-eb-2026-11-27/instance-registry-v1.json"),"utf8"));
 const out={sha256SelfTest:selfTest,compiler:{sha256:comp.sha256,bytes:comp.bytes},
            compilerLocalAudit:comp.api.auditLocal(),instances:[]};
 for(const alias of ["EB-JOINT-24","EB-RANDOM-3CNF-40"]){
  const reg=registry.instances.find(z=>z.alias===alias);
  const inst=corpus.instances.find(z=>z.id===reg.source_cnf.alias);
  if(!reg||!inst){out.instances.push({alias,error:"registry or corpus entry missing"});continue;}
  const G=comp.api.compile(inst),bytes=JSON.stringify(G.network)+"\n";
  const rec={alias,sourceCnf:reg.source_cnf.alias,sha256:sha256(bytes),N_bits:bytes.length*8,
   registrySha256:reg.sha256,registryN:reg.N_bits};
  rec.authenticated=(rec.sha256===reg.sha256&&rec.N_bits===reg.N_bits);
  const ch=buildChart(G.network);
  const aff=affineChart(ch);
  const qr=quadraticRows(ch,aff);
  rec.chart={vertices:ch.types.length,eVertices:ch.types.filter(t=>t==="E").length,bVertices:ch.bVerts.length,
   edges:ch.edges.length,signedContradiction:ch.signedContradiction,carriers:ch.carriers,
   parityRank:aff.rank,parityInconsistent:aff.inconsistent,freeDimension:aff.n,
   quadraticRows:qr.rows.length,monomialBasisDim:qr.dim};
  rec.verification=verify(ch,aff,qr,8);
  if(!rec.verification.pass){rec.aborted="chart verification failed; no rank reported";out.instances.push(rec);continue;}
  const fwd=echelon(qr.rows,false),rev=echelon(qr.rows,true);
  const {find,size}=componentSplit(qr.supports,qr.n);
  const byComp=new Map();
  qr.rows.forEach((r,i)=>{const s=[...qr.supports[i]],k=s.length?find(s[0]):-1;
   if(!byComp.has(k))byComp.set(k,[]);byComp.get(k).push(r);});
  const comps=[...byComp.entries()].map(([k,rs])=>({vars:size.get(k)||0,rows:rs.length,rank:echelon(rs,false).rank}))
   .sort((a,b)=>b.rank-a.rank);
  rec.rank={minPivot:fwd.rank,maxPivot:rev.rank,agrees:fwd.rank===rev.rank};
  rec.refutation={constantOneInRowSpace:constantOneInSpan(qr.rows)};
  rec.components={count:comps.length,maxRank:comps.length?comps[0].rank:0,top:comps.slice(0,5)};
  rec.spanModelCost={dualCharacterSums:"2^"+rec.components.maxRank,
   exhaustiveFreeDimension:"2^"+aff.n,
   dualDominatedByExhaustive:rec.components.maxRank>aff.n,
   exponentGap:rec.components.maxRank-aff.n,
   bestKnownMQ_Dinur2021:"2^"+(0.6943*aff.n).toFixed(1)};
  rec.counters={unions:ch.unions,parityOps:aff.ops,substitutionTerms:qr.terms,
   rankXorsMinPivot:fwd.xors,rankXorsMaxPivot:rev.xors};
  out.instances.push(rec);
 }
 return out;
}
module.exports={run};
if(require.main===module)console.log(JSON.stringify(run(process.argv[2]||"."),null,2));
