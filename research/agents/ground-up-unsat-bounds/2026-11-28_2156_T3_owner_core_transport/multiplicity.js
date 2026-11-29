
function sha(s){
 let ps=[],K=[],H=[];for(let n=2;ps.length<64;n++){if(ps.every(p=>n%p)){ps.push(n);K.push((Math.pow(n,1/3)%1*4294967296)>>>0);if(H.length<8)H.push((Math.sqrt(n)%1*4294967296)>>>0)}}
 const rot=(x,n)=>(x>>>n)|(x<<(32-n));let len=s.length, pad=(64-((len+9)%64))%64;s+="\x80"+"\x00".repeat(pad);let b=len*8;for(let i=7;i>=0;i--)s+=String.fromCharCode(Math.floor(b/256**i)%256);
 const W=new Uint32Array(64);for(let i=0;i<s.length;i+=64){for(let j=0;j<16;j++){let p=i+4*j;W[j]=(s.charCodeAt(p)<<24)|(s.charCodeAt(p+1)<<16)|(s.charCodeAt(p+2)<<8)|s.charCodeAt(p+3)}
 for(let j=16;j<64;j++){let x=W[j-15],y=W[j-2];W[j]=(W[j-16]+(rot(x,7)^rot(x,18)^(x>>>3))+W[j-7]+(rot(y,17)^rot(y,19)^(y>>>10)))>>>0}
 let [a,c,d,e,f,g,h,k]=H;for(let j=0;j<64;j++){let t=(k+(rot(f,6)^rot(f,11)^rot(f,25))+((f&g)^(~f&h))+K[j]+W[j])>>>0;let u=((rot(a,2)^rot(a,13)^rot(a,22))+((a&c)^(a&d)^(c&d)))>>>0;k=h;h=g;g=f;f=(e+t)>>>0;e=d;d=c;c=a;a=(t+u)>>>0}H=H.map((x,j)=>(x+[a,c,d,e,f,g,h,k][j])>>>0)}
 return H.map(x=>x.toString(16).padStart(8,"0")).join("")
}
function normalize(G){
 let n=4*G.types.length,P=Int32Array.from({length:n},(_,i)=>i),S=new Uint8Array(n),sz=new Int32Array(n).fill(1),unions=0;
 function find(i){let s=0;while(P[i]!==i){s^=S[i];i=P[i]}return [i,s]}
 function join(a,b,s){let [u,x]=find(a),[v,y]=find(b);unions++;if(u===v){if((x^y)!==s)throw Error("parity contradiction");return}if(sz[u]<sz[v])[u,v]=[v,u];P[v]=u;S[v]=x^y^s;sz[u]+=sz[v]}
 G.edges.forEach(([a,b,s])=>join(a,b,s));G.types.forEach((t,i)=>{if(t==="E")for(let j=1;j<4;j++)join(4*i,4*i+j,0)});
 let map=new Map(),ports=Array.from({length:n},(_,i)=>{let [r,s]=find(i);if(!map.has(r))map.set(r,map.size);return [map.get(r),s]});
 let rs=[],dedup=new Map();G.types.forEach((t,i)=>{if(t!=="B")return;let p=ports.slice(4*i,4*i+4),vs=[...new Set(p.map(x=>x[0]))].sort((a,b)=>a-b),words=[];for(let w=0;w<2**vs.length;w++)if(p.reduce((a,[v,s])=>a+(((w>>vs.indexOf(v))&1)^s),0)===2)words.push(w);
 let key=vs.join(",")+":"+words.join(",");if(dedup.has(key)){dedup.get(key).owners.push(i);return}let r={id:rs.length,vs,words,owners:[i]};rs.push(r);dedup.set(key,r)});
 return {rs,ports,n:map.size,unions}
}
function project(rows,n,width=6){
 let live=new Map(rows.map(r=>[r.id,r])),inc=Array.from({length:n},()=>new Set());for(let r of rows)for(let v of r.vs)inc[v].add(r.id);
 let queue=Array.from({length:n},(_,i)=>i),pending=new Set(queue),next=rows.reduce((m,r)=>Math.max(m,r.id+1),0),ops=0,checks=0,incidence=0,events=0,records=[];
 function requeue(v){if(!pending.has(v)){queue.push(v);pending.add(v)}}
 for(let qi=0;qi<queue.length;qi++){let v=queue[qi];pending.delete(v);let ps=[...inc[v]].map(id=>live.get(id));incidence+=ps.length;if(!ps.length)continue;let all=[...new Set(ps.flatMap(r=>r.vs))].sort((a,b)=>a-b);if(all.length>width)continue;let vs=all.filter(x=>x!==v),words=[],lift=[];
 function value(r,w,b){let z=0;for(let j=0;j<r.vs.length;j++){let x=r.vs[j];z|=(x===v?b:((w>>vs.indexOf(x))&1))<<j}return z}
 for(let w=0;w<2**vs.length;w++){for(let b=0;b<2;b++){let ok=true;for(let r of ps){ops++;if(!r.words.includes(value(r,w,b))){ok=false;break}}if(ok){words.push(w);lift.push(b);break}}}
 // independent reverse full-union enumeration, with explicit assignment map
 let actual=new Set();for(let w=0;w<2**all.length;w++){let a=new Map(all.map((x,j)=>[x,(w>>j)&1])),ok=true;for(let r of [...ps].reverse()){checks++;let z=r.vs.reduce((z,x,j)=>z+(a.get(x)<<j),0);if(!r.words.includes(z)){ok=false;break}}if(ok)actual.add(vs.reduce((z,x,j)=>z+(a.get(x)<<j),0))}
 if([...actual].sort((a,b)=>a-b).join(",")!==words.join(","))throw Error("projection mismatch");
 let r={id:next++,vs,words,owners:ps.flatMap(x=>x.owners),parents:ps.map(x=>x.id),v,lift};records.push(r);events++;
 for(let p of ps){live.delete(p.id);for(let x of p.vs){inc[x].delete(p.id);requeue(x)}}live.set(r.id,r);for(let x of vs){inc[x].add(r.id);requeue(x)}
 }
 return {rows:[...live.values()].sort((a,b)=>a.id-b.id),records,ops,checks,incidence,events,queueEvents:queue.length}
}
function solve(rows,n,cap=4000000,reverse=false,proof=null){
 let visits=0,nodes=0,used=new Set(),unknown=false,order=reverse?[...rows].reverse():rows;
 function closure(a){
 let changed=true;while(changed){changed=false;for(let r of order){let mask0=0,mask1=0,hit=0;
 for(let w of r.words){if(++visits>cap){unknown=true;return 0}let ok=true;for(let j=0;j<r.vs.length;j++)if(a[r.vs[j]]>=0&&a[r.vs[j]]!==((w>>j)&1)){ok=false;break}if(ok){hit++;mask1|=w;mask0|=(~w)&((1<<r.vs.length)-1)}}
 if(!hit){used.add(r.id);return -1}for(let j=0;j<r.vs.length;j++){let v=r.vs[j];if(a[v]<0&&(!((mask0>>j)&1)||!((mask1>>j)&1))){a[v]=(mask1>>j)&1;changed=true;used.add(r.id)}}
 }}return 1}
 function rec(a,p){nodes++;let c=closure(a);if(c===0)return {kind:"UNKNOWN"};if(c===-1){if(reverse&&p!==0&&(!Array.isArray(p)))throw Error("bad proof");return {kind:"UNSAT",tree:0}}
 if(reverse&&p===0)throw Error("leaf not contradicted");
 let score=new Map();for(let r of rows)for(let v of r.vs)if(a[v]<0)score.set(v,(score.get(v)||0)+1);
 if(!score.size){if(reverse)throw Error("proof reaches SAT");return {kind:"SAT",a:Array.from(a,x=>x<0?0:x)}}
 let v=reverse?p[0]:[...score].sort((a,b)=>b[1]-a[1]||a[0]-b[0])[0][0];
 if(reverse&&!Array.isArray(p))throw Error("missing branch");
 let results=[];for(let b=0;b<2;b++){let t=a.slice();if(t[v]>=0&&t[v]!==b){results.push({kind:"UNSAT",tree:0});continue}t[v]=b;let z=rec(t,reverse?p[b+1]:null);if(z.kind!=="UNSAT")return z;results.push(z)}return {kind:"UNSAT",tree:[v,results[0].tree,results[1].tree]}
 }
 let z=rec(new Int8Array(n).fill(-1),proof);return {...z,visits,nodes,used:[...used].sort((a,b)=>a-b)}
}
function lift(G,normal,proj,selected,a){
 let R=new Map([...normal.rs,...proj.records].map(r=>[r.id,r])),owners=new Set(),x=a.slice();
 function walk(r){if(!r.parents){r.owners.forEach(i=>owners.add(i));return}let w=r.vs.reduce((z,v,j)=>z+(x[v]<<j),0),i=r.words.indexOf(w);if(i<0)throw Error("lift absent");x[r.v]=r.lift[i];r.parents.forEach(id=>walk(R.get(id)))}
 selected.forEach(walk);let p=normal.ports.map(([v,s])=>x[v]^s),checks=0,violations=[];G.edges.forEach(([a,b,s])=>{checks++;if((p[a]^p[b])!==s)throw Error("edge lift")});G.types.forEach((t,i)=>{let a=p.slice(4*i,4*i+4);checks++;if(t==="E"&&!a.every(x=>x===a[0]))throw Error("E lift");if(t==="B"&&a.reduce((x,y)=>x+y,0)!==2){if(owners.has(i))throw Error("B lift");violations.push(i)}});
 return {checks,owners:owners.size,violations,portHash:sha(p.join("")),carriers:x}
}
function cnfTables(inst){let cs=inst.dimacs.trimEnd().split("\n").slice(1).map(s=>s.split(/\s+/).map(Number).slice(0,-1));return cs.map((c,id)=>{let vs=[...new Set(c.map(x=>Math.abs(x)-1))].sort((a,b)=>a-b),words=[];for(let w=0;w<2**vs.length;w++)if(c.some(l=>((w>>vs.indexOf(Math.abs(l)-1))&1)===Number(l>0)))words.push(w);return {id,vs,words}})}
function feedback(inst){let cs=inst.dimacs.trimEnd().split("\n").slice(1).map(s=>s.split(/\s+/).map(Number).slice(0,-1));let out=[];for(let mode=0;mode<3;mode++){let a=new Uint8Array(inst.nvars),visits=0,moves=0;
 function evalA(a){let u=0,z=0;for(let c of cs){let k=0,s=0;for(let l of c){visits++;if(a[Math.abs(l)-1]===Number(l>0)){k++;s+=Math.sign(l)}}if(!k)u++;else if(s%3===0)z++}return [u,z]}
 let q=evalA(a);while(q[0]){let best=null;for(let v=0;v<a.length;v++){a[v]^=1;let r=evalA(a);a[v]^=1;if(r[0]<q[0]&&(!best||r[0]<best.r[0]||(mode===2&&r[0]===best.r[0]&&r[1]<best.r[1])))best={v,r}}if(!best)break;a[best.v]^=1;q=best.r;moves++}out.push({mode,moves,violated:q[0],literalVisits:visits})}return out}
function runOne(inst,compile,expected){
 let G=compile(inst).network,raw=JSON.stringify(G)+"\n",hash=sha(raw),cnfHash=sha(inst.dimacs),N=raw.length*8;
 if(expected&&(expected.sha256!==hash||expected.N_bits!==N||expected.source_cnf.sha256!==cnfHash||expected.source_cnf.N_bits!==inst.dimacs.length*8))throw Error("authentication mismatch "+inst.id);
 let normal=normalize(G),pr=project(normal.rs,normal.n),z=solve(pr.rows,normal.n),replay=null,subset=null,prefix=null,fullLift=null;
 if(z.kind==="UNSAT"){
 replay=solve(pr.rows,normal.n,8000000,true,z.tree);if(replay.kind!=="UNSAT")throw Error("replay");
 let keep=new Set(z.used),sel=pr.rows.filter(r=>keep.has(r.id)),q=solve(sel,normal.n,8000000,true,z.tree);if(q.kind!=="UNSAT")throw Error("support replay");
 subset={tables:sel.length,owners:sel.flatMap(r=>r.owners).sort((a,b)=>a-b),rowIDs:sel.map(r=>r.id),visits:q.visits};
 // Find first infeasible prefix of the checked support order (not necessarily minimum core).
 let lo=0,hi=sel.length,tries=[],lastSat=Array(normal.n).fill(0),lastNo={tree:z.tree,visits:q.visits};
 while(hi-lo>1){let m=(lo+hi)>>1,r=solve(sel.slice(0,m),normal.n,4000000);tries.push({m,kind:r.kind,nodes:r.nodes,visits:r.visits});if(r.kind==="UNKNOWN")break;if(r.kind==="SAT"){lo=m;lastSat=r.a}else{let check=solve(sel.slice(0,m),normal.n,8000000,true,r.tree);if(check.kind!=="UNSAT")throw Error("prefix replay");tries[tries.length-1].check=check.visits;hi=m;lastNo=r}}
 let satLift=lift(G,normal,pr,sel.slice(0,lo),lastSat);
 prefix={lo,hi,tries,satLift,unsatOwners:sel.slice(0,hi).flatMap(r=>r.owners).sort((a,b)=>a-b),unsatTree:lastNo.tree};
 }else if(z.kind==="SAT"){fullLift=lift(G,normal,pr,pr.rows,z.a);if(fullLift.violations.length)throw Error("full SAT lift")}
 let cnf=solve(cnfTables(inst),inst.nvars);let cnfCheck=cnf.kind==="UNSAT"?solve(cnfTables(inst),inst.nvars,8000000,true,cnf.tree):null;
 return {id:inst.id,hash,N,cnfHash,cnfN:inst.dimacs.length*8,vertices:G.types.length,originalB:G.types.filter(t=>t==="B").length,normalRows:normal.rs.length,carriers:normal.n,unions:normal.unions,project:{rows:pr.rows.length,events:pr.events,ops:pr.ops,checks:pr.checks,incidence:pr.incidence,queueEvents:pr.queueEvents,active: new Set(pr.rows.flatMap(r=>r.vs)).size},root:z,replay,subset,prefix,fullLift,cnf,cnfCheck,feedback:feedback(inst)}
}
function ring(n,flip){let clauses=[];for(let i=1;i<=n;i++){let j=i%n+1,s=(i===n&&flip)?-1:1;clauses.push([-i,s*j],[i,-s*j])}return {id:"RING-"+n+"-"+flip,nvars:n,dimacs:"p cnf "+n+" "+clauses.length+"\n"+clauses.map(c=>c.join(" ")+" 0\n").join("")}}
function execute(compiler,corpus,registry){if(sha("")!=="e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"||sha("abc")!=="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad")throw Error("SHA self-test");
 let compile=new Function(compiler.slice(compiler.indexOf("function compile("),compiler.indexOf("function auditLocal("))+";return compile")(),out=[];
 for(let id of ["JOINT-24","RANDOM-3CNF-40"]){let inst=corpus.instances.find(x=>x.id===id),ex=registry.instances.find(x=>x.source_cnf.alias===id);out.push(runOne(inst,compile,ex))}
 for(let n of [4,8,16])for(let f of [false,true])out.push(runOne(ring(n,f),compile,null));return out}


function intake(rows,n){
 let a=new Int8Array(n).fill(-1),visits=0,forced=[],changed=true;
 while(changed){changed=false;for(const r of rows){let z=0,o=0,c=0;for(const w of r.words){visits++;if(r.vs.every((v,j)=>a[v]<0||a[v]===((w>>j)&1))){c++;o|=w;z|=~w;}}if(!c)return {visits,forced,conflict:r.id};for(let j=0;j<r.vs.length;j++){let v=r.vs[j];if(a[v]<0&&(!((o>>j)&1)||!((z>>j)&1))){a[v]=(o>>j)&1;forced.push([v,a[v],r.id]);changed=true;}}}}
 return {visits,forced,conflict:null};
}
function pack(inst,compile,expected){
 const start=Date.now(),{network:G,source_map:sm}=compile(inst),raw=JSON.stringify(G)+"\n",hash=sha(raw),N=raw.length*8,cnfHash=sha(inst.dimacs),mapHash=sha(JSON.stringify(sm)+"\n");
 if(expected&&(expected.sha256!==hash||expected.N_bits!==N||expected.source_cnf.sha256!==cnfHash||expected.source_cnf.N_bits!==inst.dimacs.length*8||expected.source_map_sha256!==mapHash))throw Error("auth "+inst.id);
 let norm=normalize(G),active=new Set(norm.rs.flatMap(r=>r.owners)),rounds=[],U=null,final="CAP",allCores=new Set(),total=0;
 let early=intake(norm.rs,norm.n);
 const cost=(p,z)=>({ops:p.ops,checks:p.checks,incidence:p.incidence,queue:p.queueEvents,visits:z.visits,nodes:z.nodes,projectedRows:p.rows.length,contractions:p.events});
 const count=c=>c.ops+c.checks+c.incidence+c.queue+c.visits;
 for(let step=0;step<12;step++){
  const rows=norm.rs.map(r=>({...r,owners:r.owners.filter(i=>active.has(i))})).filter(r=>r.owners.length);
  const pr=project(rows,norm.n,6),z=solve(pr.rows,norm.n,2000000),c=cost(pr,z);total+=count(c);
  if(z.kind==="UNKNOWN"){rounds.push({kind:"UNKNOWN",cost:c});final="UNKNOWN";break;}
  if(z.kind==="SAT"){const q=lift(G,{...norm,rs:rows},pr,pr.rows,z.a);if(q.violations.some(i=>active.has(i)))throw Error("active violated");U=q.violations.length;rounds.push({kind:"SAT",cost:c,violations:q.violations,portHash:q.portHash,carriers:q.carriers,checks:q.checks});final="SAT-REMAINDER";break;}
  const keep=new Set(z.used),sel=pr.rows.filter(r=>keep.has(r.id)),rep=solve(sel,norm.n,4000000,true,z.tree);
  if(rep.kind!=="UNSAT")throw Error("subset replay failed");
  const R=new Map([...rows,...pr.records].map(r=>[r.id,r])),leaves=new Set();
  function walk(r){if(!r.parents){leaves.add(r.id);return;}r.parents.forEach(id=>walk(R.get(id)));}
  sel.forEach(walk);
  const core=[...leaves].sort((a,b)=>a-b).map(id=>R.get(id).owners[0]).sort((a,b)=>a-b);
  if(!core.length||core.some(i=>!active.has(i)||allCores.has(i)))throw Error("non-disjoint");
  const cs=new Set(core),sub=norm.rs.map(r=>({...r,owners:r.owners.filter(i=>cs.has(i))})).filter(r=>r.owners.length);
  const p2=project([...sub].reverse(),norm.n,6),z2=solve([...p2.rows].reverse(),norm.n,2000000);
  if(z2.kind!=="UNSAT")throw Error("independent core search "+z2.kind);
  const r2=solve([...p2.rows].reverse(),norm.n,4000000,true,z2.tree);if(r2.kind!=="UNSAT")throw Error("core check");
  const certificate={model:"STRICT-EB4-v1",hash,N,guard:"EMPTY",residual:"ROOT",originalB:core,activeBeforeHash:sha([...active].sort((a,b)=>a-b).join(",")),projectionRowIDs:sel.map(r=>r.id),tree:z.tree,independentTree:z2.tree,parents:[]};
  const certHash=sha(JSON.stringify(certificate)+"\n"),c2=cost(p2,z2);
  total+=rep.visits+count(c2)+r2.visits;
  rounds.push({kind:"UNSAT-CORE",cost:c,replayVisits:rep.visits,independent:c2,independentReplayVisits:r2.visits,certHash,certificate});
  core.forEach(i=>{active.delete(i);allCores.add(i)});
  if(total>30000000){final="aggregate cap";break;}
 }
 let L=rounds.filter(r=>r.kind==="UNSAT-CORE").length;if(U!==null&&U<L)throw Error("bounds");
 const cnf=solve(cnfTables(inst),inst.nvars,2000000),cnfCheck=cnf.kind==="UNSAT"?solve(cnfTables(inst),inst.nvars,4000000,true,cnf.tree):null;
 return {id:inst.id,hash,N,cnfHash,cnfN:inst.dimacs.length*8,mapHash,vertices:G.types.length,originalB:norm.rs.reduce((s,r)=>s+r.owners.length,0),carriers:norm.n,normalRows:norm.rs.length,unions:norm.unions,early,L,U,final,rounds,aggregateSelectedEvents:total,cnf,cnfCheck,feedback:feedback(inst),elapsedMs:Date.now()-start};
}
function paired(n,flip){let clauses=[];for(let i=1;i<=n;i++){let j=i%n+1,s=(flip&&i===n)?-1:1;clauses.push([-i,s*j],[i,-s*j]);}const orig=clauses.slice();clauses.push(...orig.map(c=>c.map(l=>Math.sign(l)*(Math.abs(l)+n))));return {id:"DOUBLE-RING-"+n+"-"+Number(flip),nvars:2*n,dimacs:"p cnf "+2*n+" "+clauses.length+"\n"+clauses.map(c=>c.join(" ")+" 0\n").join("")};}
function main(compiler,corpus,registry){if(sha("abc")!=="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad")throw Error("SHA");const compile=new Function(compiler.slice(compiler.indexOf("function compile("),compiler.indexOf("function auditLocal("))+";return compile")(),out=[];for(const id of ["JOINT-24","RANDOM-3CNF-40"])out.push(pack(corpus.instances.find(i=>i.id===id),compile,registry.instances.find(i=>i.source_cnf.alias===id)));for(const n of [4,8,16])for(const f of [false,true])out.push(pack(paired(n,f),compile,null));return out;}


function transport(compiler,corpus,prior){
 const compile=new Function(compiler.slice(compiler.indexOf("function compile("),compiler.indexOf("function auditLocal("))+";return compile")(),out=[];
 for(const old of prior.slice(0,2)){
  const inst=corpus.instances.find(x=>x.id===old.id), G=compile(inst).network,raw=JSON.stringify(G)+"\n";
  if(sha(raw)!==old.hash||raw.length*8!==old.N)throw Error("auth");
  const n=normalize(G), core=old.rounds[0].certificate.originalB, byOwner=new Map(n.rs.flatMap(r=>r.owners.map(i=>[i,r]))), ids=new Set(core.map(i=>byOwner.get(i).id));
  if(ids.size!==core.length)throw Error("multiplicity source");
  const rows=n.rs.filter(r=>ids.has(r.id)), mult=Math.min(...rows.map(r=>r.owners.length));
  const clones=Array.from({length:mult},(_,j)=>rows.map(r=>r.owners[j]).sort((a,b)=>a-b));
  if(new Set(clones.flat()).size!==clones.flat().length)throw Error("overlap");
  // Verify the first core once; all other clones are exact pointwise predicate identities.
  const p=project(rows,n.n,6), z=solve(p.rows,n.n,2000000),v=solve(p.rows,n.n,4000000,true,z.tree);
  if(z.kind!=="UNSAT"||v.kind!=="UNSAT")throw Error("refutation");
  // Independently enumerate original physical port constraints for every clone on the normalized scope.
  let equalityChecks=0;
  for(const r of rows)for(let j=0;j<mult;j++){let i=r.owners[j],ports=n.ports.slice(4*i,4*i+4);for(let w=0;w<2**r.vs.length;w++){equalityChecks++;const b=ports.reduce((sum,[x,s])=>sum+(((w>>r.vs.indexOf(x))&1)^s),0)===2;if(b!==r.words.includes(w))throw Error("clone predicate mismatch");}}
  // Delete coarse projected rows using replay alone; no new SAT search. Failures are not deductions.
  let sel=p.rows.slice(),attempts=0,visits=0,accepted=0;
  // Only run each group trial with independent fresh search to ensure failed replay costs are not hidden.
  for(let stride of [16,4,1]){for(let i=0;i<sel.length&&attempts<100;){let t=sel.slice(0,i).concat(sel.slice(i+stride));let q=solve(t,n.n,1000000);attempts++;visits+=q.visits;if(q.kind==="UNSAT"){let c=solve(t,n.n,1000000,true,q.tree);visits+=c.visits;if(c.kind!=="UNSAT")throw Error("shrink verification");sel=t;accepted++;}else i+=stride;if(visits>20000000)break;}if(visits>20000000)break;}
  const R=new Map([...rows,...p.records].map(r=>[r.id,r])), leaves=new Set();
  function walk(r){if(!r.parents){leaves.add(r.id);return;}r.parents.forEach(i=>walk(R.get(i)));}
  sel.forEach(walk);
  const shrunk=n.rs.filter(r=>leaves.has(r.id)), coreSmall=shrunk.map(r=>r.owners[0]).sort((a,b)=>a-b);
  const a=project(shrunk,n.n,6),q=solve(a.rows,n.n,2000000);
  if(q.kind!=="UNSAT")throw Error("shrunk "+q.kind);
  const ck=solve(a.rows,n.n,4000000,true,q.tree);if(ck.kind!=="UNSAT")throw Error("shrunk replay");
  // Search for disjoint second normalized core after removing all copies of shrunk predicates.
  const rest=n.rs.filter(r=>!leaves.has(r.id)),rp=project(rest,n.n,6),rr=solve(rp.rows,n.n,2000000);
  let second=null;
  if(rr.kind==="UNSAT"){const rc=solve(rp.rows,n.n,4000000,true,rr.tree);if(rc.kind!=="UNSAT")throw Error("rest replay");second={tree:rr.tree,replay:rc.visits,originalB:rest.flatMap(r=>r.owners)}}
  let cert={model:"STRICT-EB4-v1",hash:old.hash,N:old.N,guard:"EMPTY",residual:"ROOT",parents:[old.rounds[0].certHash,old.rounds[1].certHash],clones,coreSmall,smallTree:q.tree,second};
  out.push({id:old.id,cert,certificateHash:sha(JSON.stringify(cert)+"\n"),multiplicity:mult,clonePredicateChecks:equalityChecks,initialCore:core.length,shrunkCore:coreSmall.length,initialProjected:p.rows.length,finalProjected:sel.length,attempts,accepted,shrinkVisits:visits,first:{ops:p.ops,checks:p.checks,visits:z.visits,replay:v.visits},shrinkCheck:{ops:a.ops,checks:a.checks,visits:q.visits,replay:ck.visits},remainder:{kind:rr.kind,visits:rr.visits,nodes:rr.nodes,ops:rp.ops,checks:rp.checks}});
 }
 return out;
}
if(typeof require!=="undefined"&&require.main===module){const fs=require('node:fs');console.log(JSON.stringify(transport(fs.readFileSync(process.argv[2],'utf8'),JSON.parse(fs.readFileSync(process.argv[3],'utf8')),JSON.parse(fs.readFileSync(process.argv[4],'utf8'))),null,2));}
