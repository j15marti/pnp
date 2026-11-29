// Fixed-chart full-mask GAC, bitset support kernel and monotone epoch cache.
// Run with pinned checker.js module (compile/normalize/project/sha), exact corpus/registry entries.
// The original rows and physical reconstruction are immutable. Counters are named
// events, NOT a calibrated bit-machine clock. Each arm has one event cap.
function experiment(lib,instance,reg,cap=3000000,spectralMode="spectral"){
 const {compile,normalize,project,sha}=lib; if(sha("abc")!=="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad")throw Error("sha");
 const C=compile(instance),g=C.network,bytes=JSON.stringify(g)+"\n",hash=sha(bytes),N=8*bytes.length,cnf=sha(instance.dimacs),maphash=sha(JSON.stringify(C.source_map)+"\n");
 if(reg&&(hash!==reg.sha256||N!==reg.N_bits||cnf!==reg.source_cnf.sha256||maphash!==reg.source_map_sha256))throw Error("authentication");
 const norm=normalize(g),p=project(norm.F),vs=[...new Set(p.fs.flatMap(f=>f.vs))].sort((a,b)=>a-b),n=vs.length,ix=new Map(vs.map((x,i)=>[x,i]));
 const F=p.fs.map(f=>({v:f.vs.map(x=>ix.get(x)),rows:f.rows.slice(),owners:f.owners.slice()}));
 // independent exhaustive projection replay over complete incident bucket.
 let checkF=norm.F.map(f=>({vs:f.vs.slice(),rows:f.rows.slice(),owners:f.owners.slice()})),projectionAudit=0;
 for(const t of p.trace){
  const parents=checkF.filter(f=>f.vs.includes(t.v)),scope=[...new Set(parents.flatMap(f=>f.vs))].filter(x=>x!==t.v).sort((a,b)=>a-b);
  if(!parents.length||JSON.stringify(scope)!==JSON.stringify(t.vs))throw Error("bad bucket scope");
  const rows=[];for(let w=0;w<2**scope.length;w++){let ok=[];for(let b=0;b<2;b++){
   const vals=new Map(scope.map((v,i)=>[v,(w>>i)&1]));vals.set(t.v,b);
   let good=true;for(const f of parents){projectionAudit++;let word=f.vs.reduce((z,v,i)=>z+vals.get(v)*2**i,0);if(!f.rows.includes(word)){good=false;break}}if(good)ok.push(b)}
   if(ok.length){let j=rows.length;rows.push(w);if(!ok.includes(t.ext[j]))throw Error("bad witness")}
  }
  if(JSON.stringify(rows)!==JSON.stringify(t.rows))throw Error("bad projection");
  checkF=checkF.filter(f=>!f.vs.includes(t.v));if(rows.length!==2**scope.length)checkF.push({vs:scope,rows,owners:t.owners});
 }
 if(JSON.stringify(checkF)!==JSON.stringify(p.fs))throw Error("chart mismatch");
 if(!norm.F.every(f=>f.rows.every(w=>f.rows.includes(w^((1<<f.vs.length)-1)))))throw Error("no gauge");
 const degree=Array(n).fill(0),co=Array.from({length:n},()=>Array(n).fill(0));
 for(const f of F){for(const a of f.v){degree[a]++;for(const b of f.v)if(a!==b)co[a][b]++}}
 const anchor=n?degree.indexOf(Math.max(...degree)):-1,guard=anchor<0?[]:[[anchor,0]];
 const pairs=[];for(let a=0;a<n;a++)for(let b=a+1;b<n;b++)if(a!==anchor&&b!==anchor)pairs.push([a,b]);
 pairs.sort((x,y)=>co[y[0]][y[1]]-co[x[0]][x[1]]||degree[y[0]]+degree[y[1]]-degree[x[0]]-degree[x[1]]||x[0]-y[0]||x[1]-y[1]);
 const candidates=pairs.flatMap(([a,b])=>[0,1,2,3].map(w=>[a,b,w]));
 function counters(){return {events:0,rows:0,bitwords:0,domainReads:0,queue:0,cacheChecks:0,copies:0,probes:0,cacheHits:0,epochSkips:0,maskUpdates:0,spectral:0,psdChecks:0}}
 function charge(st,k,v=1){st[k]+=v;st.events+=v;if(st.events>cap)throw Error("CAP")}
 function pack(f){const m=BigInt(f.rows.length),all=(1n<<m)-1n;const lit=f.v.map(()=>[0n,0n]);f.rows.forEach((w,i)=>{for(let j=0;j<f.v.length;j++)lit[j][(w>>j)&1]|=1n<<BigInt(i)});return {...f,all,lit,words:Math.max(1,Math.ceil(f.rows.length/32))}}
 function pinsD(pins){let d=Array(n).fill(3);for(const [v,b] of pins){d[v]&=1<<b;if(!d[v])return null}return d}
 function support(f,d,st,bit){
  if(bit){let a=f.all;for(let j=0;j<f.v.length;j++){charge(st,"domainReads");let x=d[f.v[j]];if(x!==3){charge(st,"bitwords",f.words);a&=f.lit[j][x===2?1:0]}}
   if(!a)return null;return f.v.map((v,j)=>{let z=0;for(let b=0;b<2;b++){charge(st,"bitwords",f.words);if(a&f.lit[j][b])z|=1<<b}return z});
  }
  let z=f.v.map(()=>0),hit=false;for(const w of f.rows){charge(st,"rows");let ok=true;for(let j=0;j<f.v.length;j++){charge(st,"domainReads");if(!(d[f.v[j]]&(1<<((w>>j)&1)))){ok=false;break}}if(ok){hit=true;for(let j=0;j<f.v.length;j++)z[j]|=1<<((w>>j)&1)}}return hit?z:null
 }
 function propagate(fs,inc,d,st,bit,seed=null){
  if(!d)return null;const Q=seed?Array.from(new Set(seed)):fs.map((_,i)=>i),inQ=new Set(Q);charge(st,"queue",Q.length);
  for(let i=0;i<Q.length;i++){let k=Q[i],f=fs[k];inQ.delete(k);let z=support(f,d,st,bit);if(!z)return null;
   for(let j=0;j<f.v.length;j++){let v=f.v[j],x=d[v]&z[j];if(x!==d[v]){d[v]=x;for(const h of inc[v])if(!inQ.has(h)){Q.push(h);inQ.add(h);charge(st,"queue")}}}
  }return d
 }
 function arm(mode){
  const bit=mode!=="scan",cache=mode==="cached",st=counters(),fs=F.map(pack),inc=Array.from({length:n},()=>[]),deltas=[],masks=new Map(),memo=new Map(),admissions=[];
  fs.forEach((f,i)=>f.v.forEach(v=>inc[v].push(i)));
  let root=null,status="UNKNOWN",first=null,peak=0,earlyForced=0;
  try{
   // Early closure unguarded, then checked global complement gauge.
   let un=propagate(fs,inc,pinsD([]),st,bit);earlyForced=un?un.filter(x=>x!==3).length:null;
   if(!un){status="UNSAT";return {mode,status,st,admissions,first,peak,earlyForced}}
   root=propagate(fs,inc,pinsD(guard),st,bit);
   if(!root){status="UNSAT";return {mode,status,st,admissions,first,peak,earlyForced}}
   for(let epoch=0;epoch<=candidates.length;epoch++){
    // Exact nonnegative integer graph Laplacian is PSD since z^T L z
    // = sum_{a<b} W_ab (z_a-z_b)^2. Diffusion ordering is heuristic only.
    let W=Array.from({length:n},()=>Array(n).fill(0));
    for(const f of fs)for(const a of f.v)for(const b of f.v)if(a!==b){charge(st,"spectral");W[a][b]++}
    for(let a=0;a<n;a++)for(let b=a+1;b<n;b++){charge(st,"psdChecks");if(W[a][b]!==W[b][a]||W[a][b]<0||!Number.isSafeInteger(W[a][b]))throw Error("Laplacian")}
    let u=vs.map(v=>((v*97)%31)-15);
    for(let i=0;i<8;i++){let next=u.map((v,a)=>{let z=0,t=0;for(let b=0;b<n;b++)if(W[a][b]){charge(st,"spectral");z+=W[a][b];t+=W[a][b]*u[b]}return z?(v+t/z)/2:v});let m=next.reduce((s,x)=>s+x,0)/Math.max(1,n);u=next.map(x=>x-m)}
    // Recompute after every checked mask update. Reordering must not change cache identities.
    let ord=candidates.map((c,i)=>[c,i]);
    ord.sort((x,y)=>{charge(st,"spectral");let [a,b]=x[0],[c,d]=y[0];return (spectralMode==="hybrid"?W[c][d]-W[a][b]:0)||Math.abs(u[a]-u[b])-Math.abs(u[c]-u[d])||degree[c]+degree[d]-degree[a]-degree[b]||x[1]-y[1]});

    let progress=false;
    // Singleton closures acquired once per version; meet seeds are exact, not guesses.
    const unary=new Map();
    for(let ci=0;ci<candidates.length;ci++){
     const [a,b,w]=ord[ci][0],cid=ord[ci][1],pa=w&1,pb=w>>1,key=a+","+b;charge(st,"cacheChecks");
     if((masks.get(key)?.mask??15)&(1<<w)){
      if(!(root[a]&(1<<pa))||!(root[b]&(1<<pb))){charge(st,"epochSkips");continue}
      let d=null,hit=false,entry=cache?memo.get(cid):null;
      if(entry){
       // Check ALL changed fused factors against the cached domain, not separate clauses.
       let seed=[];for(let k=entry.epoch;k<deltas.length;k++)seed.push(deltas[k]);
       seed=Array.from(new Set(seed));let stable=true;for(const j of seed){
        let f=fs[j],z=support(f,entry.d,st,bit);charge(st,"cacheChecks");if(!z||z.some((v,i)=>v!==entry.d[f.v[i]])){stable=false;break}}
       if(stable){entry.epoch=deltas.length;charge(st,"cacheHits");hit=true;d=entry.d}
       else{charge(st,"copies",n);d=propagate(fs,inc,entry.d.slice(),st,bit,seed);charge(st,"probes")}
      }else{
       charge(st,"probes");let seed=pinsD([...guard,[a,pa],[b,pb]]);
       // all three arms use same initial root closure; no free oracle.
       if(seed)for(let j=0;j<n;j++){charge(st,"domainReads");seed[j]&=root[j]}
       d=propagate(fs,inc,seed,st,bit)
      }
      if(d){if(cache&&!hit){charge(st,"copies",n);memo.set(cid,{d:d.slice(),epoch:deltas.length});peak=Math.max(peak,memo.size)}continue}
      if(first===null)first={events:st.events,probe:st.probes,pair:[vs[a],vs[b],w]};
      admissions.push([vs[a],vs[b],w]);progress=true;let rec=masks.get(key),mask=(rec?.mask??15)&~(1<<w),f=pack({v:[a,b],rows:[0,1,2,3].filter(z=>mask&(1<<z)),owners:[]});
      if(rec){fs[rec.i]=f;rec.mask=mask;deltas.push(rec.i)}
      else{const i=fs.length;fs.push(f);inc[a].push(i);inc[b].push(i);masks.set(key,{i,mask});deltas.push(i)}
      charge(st,"maskUpdates");charge(st,"copies",n);
      root=propagate(fs,inc,root.slice(),st,bit,[deltas[deltas.length-1]]);
      if(!root){status="UNSAT";return {mode,status,st,admissions,first,peak,earlyForced}}
      break
     }
    }
    if(!progress){status="SATURATION-UNKNOWN";break}
   }
  }catch(e){if(e.message!=="CAP")throw e;status="CAP-UNKNOWN"}
  return {mode,status,st,admissions,first,peak,earlyForced};
 }
 // Independent reverse scanning checker. Uses original table rows, not bitset code or cache.
 function check(run){
  let fs=F.map(f=>({v:f.v.slice(),rows:f.rows.slice()})),masks=new Map(),rowVisits=0,accepted=0;
  function close(pins){let d=pinsD(pins);if(!d)return null;let change=true;while(change){change=false;for(let k=fs.length-1;k>=0;k--){let f=fs[k],r=f.rows.filter(w=>{rowVisits++;return f.v.every((v,j)=>d[v]&(1<<((w>>j)&1)))});if(!r.length)return null;for(let j=0;j<f.v.length;j++){let v=f.v[j],z=d[v]&r.reduce((m,w)=>m|(1<<((w>>j)&1)),0);if(z!==d[v]){d[v]=z;change=true}}}}return d}
  for(const [ap,bp,w] of run.admissions){let a=ix.get(ap),b=ix.get(bp);if(a===undefined||b===undefined||close([...guard,[a,w&1],[b,w>>1]])!==null)throw Error("unverified admission");let key=a+","+b,m=masks.get(key);if(!m){m={i:fs.length,rows:[0,1,2,3]};masks.set(key,m);fs.push({v:[a,b],rows:m.rows})}m.rows=m.rows.filter(x=>x!==w);fs[m.i].rows=m.rows;accepted++}
  let terminal=close(guard)===null;if(run.status==="UNSAT"&&!terminal)throw Error("terminal fails");
  return {accepted,terminal,rowVisits};
 }
 const runs=["cached"].map(arm);for(const r of runs)r.replay=check(r);
 // SAT control: exact branch on projected chart, reverse lift all physical ports.
 let sat=null;if(!reg){const st=counters();let fs=F.map(pack),inc=Array.from({length:n},()=>[]);fs.forEach((f,i)=>f.v.forEach(v=>inc[v].push(i)));
 function dfs(d){d=propagate(fs,inc,d,st,true);if(!d)return null;let v=d.indexOf(3);if(v<0)return d;for(let b=0;b<2;b++){let a=d.slice();a[v]=1<<b;let z=dfs(a);if(z)return z}return null}
 let d=dfs(pinsD(guard));if(d){let vals=new Map(vs.map((v,i)=>[v,d[i]===2?1:0]));for(const t of p.trace.slice().reverse()){let w=t.vs.reduce((a,v,i)=>a|((vals.get(v)||0)<<i),0),j=t.rows.indexOf(w);if(j<0)throw Error("lift");vals.set(t.v,t.ext[j])}
 let port=norm.rep.map((v,i)=>(vals.get(v)||0)^norm.sign[i]);if(!g.edges.every(([a,b,s])=>(port[a]^port[b])===s)||!g.types.every((t,i)=>{let x=port.slice(4*i,4*i+4);return t==="B"?x.reduce((a,b)=>a+b,0)===2:x.every(y=>y===x[0])}))throw Error("physical SAT check");sat={status:"SAT",physicalBits:port.length,witness:port,events:st.events}}}
 const guardArtifact=JSON.stringify(anchor<0?[]:[[vs[anchor],0]])+"\n",iid="STRICT-EB4-v1:sha256:"+hash,gid=anchor<0?"EMPTY":"GUARD-v1:sha256:"+sha(JSON.stringify(["PNP-GUARD-v1",iid,"EB-PORT-PINS-v1",sha(guardArtifact)])+"\n");
 const chart=JSON.stringify(p.fs)+"\n",map=JSON.stringify([norm.rep,norm.sign,p.trace])+"\n",resid="RESIDUAL-v1:sha256:"+sha(JSON.stringify(["PNP-RESIDUAL-v1",iid,gid,"T4-OWNER-TABLES-v1",sha(chart),sha(map)])+"\n");
 return {id:instance.id,hash,N,cnf,maphash,counts:{vertices:g.types.length,edges:g.edges.length,carriers:norm.carriers,rows:norm.F.length,projectedTables:F.length,projectedCarriers:n,eliminations:p.trace.length,normalizationTraversals:norm.traversals,occupancyWords:norm.wordTests,projectionChecks:p.checks,projectionWords:p.tests,projectionAudit},chartHash:sha(chart),mapHash:sha(map),guardArtifact,gid,resid,anchor:anchor<0?null:vs[anchor],candidates:candidates.length,cap,runs,sat}
}
module.exports={experiment};
