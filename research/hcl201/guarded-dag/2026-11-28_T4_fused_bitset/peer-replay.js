// Independent peer import/ablation plus five guarded lanes and spectral candidate heuristic.
// All constraints use original normalized physical port IDs. No peer chart is presumed identical.
function supplement(lib,instance,reg,peer,expectedPeerHash,own){
 const {sha,compile,normalize,project}=lib,g=compile(instance),s=JSON.stringify(g.network)+"\n",hash=sha(s);
 if(hash!==reg.sha256||8*s.length!==reg.N_bits||sha(instance.dimacs)!==reg.source_cnf.sha256||sha(JSON.stringify(g.source_map)+"\n")!==reg.source_map_sha256)throw Error("source auth");
 if(sha(peer.raw)!==expectedPeerHash)throw Error("parent auth");
 const z=JSON.parse(peer.raw),norm=normalize(g.network),p=project(norm.F),vs=[...new Set(p.fs.flatMap(f=>f.vs))].sort((a,b)=>a-b),ix=new Map(vs.map((v,i)=>[v,i])),n=vs.length;
 if(z.instance_id!=="STRICT-EB4-v1:sha256:"+hash||z.original_N_bits!==reg.N_bits)throw Error("parent source identity");
 const gpin=z.internal_guard||z.inner_guard_artifact,gid=z.internal_guard_id||z.inner_guard_id;
 if(JSON.stringify(gpin)!=="[[10,0]]"||gid!==own.gid||sha(JSON.stringify(p.fs)+"\n")!==own.chartHash||sha(JSON.stringify([norm.rep,norm.sign,p.trace])+"\n")!==own.mapHash)throw Error("parent guard or receiver chart identity");
 const guard=[[ix.get(norm.rep[10]),norm.sign[10]]],base=p.fs.map(f=>({v:f.vs.map(v=>ix.get(v)),rows:f.rows.slice(),owners:f.owners}));
 const items=z.forbidden_pairs||z.clauses.map(c=>c.map(l=>[Math.abs(l)-1,l<0?1:0]));
 const cap=3000000;
 function replay(source,omit=-1){
  let fs=base.map(f=>({v:f.v.slice(),rows:f.rows.slice(),owners:f.owners})),maps=new Map(),accepted=[],refused=[],cost={rows:0,arcs:0,rank:0,spectral:0},terminal=false,why=null;
  function tick(k,v=1){cost[k]+=v;if(Object.values(cost).reduce((a,b)=>a+b,0)>cap)throw Error("CAP")}
  function close(pins){let d=Array(n).fill(3);for(const [v,b] of pins){if(v===undefined)throw Error("missing variable");d[v]&=1<<b;if(!d[v])return null}let ch=true;while(ch){ch=false;for(let i=fs.length-1;i>=0;i--){let f=fs[i],live=[];for(const w of f.rows){tick("rows");if(f.v.every((v,j)=>d[v]&(1<<((w>>j)&1))))live.push(w)}if(!live.length)return null;for(let j=0;j<f.v.length;j++){let a=f.v[j],b=live.reduce((t,w)=>t|(1<<((w>>j)&1)),0);if((d[a]&b)!==d[a]){d[a]&=b;ch=true}}}}return d}
  function diagnostics(){// exact affine hull of each fused factor + pins, and binary relation SCC closure.
   const bank=new Map(),adj=Array.from({length:2*n},()=>new Set());let ge=false,empty=false;
   function row(m,b){while(m){tick("rank");let k=m.toString(2).length-1;if(!bank.has(k)){bank.set(k,[m,b]);return}let [x,y]=bank.get(k);m^=x;b^=y}if(b)ge=true}
   function parity(x){let p=0;while(x){p^=1;x&=x-1}return p}
   for(const f of fs){if(!f.rows.length){empty=true;continue}
    // Only exact affine consequences of complete table rows.
    for(let mask=1;mask<2**f.v.length;mask++){let b=parity(mask&f.rows[0]),ok=true;for(const w of f.rows){tick("rank");if(parity(mask&w)!==b){ok=false;break}}if(ok){let m=0n;for(let j=0;j<f.v.length;j++)if(mask&(1<<j))m|=1n<<BigInt(f.v[j]);row(m,b)}}
    if(f.v.length===1){let v=f.v[0];for(let b=0;b<2;b++)if(!f.rows.includes(b))adj[2*v+b].add(2*v+(b^1))}
    if(f.v.length===2){let [a,b]=f.v;for(let w=0;w<4;w++)if(!f.rows.includes(w)){let x=2*a+(w&1),y=2*b+(w>>1);adj[x].add(y^1);adj[y].add(x^1)}}
   }
   for(const [v,b] of guard){row(1n<<BigInt(v),b);adj[2*v+(b^1)].add(2*v+b)}
   const reach=adj.map((_,v)=>{let q=[v],seen=new Set(q);for(let j=0;j<q.length;j++)for(const x of adj[q[j]]){tick("arcs");if(!seen.has(x)){seen.add(x);q.push(x)}}return seen});let scc=false;for(let v=0;v<n;v++)if(reach[2*v].has(2*v+1)&&reach[2*v+1].has(2*v))scc=true;
   return {rank:bank.size,ge,scc,empty};
  }
  // numerical diffusion on dependency graph; used only to propose candidates in a separate lane.
  function spectral(){let W=Array.from({length:n},()=>Array(n).fill(0));for(const f of fs)for(const a of f.v)for(const b of f.v)if(a!==b)W[a][b]++;let x=vs.map(v=>((v*97)%31)-15);for(let i=0;i<8;i++){let y=x.map((v,a)=>{let s=0,t=0;for(let b=0;b<n;b++)if(W[a][b]){tick("spectral");s+=W[a][b];t+=W[a][b]*x[b]}return s?(v+t/s)/2:v});let a=y.reduce((s,x)=>s+x,0)/Math.max(1,n);x=y.map(v=>v-a)}return x}
  let pre,post=[],lastSpec;
  try{pre=close(guard);lastSpec=spectral();for(let i=0;i<source.length;i++){if(i===omit)continue;
    let raw=source[i],pins=raw.map(([port,b])=>[ix.get(norm.rep[port]),b^norm.sign[port]]);
    if(pins.some(x=>x[0]===undefined)){refused.push({i,reason:"not in receiver chart"});continue}
    const map=new Map(pins);if(map.size!==pins.length){refused.push({i,reason:"coincident representatives"});continue}
    if(close([...guard,...pins])!==null){refused.push({i,reason:"no local conflict"});continue}
    pins.sort((a,b)=>a[0]-b[0]);let scope=pins.map(x=>x[0]),w=pins.reduce((s,x,j)=>s+x[1]*2**j,0),key=scope.join(","),rec=maps.get(key);
    if(!rec){rec={i:fs.length,rows:Array.from({length:2**scope.length},(_,i)=>i)};maps.set(key,rec);fs.push({v:scope,rows:rec.rows,owners:[]})}
    rec.rows=rec.rows.filter(v=>v!==w);fs[rec.i].rows=rec.rows;
    accepted.push({i,original:raw,receiver:scope.map(v=>vs[v]),word:w});let d=close(guard),a=diagnostics();lastSpec=spectral();post.push({i,forced:d?d.filter(x=>x!==3).length:null,...a});
    if(d===null||a.ge||a.scc||a.empty){terminal=true;why=d===null?"GAC":a.ge?"GE":a.scc?"SCC":"empty mask";break}
   }
  }catch(e){if(e.message!=="CAP")throw e;why="CAP"}
  return {omit,accepted,refused,terminal,why,cost,preForced:pre?pre.filter(x=>x!==3).length:null,post}
 }
 // Protect independent baseline; imported parent proof is rederived in receiver, not treated as chart isomorphism.
 const all=replay(items),first=replay(items,0),last=replay(items,items.length-1);
 const ownItems=own.runs[2].admissions.map(([a,b,w])=>[[a,w&1],[b,w>>1]]);
 const ownFirst=replay(ownItems,0),ownLast=replay(ownItems,ownItems.length-1);
 return {id:instance.id,peerId:"CERT-v1:sha256:"+expectedPeerHash,guard:own.gid,residual:own.resid,sourceIdentity:hash,all,first,last,ownFirst,ownLast,scope:"independent original-port mapped rederivation, no unchecked cross-chart equivalence"}
}
module.exports={supplement};
