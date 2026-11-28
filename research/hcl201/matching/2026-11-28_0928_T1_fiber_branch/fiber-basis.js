
function groupAudit(regions){
 let C={regions:0,admitted:0,fullWords:0,admittedWords:0,signatures:0,admittedSignatures:0,fiberWords:0,positiveFibers:0,nonAffineFibers:0,maxGroup:0,rationalOps:0,comparisons:0},records=[];
 function rank(A){let X=A.map(v=>v.map(BigInt)),r=0;for(let j=0;j<(X[0]?.length??0);j++){let k=X.findIndex((a,i)=>i>=r&&a[j]!==0n);if(k<0)continue;[X[r],X[k]]=[X[k],X[r]];for(let i=r+1;i<X.length;i++)if(X[i][j]){let x=X[i][j],y=X[r][j];for(let t=j;t<X[i].length;t++){C.rationalOps++;X[i][t]=y*X[i][t]-x*X[r][t]}}r++;if(r===X.length)break}return r}
 for(let R of regions){C.regions++;let b=R.B.length,Q=R.keys.map(JSON.parse),q0=Q[0],A=Array.from({length:b},(_,i)=>Q[2**i].map((x,j)=>x-q0[j])),g=new Map();
  for(let [i,v] of A.entries()){let s=v.find(x=>x!==0)||0,sign=s<0?-1:1,k=JSON.stringify(v.map(x=>x*sign));if(!g.has(k))g.set(k,{v:v.map(x=>x*sign),members:[]});g.get(k).members.push([i,sign])}
  let groups=[...g.values()],nonzero=groups.filter(q=>q.v.some(Boolean)),rr=rank(nonzero.map(q=>q.v)),ok=rr===nonzero.length;
  // Independent check linear demand law, and equivalence of count-vector and exact demand key.
  let signatures=new Set(R.keys);C.fullWords+=Q.length;C.signatures+=signatures.size;
  let byCount=new Map(),byDemand=new Map();
  for(let w=0;w<Q.length;w++){let d=q0.map((x,j)=>x+A.reduce((s,v,i)=>s+((w>>i)&1)*v[j],0));if(JSON.stringify(d)!==R.keys[w])throw Error("not linear");if(ok){let key=JSON.stringify(nonzero.map(q=>q.members.reduce((s,[i,t])=>s+(((w>>i)&1)^(t<0?1:0)),0)));let v=R.keys[w];C.comparisons++;if(byCount.has(key)&&byCount.get(key)!==v||byDemand.has(v)&&byDemand.get(v)!==key)throw Error("count equivalence");byCount.set(key,v);byDemand.set(v,key)}}
  if(ok){C.admitted++;C.admittedWords+=Q.length;C.admittedSignatures+=byCount.size;let expect=nonzero.reduce((s,q)=>s*(q.members.length+1),1);if(expect!==byCount.size)throw Error("count product");for(let W of R.fibers){let x=W[0],active=nonzero.map(q=>q.members.reduce((s,[i,t])=>s+(((x>>i)&1)^(t<0?1:0)),0));let affine=nonzero.every((q,i)=>active[i]===0||active[i]===q.members.length||q.members.length===2);let directions=groups.filter(q=>!q.v.some(Boolean)).reduce((s,q)=>s+q.members.length,0)+nonzero.filter((q,i)=>q.members.length===2&&active[i]===1).length;let actual=1;for(let [i,q] of nonzero.entries()){let n=q.members.length,k=active[i],v=1;for(let j=1;j<=k;j++)v=v*(n-j+1)/j;actual*=v}actual*=2**groups.filter(q=>!q.v.some(Boolean)).reduce((s,q)=>s+q.members.length,0);if(actual!==W.length)throw Error("fiber size");if(affine&&2**directions!==W.length)throw Error("fiber dimension");C.fiberWords+=W.length;if(affine&&directions)C.positiveFibers++;if(!affine)C.nonAffineFibers++}
  }
  C.maxGroup=Math.max(C.maxGroup,...groups.map(q=>q.members.length));records.push({owners:R.owners,B:R.B,rank:rr,groups,admitted:ok,words:Q.length,signatures:signatures.size});
 }return {C,records}
}

function experimentFiber(compile,corpus,registry){
 if(sha("abc")!=="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad")throw Error("sha");
 const out=[];
 for(const name of ["JOINT-24","RANDOM-3CNF-40","SAT-ONE"]){
  const src=name==="SAT-ONE"?{id:name,nvars:3,dimacs:"p cnf 3 1\n1 2 3 0\n"}:corpus.instances.find(x=>x.id===name);
  const G=compile(src), h={native:sha(J(G.network)),cnf:sha(src.dimacs),map:sha(J(G.source_map))}, N=J(G.network).length*8, reg=registry.instances.find(x=>x.alias==="EB-"+name);
  if(reg&&(h.native!==reg.sha256||h.cnf!==reg.source_cnf.sha256||h.map!==reg.source_map_sha256||N!==reg.N_bits||src.dimacs.length*8!==reg.source_cnf.N_bits))throw Error("auth");
  let ct=fresh(),t=Date.now(),S=study(G.network,ct,10000000,"cache");if(!S.results)throw Error("local cap "+JSON.stringify(S));
  let H=S.H, Hix=new Map(H.map((x,i)=>[x,i])), regions=S.results.map(R=>({B:R.B.map(x=>Hix.get(x)),W:R.W,keys:R.proof.map(q=>q.key),owners:R.owners}));
  const pop=x=>{let p=0;for(;x;x&=x-1)p^=1;return p};
  const hull=(W,b)=>{let es=[];for(let a=1;a<2**b;a++){let r=pop(a&W[0]);if(W.every(w=>pop(a&w)===r))es.push([a,r]);}return es};
  let stat={fibers:0,affineFibers:0,nonAffine:0,positive:0,words:0};
  for(let R of regions){let F=new Map();for(let w of R.W){let k=R.keys[w];if(!F.has(k))F.set(k,[]);F.get(k).push(w)}R.fibers=[...F.values()];for(let W of R.fibers){let E=hull(W,R.B.length),A=0;for(let w=0;w<2**R.B.length;w++)if(E.every(([a,r])=>pop(a&w)===r))A++;stat.fibers++;stat.words+=W.length;if(A===W.length){stat.affineFibers++;if(A>1)stat.positive++}else stat.nonAffine++}}
  let supportHash=sha(J(regions)), group=groupAudit(regions);
  function search(mode){
   let W={nodes:0,ge:0,hull:0,word:0,branches:0,pruned:0,rounds:0,rankMax:0,peakOptions:0},cap=12000000;
   function tick(k,n=1){W[k]+=n;if(W.ge+W.hull+W.word>cap)throw Error("CAP")}
   function add(D,a,r){while(a){tick("ge");let k=a.toString(2).length-1;if(D.has(k)){let [b,s]=D.get(k);a^=b;r^=s}else{D.set(k,[a,r]);return true}}return r===0}
   function parityBig(x){let p=0;for(;x;x&=x-1n)p^=1;return p}
   function solution(D,init=0n,hom=false){let x=init;for(let [k,[a,r]] of [...D].sort((a,b)=>a[0]-b[0])){tick("ge");if(parityBig(a&x)!==(hom?0:r))x^=1n<<BigInt(k)}return x}
   function eqs(R,T){let F=new Map();for(let w of T){let a=w^T[0];while(a){tick("hull");let k=31-Math.clz32(a);if(F.has(k))a^=F.get(k);else{F.set(k,a);break}}}let E=[];for(let k=0;k<R.B.length;k++)if(!F.has(k)){let a=1<<k;for(let [j,v] of [...F].sort((a,b)=>a[0]-b[0])){tick("hull");if(pop(a&v))a^=1<<j}let m=0n;R.B.forEach((v,j)=>{if(a>>j&1)m|=1n<<BigInt(v)});E.push([m,pop(a&T[0])])}return E}
   function proj(x,R){let a=0;R.B.forEach((v,j)=>{if(x>>BigInt(v)&1n)a|=1<<j});return a}
   function close(T){
    while(true){W.rounds++;if(T.some(w=>!w.length))return {bad:true};
     let D=new Map();for(let i=0;i<T.length;i++)for(let [a,r] of eqs(regions[i],T[i]))if(!add(D,a,r))return {bad:true};
     W.rankMax=Math.max(W.rankMax,D.size);
     let x=solution(D),B=[];for(let j=0;j<H.length;j++)if(!D.has(j))B.push(solution(D,1n<<BigInt(j),true));
     let changed=false;
     for(let i=0;i<T.length;i++){let R=regions[i],a=proj(x,R),A=new Set([a]);for(let z of B){let q=proj(z,R);if(q)for(let u of [...A]){tick("word");A.add(u^q)}}let old=T[i];T[i]=old.filter(w=>{tick("word");return A.has(w)});W.pruned+=old.length-T[i].length;if(old.length!==T[i].length)changed=true;if(!T[i].length)return {bad:true}}
     W.peakOptions=Math.max(W.peakOptions,T.reduce((a,b)=>a+b.length,0));if(!changed)return {x,D};
    }
   }
   function rec(T){W.nodes++;let q=close(T);if(q.bad)return {no:true};let bad=[];for(let i=0;i<T.length;i++)if(!T[i].includes(proj(q.x,regions[i])))bad.push(i);
    if(!bad.length)return {yes:q.x.toString(16)};
    let candidates=bad.map(i=>{let R=regions[i],groups=mode==="fiber"?R.fibers.map(f=>f.filter(w=>T[i].includes(w))).filter(f=>f.length):T[i].map(w=>[w]);return {i,groups}}).sort((a,b)=>a.groups.length-b.groups.length||a.i-b.i);
    let {i,groups}=candidates[0];if(groups.length<2&&groups[0].length===T[i].length){groups=T[i].map(w=>[w]);}let children=[];for(let group of groups){W.branches++;let U=T.slice();U[i]=group;let a=rec(U);if(a.yes)return a;children.push({group,proof:a})}return {i,children};
   }
   let t=Date.now(),proof=null,status;try{proof=rec(regions.map(R=>R.W.slice()));status=proof.yes?"SAT":"UNSAT"}catch(e){if(e.message!=="CAP")throw e;status="UNKNOWN"}return {mode,status,W,proof,ms:Date.now()-t};
  }
  // independent proof checker: use bit-level full row-reduction and explicit guarded tests; no shared projected-basis computation
  function audit(P){
   let ct={nodes:0,rows:0,xors:0,checks:0},cap=60000000;
   function consistent(E){
    let A=E.map(([a,b])=>[a,b]),i=0;
    for(let j=0;j<H.length;j++){let k=A.findIndex((q,k)=>k>=i&&(q[0]>>BigInt(j)&1n));if(k<0)continue;[A[i],A[k]]=[A[k],A[i]];for(let k=i+1;k<A.length;k++)if(A[k][0]>>BigInt(j)&1n){ct.xors++;A[k][0]^=A[i][0];A[k][1]^=A[i][1]}i++}
    return !A.some(([a,b])=>a===0n&&b);
   }
   // deduplicate equations and use only independent local generators (verified against every local word).
   function equations(T){let es=new Map();for(let i=0;i<T.length;i++){let R=regions[i],basis=new Map();for(let [a,r] of hull(T[i],R.B.length)){let k=a;while(k){let j=31-Math.clz32(k);if(basis.has(j))k^=basis.get(j);else{basis.set(j,k);let m=0n;R.B.forEach((v,t)=>{if(a>>t&1)m|=1n<<BigInt(v)});es.set(m.toString()+":"+r,[m,r]);break}}}}ct.rows+=es.size;return [...es.values()]}
   function close(T){while(true){if(T.some(x=>!x.length))return null;let E=equations(T);if(!consistent(E))return null;let change=false;
    for(let i=0;i<T.length;i++){let R=regions[i],old=T[i],now=[];for(let w of old){ct.checks++;if(ct.xors+ct.checks>cap)throw Error("AUDIT-CAP");let pins=R.B.map((v,j)=>[1n<<BigInt(v),w>>j&1]);if(consistent(E.concat(pins)))now.push(w)}T[i]=now;if(now.length!==old.length)change=true;if(!now.length)return null}if(!change)return T}}
   function node(P,T){ct.nodes++;T=close(T);if(!T)return true;if(P.no)return false;if(P.yes){let a=BigInt("0x"+P.yes);return T.every((S,i)=>S.includes(regions[i].B.reduce((w,v,j)=>w+Number(a>>BigInt(v)&1n)*2**j,0)))}
    let all=P.children.flatMap(c=>c.group).sort((a,b)=>a-b),actual=T[P.i].slice().sort((a,b)=>a-b);if(J(all)!==J(actual))return false;return P.children.every(c=>{let U=T.slice();U[P.i]=c.group;return node(c.proof,U)})}
   try{return {ok:node(P,regions.map(R=>R.W.slice())),ct}}catch(e){if(e.message==="AUDIT-CAP")return {ok:null,ct};throw e}
  }
  let A=search("singleton"),B=search("fiber");for(let X of [A,B])if(X.proof)X.audit=audit(X.proof);
  let nativeWitness=null;for(let X of [A,B])if(X.status==="SAT"){let w=BigInt("0x"+X.proof.yes),val=new Map(S.forced);H.forEach((x,j)=>val.set(x,Number(w>>BigInt(j)&1n)));S.results.forEach(R=>{let a=R.B.reduce((s,x,j)=>s+(val.get(x)<<j),0);R.low.forEach((x,j)=>val.set(x,R.proof[a].yes[j]))});let bits=S.representatives.map((x,i)=>(val.get(x)||0)^S.signs[i]);let ok=G.network.edges.every(([u,v,s])=>(bits[u]^bits[v])===s)&&G.network.types.every((t,i)=>{let b=bits.slice(4*i,4*i+4);return t==="E"?b.every(x=>x===b[0]):b.reduce((a,b)=>a+b,0)===2});if(!ok)throw Error("native lift");nativeWitness={bits,checks:G.network.edges.length+G.network.types.length}}
  let cnf=null;if(reg){let r=reindex(cnfFactors(src)),E=clauses(r.F),z=solve(E,[],1000000,10000);cnf={status:z.s,work:z.W,proof:z.t,check:z.s==="UNSAT"?check(E,z.t):null}}
  out.push({name,N,h,cnf,ct,localMs:Date.now()-t,stat,supportHash,group,regions,local:S.results,representatives:S.representatives,signs:S.signs,forced:S.forced,H,A,B,nativeWitness,vertices:G.network.types.length,edges:G.network.edges.length});
 }
 return out;
}

// Evaluate after pinned check.js and capacity.js with patch: proof.push({...a,key}); return support records before global search in cache mode (see report).
