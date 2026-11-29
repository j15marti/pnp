
function softAudit(G,normal,proj,record){
 // Independently reconstruct signed E/edge graph by BFS, including original port IDs.
 let adj=Array.from({length:4*G.types.length},()=>[]);function edge(a,b,s){adj[a].push([b,s]);adj[b].push([a,s])}
 G.edges.forEach(e=>edge(...e));G.types.forEach((t,i)=>{if(t==="E")for(let j=1;j<4;j++)edge(4*i,4*i+j,0)});
 let seen=new Int8Array(adj.length).fill(-1),ids=new Set(),bfsChecks=0;
 for(let i=0;i<adj.length;i++)if(seen[i]<0){let [id,sign]=normal.ports[i];if(ids.has(id))throw Error("false merge");ids.add(id);let q=[i];seen[i]=0;for(let k=0;k<q.length;k++){let u=q[k];let [id2,s2]=normal.ports[u];if(id2!==id||(s2^sign)!==seen[u])throw Error("map mismatch");for(let [v,s] of adj[u]){bfsChecks++;let x=seen[u]^s;if(seen[v]<0){seen[v]=x;q.push(v)}else if(seen[v]!==x)throw Error("bad signed graph")}}}
 if(ids.size!==normal.n)throw Error("missing components");
 let M=new Map(),ownerCheck=0,softChecks=0,allOwners=new Set();
 for(let r of normal.rs){
 let cost=Array(2**r.vs.length).fill(0);
 for(let i of r.owners){if(allOwners.has(i)||G.types[i]!=="B")throw Error("ownership");allOwners.add(i);let p=normal.ports.slice(4*i,4*i+4);for(let w=0;w<cost.length;w++){ownerCheck++;let occ=p.reduce((z,[v,s])=>z+(((w>>r.vs.indexOf(v))&1)^s),0);if(occ!==2)cost[w]++}}
 if(cost.map((c,i)=>c===0?i:-1).filter(x=>x>=0).join(",")!==r.words.join(","))throw Error("base table mismatch");
 M.set(r.id,{...r,cost});
 }
 if(allOwners.size!==G.types.filter(x=>x==="B").length)throw Error("missing owner");
 for(let r of proj.records){let ps=r.parents.map(id=>M.get(id)),cost=[],arg=[];
 for(let w=0;w<2**r.vs.length;w++){let choices=[];for(let b=0;b<2;b++){let sum=0;for(let p of ps){softChecks++;let z=p.vs.reduce((z,v,j)=>z+((v===r.v?b:(w>>r.vs.indexOf(v))&1)<<j),0);sum+=p.cost[z]}choices.push(sum)}let b=Number(choices[1]<choices[0]);arg.push(b);cost.push(choices[b])}
 if(cost.map((c,i)=>c===0?i:-1).filter(x=>x>=0).join(",")!==r.words.join(","))throw Error("soft zero mismatch");
 M.set(r.id,{...r,cost,arg});
 }
 let keep=new Set(record.subset.rowIDs),sel=proj.rows.filter(r=>keep.has(r.id)),lo=record.prefix.lo,hi=record.prefix.hi;if(hi!==lo+1)throw Error("not adjacent");
 let a=record.prefix.satLift.carriers.slice(),softCost=0,perRow=[];
 function walk(r){let w=r.vs.reduce((z,v,j)=>z+(a[v]<<j),0);if(r.parents){a[r.v]=r.arg[w];r.parents.forEach(id=>walk(M.get(id)))}}
 for(let r0 of proj.rows){let r=M.get(r0.id),w=r.vs.reduce((z,v,j)=>z+(a[v]<<j),0);softCost+=r.cost[w];perRow.push([r.id,r.cost[w]]);walk(r)}
 let bits=normal.ports.map(([v,s])=>a[v]^s),violations=[],nativeChecks=0;
 for(let [u,v,s] of G.edges){nativeChecks++;if((bits[u]^bits[v])!==s)throw Error("edge");}
 for(let i=0;i<G.types.length;i++){nativeChecks++;let p=bits.slice(4*i,4*i+4);if(G.types[i]==="E"){if(p.some(x=>x!==p[0]))throw Error("E")}else if(p.reduce((a,b)=>a+b,0)!==2)violations.push(i)}
 if(softCost!==violations.length)throw Error("soft witness mismatch");
 let core=new Set(sel.slice(0,hi).flatMap(r=>r.owners)),prior=new Set(sel.slice(0,lo).flatMap(r=>r.owners)),added=sel[lo],coreViolations=violations.filter(i=>core.has(i)),priorViolations=violations.filter(i=>prior.has(i));
 if(priorViolations.length)throw Error("prefix lost");let minMultiplicity=Math.min(...normal.rs.filter(r=>r.owners.some(i=>core.has(i))).map(r=>r.owners.length));
 let check=solve(sel.slice(0,hi),normal.n,8000000,true,record.prefix.unsatTree);if(check.kind!=="UNSAT")throw Error("refutation failed");
 return {id:record.id,hash:record.hash,N:record.N,guard:"EMPTY",residual:"ROOT",parentIDs:[],bfsChecks,ownerCheck,softChecks,nativeChecks,rootSoftCost:softCost,priorOwners:prior.size,coreOwners:core.size,addedRow:added.id,addedOriginalOwners:added.owners,coreViolations,minimumPositiveMultiplicity:minMultiplicity,exactCoreOptimum:coreViolations.length===minMultiplicity?minMultiplicity:null,coreReplayVisits:check.visits,rootViolations:violations,carrierWitness:a,witnessHash:sha(bits.join("")),coreOwnerIDs:[...core].sort((a,b)=>a-b),proof:record.prefix.unsatTree,perRow}
}
function doAudit(compiler,corpus,data){let compile=new Function(compiler.slice(compiler.indexOf("function compile("),compiler.indexOf("function auditLocal("))+";return compile")();return data.slice(0,2).map(record=>{let G=compile(corpus.instances.find(x=>x.id===record.id)).network;if(sha(JSON.stringify(G)+"\n")!==record.hash)throw Error("source");let normal=normalize(G),pr=project(normal.rs,normal.n);return softAudit(G,normal,pr,record)})}

// Concatenate run.js functions (remove CLI suffix) with this file, or invoke below.
if(typeof require!=="undefined"&&require.main===module){const fs=require("fs");const old=fs.readFileSync(require("path").join(__dirname,"run.js"),"utf8").split('if(typeof require!=="undefined"')[0];const current=fs.readFileSync(__filename,"utf8").split("// Concatenate run.js")[0];let fn=new Function(old+current+";return doAudit")();console.log(JSON.stringify(fn(fs.readFileSync(process.argv[2],"utf8"),JSON.parse(fs.readFileSync(process.argv[3],"utf8")),JSON.parse(fs.readFileSync(process.argv[4],"utf8"))),null,2))}
