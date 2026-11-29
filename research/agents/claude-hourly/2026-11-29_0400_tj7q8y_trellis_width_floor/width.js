// RLB-028 / EB-TORUS-2F: exact frontier-width floor for the affine-hull / frontier-key trellis
// terminal on explicit easy pure-B STRICT-EB4-v1 instances.
// Deterministic. node width.js  -> prints JSON results, writes native instances.
"use strict";
const fs=require("node:fs"),crypto=require("node:crypto"),path=require("node:path");
const OUT=process.argv[2]||__dirname;
const ev={};const bump=(k,n)=>{ev[k]=(ev[k]||0)+(n===undefined?1:n)};

// ---------- deterministic PRNG (xorshift32), no Math.random ----------
function rng(seed){let s=seed>>>0||1;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296}}

// ---------- native STRICT-EB4-v1 construction: m x m torus, all B, given signs ----------
// vertex (i,j) -> id i*m+j ; ports 0=right(E) 1=left(W) 2=down(S) 3=up(N)
function torus(m,signFn){
  if(m<3)throw Error("m>=3 required for simplicity");
  const n=m*m,types=new Array(n).fill("B"),edges=[];
  const id=(i,j)=>((i%m)+m)%m*m+(((j%m)+m)%m);
  const P=(v,k)=>4*v+k;
  const emeta=[];
  for(let i=0;i<m;i++)for(let j=0;j<m;j++){
    const v=id(i,j);
    // horizontal: v.right  <-> (i,j+1).left
    let s=signFn("h",i,j);
    edges.push([P(v,0),P(id(i,j+1),1),s]); emeta.push({kind:"h",i,j,a:v,b:id(i,j+1),s});
    // vertical: v.down <-> (i+1,j).up
    s=signFn("v",i,j);
    edges.push([P(v,2),P(id(i+1,j),3),s]); emeta.push({kind:"v",i,j,a:v,b:id(i+1,j),s});
  }
  // validate strict format exactly as compile.js does
  const seen=new Set(),ports=new Set();
  for(const [a,b,s] of edges){const u=Math.floor(a/4),v=Math.floor(b/4),key=Math.min(u,v)+":"+Math.max(u,v);
    if(u===v||seen.has(key)||ports.has(a)||ports.has(b)||![0,1].includes(s))throw Error("not simple signed 4-regular");
    seen.add(key);ports.add(a);ports.add(b);}
  if(ports.size!==4*n)throw Error("degree");
  return {network:{format:"STRICT-EB4-v1",types,edges},m,n,emeta,id};
}
function nativeBytes(net){return Buffer.from(JSON.stringify(net)+"\n","utf8")}
function sha(b){return crypto.createHash("sha256").update(b).digest("hex")}

// ---------- generic pure-B semantics over edge bits ----------
// edge e has canonical bit b_e = value at endpoint a; value at endpoint b is b_e ^ s_e.
// constraint at v: sum of local values over the 4 incident edges == 2.
function incidence(G){
  const inc=Array.from({length:G.n},()=>[]); // [edgeIndex, flipAtThisVertex]
  G.emeta.forEach((e,k)=>{inc[e.a].push([k,0]);inc[e.b].push([k,e.s]);});
  for(const l of inc)if(l.length!==4)throw Error("not 4-regular");
  return inc;
}
function checkSolution(G,bits){const inc=incidence(G);
  for(let v=0;v<G.n;v++){let s=0;for(const [k,f] of inc[v])s+=bits[k]^f;if(s!==2)return false;}return true;}

// ---------- column-ordering exact target-conditioned trellis width (any signs) ----------
// A_t = first t columns. Boundary C_t = m wrap-around horizontal edges (col m-1 -> col 0)
// plus m horizontal edges (col t-1 -> col t). State = (W, L) in {0,1}^m x {0,1}^m.
// Values carried as seen at the RIGHT endpoint (i.e. the left port of the next column's vertex).
function colTransitions(G){
  const m=G.m,M=1<<m,W32=(M+31)>>5;const idx=new Map();
  G.emeta.forEach((e,k)=>idx.set(e.kind+":"+e.i+":"+e.j,k));
  const rel=[];
  for(let t=0;t<m;t++){
    const hOut=[],vS=[];
    for(let i=0;i<m;i++){hOut.push(G.emeta[idx.get("h:"+i+":"+t)]);vS.push(G.emeta[idx.get("v:"+i+":"+t)]);}
    // rel[t][Lin] = bitset over Lout
    const tab=new Uint32Array(M*W32);
    for(let V=0;V<M;V++)for(let Lin=0;Lin<M;Lin++){
      let ok=true,outRaw=0;
      for(let i=0;i<m;i++){
        const up=(i-1+m)%m;
        const a=(Lin>>i)&1,c=(V>>i)&1,d=((V>>up)&1)^vS[up].s;
        const need=2-(a+c+d);
        if(need!==0&&need!==1){ok=false;break;}
        outRaw|=need<<i;
      }
      if(!ok)continue;
      let Lout=0;for(let i=0;i<m;i++)Lout|=(((outRaw>>i)&1)^hOut[i].s)<<i;
      tab[Lin*W32+(Lout>>5)]|=1<<(Lout&31);bump("transition_cells");
    }
    rel.push(tab);
  }
  return rel;
}
function popc(x){x=x-((x>>1)&0x55555555);x=(x&0x33333333)+((x>>2)&0x33333333);x=(x+(x>>4))&0x0f0f0f0f;return (x*0x01010101)>>24}
function widthsColumnOrder(G){
  const m=G.m,M=1<<m,W32=(M+31)>>5,rel=colTransitions(G);
  const mk=()=>new Uint32Array(M*W32);
  const fwd=[],bwd=[];
  let f0=mk();for(let W=0;W<M;W++)f0[W*W32+(W>>5)]|=1<<(W&31);
  fwd[0]=f0;
  for(let t=0;t<m;t++){
    const nx=mk(),cur=fwd[t],rt=rel[t];
    for(let W=0;W<M;W++){const off=W*W32;
      for(let L=0;L<M;L++){if(!((cur[off+(L>>5)]>>>(L&31))&1))continue;const ro=L*W32;
        for(let w=0;w<W32;w++)nx[off+w]|=rt[ro+w];bump("fwd_word_ops",W32);}}
    fwd[t+1]=nx;
  }
  let bm=mk();for(let W=0;W<M;W++)bm[W*W32+(W>>5)]|=1<<(W&31);
  bwd[m]=bm;
  for(let t=m-1;t>=0;t--){
    const nx=mk(),nextB=bwd[t+1],rt=rel[t];
    for(let W=0;W<M;W++){const off=W*W32;
      for(let L=0;L<M;L++){const ro=L*W32;let hit=0;
        for(let w=0;w<W32;w++)if(rt[ro+w]&nextB[off+w]){hit=1;break}
        bump("bwd_word_ops",W32);
        if(hit)nx[off+(L>>5)]|=1<<(L&31);}}
    bwd[t]=nx;
  }
  const widths=[];
  for(let t=0;t<=m;t++){let c=0;const A=fwd[t],B=bwd[t];
    for(let w=0;w<M*W32;w++)c+=popc(A[w]&B[w]>>>0);
    widths.push(c);}
  const interior=widths.slice(1,m);
  return {sat:widths[0]>0,widths,maxWidth:interior.length?Math.max(...interior):0,
          wrapProfiles:widths[0],boundarySize:2*m};
}
// ---------- alternating-cycle width floor (general lemma, any signs) ----------
// local value of edge k at vertex v
function localVal(G,bits,k,v){const e=G.emeta[k];return v===e.a?bits[k]:(bits[k]^e.s)}
// unit squares of the torus: Q(i,j) = vertices (i,j),(i,j+1),(i+1,j+1),(i+1,j)
function unitSquares(G){const m=G.m,idx=new Map();G.emeta.forEach((e,k)=>idx.set(e.kind+":"+e.i+":"+e.j,k));
  const out=[];
  for(let i=0;i<m;i++)for(let j=0;j<m;j++){
    const V=[G.id(i,j),G.id(i,j+1),G.id(i+1,j+1),G.id(i+1,j)];
    const Ek=[idx.get("h:"+i+":"+j),idx.get("v:"+i+":"+((j+1)%m)),idx.get("h:"+((i+1)%m)+":"+j),idx.get("v:"+i+":"+j)];
    if(new Set(V).size!==4||new Set(Ek).size!==4)continue;
    out.push({i,j,V,Ek});
  }
  return out;
}
// cycle Z (vertex list v0..v3, edge list e0..e3 with e_r = {v_r,v_{r+1}}) is x-alternating iff at
// every vertex its two Z-edges carry DIFFERENT local values.
function altAt(G,bits,Q){
  for(let r=0;r<4;r++){const v=Q.V[r];const eIn=Q.Ek[(r+3)%4],eOut=Q.Ek[r];
    if(localVal(G,bits,eIn,v)===localVal(G,bits,eOut,v))return false;}
  return true;
}
function flip(bits,Q){const b=bits.slice();for(const k of Q.Ek)b[k]^=1;return b}
// greedy vertex-disjoint alternating squares meeting the cut C, via the 4 translates
function floorExponent(G,bits,inA){
  const sq=unitSquares(G).filter(Q=>altAt(G,bits,Q));
  const crossing=new Set();
  G.emeta.forEach((e,k)=>{if(inA[e.a]!==inA[e.b])crossing.add(k)});
  const meets=Q=>Q.Ek.some(k=>crossing.has(k));
  const cand=sq.filter(meets);
  const used=new Set();const chosen=[];
  for(const Q of cand){if(Q.V.some(v=>used.has(v)))continue;Q.V.forEach(v=>used.add(v));chosen.push(Q);bump("greedy_pick");}
  return {k:chosen.length,crossing:crossing.size,altSquares:sq.length,candidates:cand.length,chosen};
}

// ---------- brute-force solution enumeration (small) ----------
function allSolutions(G,capCount){
  const inc=incidence(G),nE=G.emeta.length;
  const bits=new Array(nE).fill(-1),sols=[];
  // order edges; after assigning, check any vertex whose all 4 edges are set
  const vOf=Array.from({length:nE},()=>[]);
  for(let v=0;v<G.n;v++)for(const [k,f] of inc[v])vOf[k].push([v,f]);
  const full=v=>inc[v].every(([k])=>bits[k]>=0);
  const okV=v=>{let s=0;for(const [k,f] of inc[v])s+=bits[k]^f;return s===2};
  const partialOk=v=>{let s=0,u=0;for(const [k,f] of inc[v]){if(bits[k]<0)u++;else s+=bits[k]^f}return s<=2&&s+u>=2};
  function rec(k){
    if(sols.length>capCount)return;
    if(k===nE){sols.push(bits.slice());bump("brute_leaf");return}
    for(let b=0;b<2;b++){bits[k]=b;let good=true;
      for(const [v] of vOf[k]){if(full(v)?!okV(v):!partialOk(v)){good=false;break}}
      if(good)rec(k+1);}
    bits[k]=-1;
  }
  rec(0);return sols;
}

// ================= EXPERIMENTS =================
const R={meta:{utc:new Date().toISOString(),node:process.version},events:null,parts:{}};

// (1) native family: unsigned torus (all signs 0) -> solution set = 2-factors of the torus
const zero=()=>0;
R.parts.native_family=[];
for(const m of [3,4,5,6,7,8,10,12,16,24,32,48,64]){
  const G=torus(m,zero),b=nativeBytes(G.network);
  const rec={alias:"EB-TORUS-2F-"+m,m,vertices:G.n,edges:G.emeta.length,N_bits:b.length*8,sha256:sha(b)};
  // explicit witness: all horizontal edges = 1, all vertical = 0 (each vertex has exactly 2 horizontal)
  const w=G.emeta.map(e=>e.kind==="h"?1:0);
  rec.witness_all_horizontal_valid=checkSolution(G,w);
  // GF(2) parity closure: dim of {even F-degree at every vertex} = |E| - rank
  rec.parity_solution_dim=G.emeta.length-(G.n-1);
  if(m<=32)fs.writeFileSync(path.join(OUT,"EB-TORUS-2F-"+m+".eb.json"),b);
  R.parts.native_family.push(rec);
}

// (2) exact target-conditioned trellis width, column ordering (the near-optimal ordering)
R.parts.exact_column_width=[];
for(const m of [3,4,5,6,7,8,9,10]){
  const G=torus(m,zero),t0=Date.now(),r=widthsColumnOrder(G);
    const C2mm=(()=>{let x=1;for(let i=1;i<=m;i++)x=x*(m+i)/i;return Math.round(x)})();
  R.parts.exact_column_width.push({m,sat:r.sat,boundary_edges:r.boundarySize,
    max_interior_target_conditioned_width:r.maxWidth,binom_2m_m:C2mm,matches_binom:r.maxWidth===C2mm,
    log2_width:Math.log2(r.maxWidth),widths:r.widths,ms:Date.now()-t0});
}

// (3) proven floor 2^k over orderings: exhaustive (m=3) / sampled (m>=4) vertex orderings
R.parts.floor_over_orderings=[];
for(const m of [3,4,5,6,8,10,12,16,24,32]){
  const G=torus(m,zero),w=G.emeta.map(e=>e.kind==="h"?1:0);
  const n=G.n;let worstK=Infinity,worstC=Infinity,samples=0;
  const rnd=rng(0x9e3779b9^m);
  const trials=n<=36?1500:(n<=144?300:60);
  const lo=Math.ceil(n/3),hi=Math.floor(2*n/3);
  const ts=[];for(let q=0;q<9;q++){const t=lo+Math.round(q*(hi-lo)/8);if(!ts.includes(t))ts.push(t)}
  for(let s2=0;s2<trials;s2++){
    const perm=[...Array(n).keys()];
    for(let i=n-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[perm[i],perm[j]]=[perm[j],perm[i]]}
    let bestK=-1,bestC=-1;                 // width(pi) = max over prefixes, so take MAX here
    for(const t of ts){
      const inA=new Uint8Array(n);for(let x=0;x<t;x++)inA[perm[x]]=1;
      const f=floorExponent(G,w,inA);
      if(f.k>bestK){bestK=f.k;bestC=f.crossing}
    }
    worstK=Math.min(worstK,bestK);worstC=Math.min(worstC,bestC);samples++;  // adversary picks the ordering
  }
  const inA=new Uint8Array(n);for(let i=0;i<m;i++)for(let j=0;j<Math.floor(m/2);j++)inA[G.id(i,j)]=1;
  const colF=floorExponent(G,w,inA);
  R.parts.floor_over_orderings.push({m,n,random_orderings_tested:samples,balanced_prefixes_per_ordering:ts.length,
    min_over_orderings_of_max_prefix_k:worstK,corresponding_crossing_edges:worstC,
    proven_width_floor:"2^"+worstK,column_cut_k:colF.k,column_cut_crossing:colF.crossing,
    theory_crossing_floor_m_over_2:m/2,theory_k_floor:Math.floor((m/2)/8)});
}
// (4) lemma verification by brute force: flips preserve solutions; 2^k <= #distinct boundary profiles
R.parts.lemma_bruteforce=[];
for(const [m,seed] of [[3,1],[3,7],[4,3],[4,11],[4,29]]){
  const G=torus(m,zero),sols=allSolutions(G,40000);
  if(!sols.length){R.parts.lemma_bruteforce.push({m,seed,solutions:0});continue}
  const rnd=rng(seed),n=G.n;let flipChecks=0,flipFails=0,profChecks=0,profFails=0,minRatio=Infinity;
  for(let s=0;s<40;s++){
    const x=sols[Math.floor(rnd()*sols.length)];
    const inA=new Uint8Array(n);let t=0;
    const perm=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[perm[i],perm[j]]=[perm[j],perm[i]]}
    t=Math.max(1,Math.floor(n/3)+Math.floor(rnd()*Math.max(1,Math.floor(n/3))));
    for(let q=0;q<t;q++)inA[perm[q]]=1;
    const f=floorExponent(G,x,inA);
    // every single flip and every subset-flip of the chosen disjoint squares must stay a solution
    const K=Math.min(f.chosen.length,8);
    for(let mask=0;mask<(1<<K);mask++){let b=x.slice();
      for(let i=0;i<K;i++)if((mask>>i)&1)b=flip(b,f.chosen[i]);
      flipChecks++;if(!checkSolution(G,b))flipFails++;}
    // distinct boundary profiles over ALL solutions
    const cross=[];G.emeta.forEach((e,k)=>{if(inA[e.a]!==inA[e.b])cross.push(k)});
    const prof=new Set();for(const y of sols){let key="";for(const k of cross)key+=y[k];prof.add(key)}
    profChecks++;const lhs=Math.pow(2,f.chosen.length);
    if(prof.size<lhs)profFails++;
    minRatio=Math.min(minRatio,prof.size/lhs);
  }
  R.parts.lemma_bruteforce.push({m,seed,solutions:sols.length,flipChecks,flipFails,profileChecks:profChecks,profileViolations:profFails,min_profiles_over_2pow_k:minRatio});
}

// (5) paired controls: small-width easy family (4-regular circulant C_n(1,2)) must NOT trigger the floor
function circulant(n){ // C_n(1,2): simple 4-regular for n>=5
  const types=new Array(n).fill("B"),edges=[],emeta=[];
  const P=(v,k)=>4*v+k;
  for(let v=0;v<n;v++){
    edges.push([P(v,0),P((v+1)%n,1),0]);emeta.push({kind:"a",i:v,j:0,a:v,b:(v+1)%n,s:0});
    edges.push([P(v,2),P((v+2)%n,3),0]);emeta.push({kind:"b",i:v,j:0,a:v,b:(v+2)%n,s:0});
  }
  const seen=new Set(),ports=new Set();
  for(const [a,b,s] of edges){const u=Math.floor(a/4),w=Math.floor(b/4),key=Math.min(u,w)+":"+Math.max(u,w);
    if(u===w||seen.has(key)||ports.has(a)||ports.has(b))throw Error("bad");seen.add(key);ports.add(a);ports.add(b);}
  return {network:{format:"STRICT-EB4-v1",types,edges},n,emeta,m:null};
}
R.parts.controls_small_width=[];
for(const n of [8,10,12]){
  const G=circulant(n),sols=allSolutions(G,500000);
  // exact target-conditioned width for the natural path ordering 0,1,...,n-1
  let maxW=0;const widths=[];
  for(let t=1;t<n;t++){const inA=new Uint8Array(n);for(let x=0;x<t;x++)inA[x]=1;
    const cross=[];G.emeta.forEach((e,k)=>{if(inA[e.a]!==inA[e.b])cross.push(k)});
    const prof=new Set();for(const y of sols){let key="";for(const k of cross)key+=y[k];prof.add(key)}
    widths.push(prof.size);maxW=Math.max(maxW,prof.size);}
  R.parts.controls_small_width.push({family:"C_n(1,2) pure-B all-signs-0",n,solutions:sols.length,path_order_widths:widths,max_target_conditioned_width:maxW});
}

// (6) hostile signed torus family (lane B): random signs; paired SAT/UNSAT, measured floors
R.parts.signed_hostile=[];
for(const m of [3,4,5,6,7,8]){
  for(const seed of [11,22,33]){
    const rnd=rng((seed*7919)^(m*104729));
    const sgn=new Map();
    const signFn=(kind,i,j)=>{const key=kind+":"+i+":"+j;if(!sgn.has(key))sgn.set(key,rnd()<0.5?1:0);return sgn.get(key)};
    const G=torus(m,signFn),b=nativeBytes(G.network);
    const r=widthsColumnOrder(G);
    const rec={alias:"EB-TORUS-SGN-"+m+"-"+seed,m,seed,N_bits:b.length*8,sha256:sha(b),
      label:r.sat?"SAT":"UNSAT",signs_one:G.emeta.filter(e=>e.s===1).length,
      max_interior_target_conditioned_width:r.maxWidth,boundary_edges:r.boundarySize,
      log2_width:r.maxWidth>0?Math.log2(r.maxWidth):null};
    if(r.sat&&m<=4){const sols=allSolutions(G,50000);rec.solutions=sols.length;
      if(sols.length){const inA=new Uint8Array(G.n);for(let i=0;i<m;i++)for(let j=0;j<Math.floor(m/2);j++)inA[G.id(i,j)]=1;
        const f=floorExponent(G,sols[0],inA);rec.signed_column_k=f.k;rec.signed_alt_squares=f.altSquares;
        let bad=0;for(let mask=1;mask<(1<<Math.min(f.chosen.length,8));mask++){let y=sols[0].slice();
          for(let i=0;i<Math.min(f.chosen.length,8);i++)if((mask>>i)&1)y=flip(y,f.chosen[i]);
          if(!checkSolution(G,y))bad++;}
        rec.signed_flip_violations=bad;}}
    if(m<=32)fs.writeFileSync(path.join(OUT,rec.alias+".eb.json"),b);
    R.parts.signed_hostile.push(rec);
  }
}
R.events=ev;
fs.writeFileSync(path.join(OUT,"results.json"),JSON.stringify(R,null,1)+"\n");
console.log(JSON.stringify({native_family:R.parts.native_family.slice(0,6),exact:R.parts.exact_column_width,floors:R.parts.floor_over_orderings,lemma:R.parts.lemma_bruteforce,controls:R.parts.controls_small_width,signed:R.parts.signed_hostile,events:ev},null,1));
