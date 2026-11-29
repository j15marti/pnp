"use strict";
// RLB-031 | Affine-cover floor for the exact affine-union frontier.
// Self-contained. Reads ONLY the pinned compiler, pinned corpus, pinned registry and the
// pinned 05:00 coordinator solver (whose affineCover/frontierForget are reused VERBATIM).
//
//   node cover-floor.js <repo-root>
//
// Sections:
//   A  authenticate EB-JOINT-24 and EB-RANDOM-3CNF-40 (full SHA-256 + N bits)
//   B  exhaustive proof-check of Theorem 1/2/3 on F_2 quadrics (w = 4, 6)
//   C  the PINNED production affineCover on quadric factors (w = 2..8) vs the proved optimum
//   D  common-isotropy necessity (Theorem 2 link), exhaustive
//   E  frontier floor measured by the PINNED frontierForget, w = 4..14, with brute-force controls
//   F  fixed-width / growing-N control: the floor is in the boundary width, not in N
const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const ROOT=process.argv[2]||"/home/user/pnp";
const sha=b=>crypto.createHash("sha256").update(b).digest("hex");
const R=p=>fs.readFileSync(path.join(ROOT,p));

// ---------- A. authenticated common-root intake (source only, EMPTY guard, ROOT residual)
const compilerBytes=R("research/coordination/shared-eb-2026-11-27/compile.js");
const compilerSrc=compilerBytes.toString("utf8");
const compile=new Function(compilerSrc.slice(compilerSrc.indexOf("function compile"),compilerSrc.indexOf("function auditLocal"))+"\nreturn compile")();
const corpus=JSON.parse(R("research/coordination/shared-unsat-2026-11-27/benchmarks.json").toString("utf8"));
const registry=JSON.parse(R("research/coordination/shared-eb-2026-11-27/instance-registry-v1.json").toString("utf8"));
const A=[];
for(const id of ["JOINT-24","RANDOM-3CNF-40"]){
 const cnf=corpus.instances.find(z=>z.id===id), reg=registry.instances.find(z=>z.alias==="EB-"+id);
 const g=compile(cnf), bytes=JSON.stringify(g.network)+"\n";
 const h=sha(bytes), N=8*Buffer.byteLength(bytes);
 const ok=(h===reg.sha256 && N===reg.N_bits && sha(cnf.dimacs)===reg.source_cnf.sha256
            && sha(JSON.stringify(g.source_map)+"\n")===reg.source_map_sha256);
 A.push({alias:reg.alias,instance_id:reg.instance_id,sha256:h,N_bits:N,guard:"EMPTY",residual:"ROOT",
   registryMatchExact:ok, vertices:g.network.types.length, edges:g.network.edges.length});
 if(!ok)throw Error("root authentication failed: "+id);
}

// ---------- pinned solver, reused verbatim
const solverPath="research/coordination/2026-11-29_0500_UCAC_review/frontier-forget.js";
const solverBytes=R(solverPath), solverSrc=solverBytes.toString("utf8");
const pinned=solverSrc.slice(solverSrc.indexOf("function parity("),solverSrc.indexOf("function hist(C)"));
const {affineCover,frontierForget}=new Function(pinned+"\nreturn {affineCover,frontierForget};")();

// ---------- quadratic forms over F_2
const Qsplit=(x,m)=>{let s=0;for(let i=0;i<m;i++)s^=((x>>(2*i))&1)&((x>>(2*i+1))&1);return s};
const Qshift=(x,m)=>{let s=0,w=2*m;for(let i=0;i<m;i++)s^=((x>>((2*i+1)%w))&1)&((x>>((2*i+2)%w))&1);return s};
const Bpol=(u,v,m)=>{let s=0;for(let i=0;i<m;i++)s^=(((u>>(2*i))&1)&((v>>(2*i+1))&1))^(((u>>(2*i+1))&1)&((v>>(2*i))&1));return s};
const F1=w=>{const m=w/2,o=[];for(let x=0;x<(1<<w);x++)if(Qsplit(x,m))o.push(x);return o};

// ---------- B. exhaustive proof-check: max affine subspace inside Q^{-1}(1), min exact cover,
//              translation stabilizer. Enumerates every affine subspace of F_2^w (w = 4, 6).
function allSubspaces(w,maxdim){
 const out=[];
 const rec=(basis,startBit)=>{out.push([...basis]);if(basis.length>=maxdim)return;
  const piv=basis.map(b=>31-Math.clz32(b&-b));
  for(let p=startBit;p<w;p++){const free=[];for(let j=p+1;j<w;j++)if(!piv.includes(j))free.push(j);
   for(let msk=0;msk<(1<<free.length);msk++){let row=1<<p;for(let j=0;j<free.length;j++)if((msk>>j)&1)row|=1<<free[j];
    rec(basis.map(b=>(b>>p)&1?b^row:b).concat([row]).sort((a,b)=>(a&-a)-(b&-b)),p+1)}}};
 rec([],0);return out;
}
const spanOf=basis=>{let p=[0];for(const b of basis)p=p.concat(p.map(q=>q^b));return p};
const Bsec=[];
for(const w of [4,6]){
 const m=w/2,F=F1(w),S=new Set(F);
 let maxdim=-1,wit=null,cosetTests=0;
 const allPieces=[];                           // every affine subspace contained in F
 for(const basis of allSubspaces(w,m+1)){
  const V=spanOf(basis);
  let isoFail=0;for(let i=0;i<basis.length;i++)for(let j=i+1;j<basis.length;j++)if(Bpol(basis[i],basis[j],m))isoFail++;
  for(const v of F){cosetTests++;let ok=true;for(const u of V)if(!S.has(v^u)){ok=false;break}
   if(ok){allPieces.push({v,dim:basis.length,pts:V.map(u=>u^v),isotropyViolations:isoFail});
          if(basis.length>maxdim){maxdim=basis.length;wit={anchor:v,basis,isotropyViolations:isoFail}}}}
 }
 // exact minimum cover of F by affine subspaces (branch and bound over maximal pieces)
 const idx=new Map(F.map((v,i)=>[v,i]));
 const masks=[...new Set(allPieces.map(p=>{let b=0n;for(const q of p.pts)b|=1n<<BigInt(idx.get(q));return b.toString()}))].map(BigInt);
 const maximal=masks.filter(a=>!masks.some(b=>b!==a&&(a&b)===a));
 const full=(1n<<BigInt(F.length))-1n;const pc=x=>{let c=0;while(x){c++;x&=x-1n}return c};
 // greedy warm start, then branch and bound with the cardinality lower bound ceil(rem/maxPieceSize)
 const maxPc=Math.max(...maximal.map(pc));
 let cov0=0n,greedy=0;
 while(cov0!==full){let bestMk=null,bestGain=-1;for(const mk of maximal){const g=pc(mk&~cov0);if(g>bestGain){bestGain=g;bestMk=mk}}cov0|=bestMk;greedy++}
 let best=greedy,bbNodes=0;
 (function go(cov,used){bbNodes++;if(cov===full){if(used<best)best=used;return}
  if(used+Math.ceil(pc(full&~cov)/maxPc)>=best)return;
  let e=0;while((cov>>BigInt(e))&1n)e++;
  for(const mk of maximal.filter(x=>(x>>BigInt(e))&1n).sort((a,b)=>pc(b&~cov)-pc(a&~cov)))go(cov|mk,used+1)})(0n,0);
 const stab=[];for(let p=0;p<(1<<w);p++){let ok=true;for(const x of F)if(!S.has(x^p)){ok=false;break}if(ok)stab.push(p)}
 // every piece's direction space must be totally isotropic for the polarization (Theorem 2 link)
 const nonIsotropicPieces=allPieces.filter(p=>p.isotropyViolations>0).length;
 Bsec.push({w,m,sizeF:F.length,predictedSizeF:2**(2*m-1)-2**(m-1),
  maxAffineDimInF:maxdim, provedMaxDim_m_minus_1:m-1, matchesProof:maxdim===m-1,
  exactMinAffineCover:best, provedMinCover_2pow_m_minus_1:2**m-1, matchesProofCover:best===2**m-1,
  affinePiecesInF:allPieces.length, maximalPieces:maximal.length, bbNodes, greedyCover:greedy, cosetTests,
  piecesWithNonIsotropicDirectionSpace:nonIsotropicPieces,
  translationStabilizer:stab, stabilizerIsTrivial:stab.length===1,
  witness:wit});
}

// ---------- C. the PINNED production affineCover on quadric factors
const Csec=[];
for(const w of [2,4,6,8]){
 const m=w/2,rows=F1(w);
 const c=affineCover({v:Array.from({length:w},(_,i)=>i),rows,owners:[0]},w);
 const sizes=c.pieces.map(p=>p.points.length);
 Csec.push({w,m,rowsInF:rows.length,pinnedPieces:c.pieces.length,provedMinCover:2**m-1,
  attainsProvedOptimum:c.pieces.length===2**m-1,
  pieceSizes:[...new Set(sizes)],provedMaxPieceSize:2**(m-1),
  partitionsExactly:sizes.reduce((a,b)=>a+b,0)===rows.length,coverTests:c.tests});
}

// ---------- D. common-isotropy necessity, exhaustive on all affine subspaces (w = 4, 6)
//   claim: A = a+V contained in {q = 1} forces B_q(v,v') = 0 for all v,v' in V.
const Dsec=[];
for(const w of [4,6]){
 const m=w/2,S=new Set(F1(w));let checked=0,violations=0;
 for(const basis of allSubspaces(w,m)){const V=spanOf(basis);
  for(let a=0;a<(1<<w);a++){let inside=true;for(const u of V)if(!S.has(a^u)){inside=false;break}
   if(!inside)continue;
   for(const u of V)for(const u2 of V){checked++;if(Bpol(u,u2,m))violations++}}}
 Dsec.push({w,polarizationChecks:checked,violations,claimHolds:violations===0});
}

// ---------- E. measured frontier floor, PINNED frontierForget. Two quadrics with different
//   pairings on the SAME w coordinates: neither can be processed without leaving all w live,
//   so no reordering escapes the cut and the proved cover floor applies.
const Esec=[];
for(const w of [4,6,8,10,12,14]){
 const m=w/2,r1=[],r2=[];for(let x=0;x<(1<<w);x++){if(Qsplit(x,m))r1.push(x);if(Qshift(x,m))r2.push(x)}
 const v=Array.from({length:w},(_,i)=>i),f=[{v,rows:r1,owners:[0]},{v,rows:r2,owners:[1]}];
 const t0=Date.now(),r=frontierForget(f,w,10000000,1000000000),ms=Date.now()-t0;
 let brute=false,bt=0;for(let x=0;x<(1<<w);x++){bt++;if(Qsplit(x,m)&&Qshift(x,m)){brute=true;break}}
 Esec.push({w,m,status:r.status,bruteForceSAT:brute,agreesWithBruteForce:(brute?"SAT":"UNSAT")===r.status,
  peakLiveSystems:r.peak,provedFloor_2pow_m_minus_1:2**m-1,attainsFloorExactly:r.peak===2**m-1,
  maxBoundary:r.maxBoundary,transitions:r.trans,basisAdds:r.adds,projections:r.projectionCalls,ms,bruteTests:bt});
}
// paired UNSAT controls: Q = 1 and Q = 0 on the same window
const Epair=[];
for(const w of [4,6,8]){
 const m=w/2,r1=[],r0=[];for(let x=0;x<(1<<w);x++)(Qsplit(x,m)?r1:r0).push(x);
 const v=Array.from({length:w},(_,i)=>i),f=[{v,rows:r1,owners:[0]},{v,rows:r0,owners:[1]}];
 for(let i=0;i<w;i++)f.push({v:[i,w+i],rows:[0,3],owners:[2+i]});
 const r=frontierForget(f,2*w,10000000,1000000000);
 Epair.push({w,status:r.status,expected:"UNSAT",agrees:r.status==="UNSAT",peakLiveSystems:r.peak,
   provedFloor:2**m-1,transitions:r.trans});
}

// ---------- F. growing N at fixed width: the floor is in the boundary width, not in N
const Fsec=[];
{const w=8,m=4,r1=[],r2=[];for(let x=0;x<256;x++){if(Qsplit(x,m))r1.push(x);if(Qshift(x,m))r2.push(x)}
 for(const t of [1,2,4,8,16,32,64]){
  const f=[];for(let i=0;i<t;i++){const v=Array.from({length:w},(_,j)=>4*i+j);
   f.push({v,rows:r1,owners:[2*i]});f.push({v,rows:r2,owners:[2*i+1]})}
  const n=4*(t-1)+8,r=frontierForget(f,n,10000000,1000000000);
  Fsec.push({blocks:t,vars:n,factors:f.length,status:r.status,peakLiveSystems:r.peak,
    maxBoundary:r.maxBoundary,transitions:r.trans,basisAdds:r.adds});}}

const allPass =
  A.every(x=>x.registryMatchExact) &&
  Bsec.every(x=>x.matchesProof&&x.matchesProofCover&&x.stabilizerIsTrivial&&x.piecesWithNonIsotropicDirectionSpace===0&&x.sizeF===x.predictedSizeF) &&
  Csec.every(x=>x.attainsProvedOptimum&&x.partitionsExactly) &&
  Dsec.every(x=>x.claimHolds) &&
  Esec.every(x=>x.agreesWithBruteForce&&x.attainsFloorExactly) &&
  Epair.every(x=>x.agrees&&x.peakLiveSystems===x.provedFloor);

console.log(JSON.stringify({
 artifact:"RLB-031 affine-cover floor for the exact affine-union frontier",
 date:"2026-11-29",
 pins:{compiler_sha256:sha(compilerBytes),pinned_solver_path:solverPath,pinned_solver_sha256:sha(solverBytes)},
 A_rootAuthentication:A,
 B_exhaustiveProofCheck:Bsec,
 C_pinnedAffineCoverOnQuadrics:Csec,
 D_commonIsotropyNecessity:Dsec,
 E_measuredFrontierFloor:Esec,
 E_pairedUnsatControls:Epair,
 F_fixedWidthGrowingN:Fsec,
 allChecksPass:allPass
},null,1));
