
function sha(s){
 const K=[],H=[];for(let n=2;K.length<64;n++){let p=true;for(let d=2;d*d<=n;d++)if(n%d===0){p=false;break}if(p){if(H.length<8)H.push((Math.sqrt(n)%1*4294967296)>>>0);K.push((Math.cbrt(n)%1*4294967296)>>>0)}}
 let b=Array.from(s,c=>c.charCodeAt(0)),l=b.length*8;b.push(128);while(b.length%64!==56)b.push(0);for(let i=7;i>=0;i--)b.push(Math.floor(l/2**(8*i))%256);
 const rr=(x,n)=>(x>>>n)|(x<<(32-n));const w=new Uint32Array(64);
 for(let o=0;o<b.length;o+=64){for(let i=0;i<16;i++)w[i]=(b[o+4*i]<<24)|(b[o+4*i+1]<<16)|(b[o+4*i+2]<<8)|b[o+4*i+3];for(let i=16;i<64;i++){let x=w[i-15],y=w[i-2];w[i]=(w[i-16]+(rr(x,7)^rr(x,18)^(x>>>3))+w[i-7]+(rr(y,17)^rr(y,19)^(y>>>10)))>>>0}
 let [a,c,d,e,f,g,h,j]=H;for(let i=0;i<64;i++){let t=(j+(rr(f,6)^rr(f,11)^rr(f,25))+((f&g)^(~f&h))+K[i]+w[i])>>>0,u=((rr(a,2)^rr(a,13)^rr(a,22))+((a&c)^(a&d)^(c&d)))>>>0;j=h;h=g;g=f;f=(e+t)>>>0;e=d;d=c;c=a;a=(t+u)>>>0}let z=[a,c,d,e,f,g,h,j];for(let i=0;i<8;i++)H[i]=(H[i]+z[i])>>>0}
 return H.map(x=>x.toString(16).padStart(8,"0")).join("");
}
function normalize(net){
 const n=net.types.length*4,p=Int32Array.from({length:n},(_,i)=>i),s=new Uint8Array(n);
 function find(a){if(p[a]===a)return [a,0];let [r,t]=find(p[a]);s[a]^=t;p[a]=r;return [r,s[a]]}
 function join(a,b,v){let [x,u]=find(a),[y,w]=find(b);if(x===y){if((u^w)!==v)throw Error("hard contradiction");return}if(x>y){[x,y]=[y,x];[u,w]=[w,u]}p[y]=x;s[y]=u^w^v}
 for(const [a,b,v] of net.edges)join(a,b,v);
 net.types.forEach((t,i)=>{if(t==="E")for(let j=1;j<4;j++)join(4*i,4*i+j,0)});
 let m=new Map(),port=Array.from({length:n},(_,i)=>{let [r,v]=find(i);if(!m.has(r))m.set(r,m.size);return [m.get(r),v]});
 let factors=[];net.types.forEach((t,i)=>{if(t!=="B")return;let q=port.slice(i*4,i*4+4),vs=[...new Set(q.map(x=>x[0]))].sort((a,b)=>a-b),cost=Array.from({length:2**vs.length},(_,z)=>Number(q.reduce((a,[v,s])=>a+(((z>>vs.indexOf(v))&1)^s),0)!==2));factors.push({vs,cost,owners:[i],q})});
 return {port,factors,n:m.size};
}
function index(vs,U,z){let a=0;for(let i=0;i<vs.length;i++)a|=((z>>U.indexOf(vs[i]))&1)<<i;return a}
function solve(net,mode,width=6,nodeCap=10000){
 let norm=normalize(net),all=norm.factors,fac=[],counts={scan:0,join:0,check:0,search:0,replay:0,nodes:0,replayNodes:0,context:0};
 if(mode==="bool"){
 let keys=new Map();for(let f of all){let k=JSON.stringify([f.vs,f.cost]);if(keys.has(k))keys.get(k).owners.push(...f.owners);else{let x={...f,owners:[...f.owners]};keys.set(k,x);fac.push(x)}}
 }else fac=all.map(f=>({...f}));
 let leaves=fac.slice(),steps=[],live=new Set(fac),remaining=new Set(fac.flatMap(f=>f.vs));
 let early={physical:all.length,unique:fac.length,carriers:norm.n,unary:fac.filter(f=>f.vs.length===1).length,constant:fac.filter(f=>f.vs.length===0).length};
 // Fixed-order minimum union scope. All candidate scans are counted.
 while(remaining.size){
 let best=null,bs=null,bu=null,sz=Infinity;
 let inc=new Map();for(let f of live){counts.scan++;for(let v of f.vs){if(!inc.has(v))inc.set(v,[]);inc.get(v).push(f);counts.scan++}}
 for(let v of remaining){let b=inc.get(v)||[],u=[...new Set(b.flatMap(f=>f.vs))].sort((a,b)=>a-b);counts.scan+=b.length+u.length+1;if(u.length<sz){best=v;bs=b;bu=u;sz=u.length}}
 if(sz>width)break;
 remaining.delete(best);if(!bs.length)continue;
 let vs=bu.filter(v=>v!==best),cost=[],arg=[];
 for(let a=0;a<2**vs.length;a++){let vals=[0,0];for(let b=0;b<2;b++){let z=0;for(let j=0;j<bu.length;j++)z|=(bu[j]===best?b:(a>>vs.indexOf(bu[j]))&1)<<j;for(let f of bs){vals[b]+=f.cost[index(f.vs,bu,z)];counts.join++}}
 arg.push(Number(vals[1]<vals[0]));cost.push(mode==="bool"?Number(Math.min(...vals)>0):Math.min(...vals))}
 let out={vs,cost,children:bs,v:best,U:bu,arg};
 // Replay using direct assignments rather than the producer's bit projection.
 for(let a=0;a<cost.length;a++){let A=new Map(vs.map((v,j)=>[v,(a>>j)&1])),m=Infinity;for(let b=1;b>=0;b--){A.set(best,b);let total=0;for(let f of bs){let i=f.vs.reduce((z,v,k)=>z+A.get(v)*2**k,0);total+=f.cost[i];counts.check++}m=Math.min(m,total)}if(cost[a]!== (mode==="bool"?Number(m>0):m))throw Error("projection check")}
 for(let f of bs)live.delete(f);live.add(out);steps.push(out);
 }
 let residual=[...live], vars=[...new Set(residual.flatMap(f=>f.vs))].sort((a,b)=>a-b);
 function checkNative(A,soft=false){let p=norm.port.map(([v,s])=>(A[v]||0)^s),bad=[];for(let [a,b,s] of net.edges)if((p[a]^p[b])!==s)throw Error("edge");net.types.forEach((t,i)=>{let k=p.slice(4*i,4*i+4);if(t==="E"&&k.some(x=>x!==k[0]))throw Error("E");if(t==="B"&&k.reduce((a,b)=>a+b,0)!==2)bad.push(i)});if(!soft&&bad.length)throw Error("bad lift");return bad}
 function lift(A){for(let f of steps.slice().reverse()){let a=f.vs.reduce((z,v,j)=>z+(A[v]||0)*2**j,0);A[f.v]=f.arg[a]}return A}
 if(mode==="energy"&&vars.length===0){
 let optimum=residual.reduce((a,f)=>a+f.cost[0],0),ctx=new Map(),margins=[],rootTotal=optimum;
 for(let f of residual)ctx.set(f,[rootTotal-f.cost[0]]);
 for(let t of steps.slice().reverse()){
 let C=ctx.get(t);if(!C)throw Error("missing context");
 for(let child of t.children){let D=Array(child.cost.length).fill(Infinity);
 for(let z=0;z<2**t.U.length;z++){let a=C[index(t.vs,t.U,z)];for(let sib of t.children)if(sib!==child){a+=sib.cost[index(sib.vs,t.U,z)];counts.context++}let i=index(child.vs,t.U,z);D[i]=Math.min(D[i],a);counts.context++}ctx.set(child,D)}
 }
 for(let f of leaves){let C=ctx.get(f);if(!C)throw Error("leaf context");let m=Math.min(...C),full=Math.min(...C.map((v,i)=>v+f.cost[i]));if(full!==optimum)throw Error("context identity");margins.push([f.owners[0],m])}
 let bad=checkNative(lift({}),true);if(bad.length!==optimum)throw Error("energy lift");
 return {status:optimum?"UNSAT":"SAT",early,contractions:steps.length,residualVars:0,optimum,repairOwners:margins.filter(x=>x[1]===0).map(x=>x[0]),deletionHistogram:margins.reduce((o,x)=>(o[x[1]]=(o[x[1]]||0)+1,o),{}),bad,counts};
 }
 if(mode!=="bool")return {status:"UNKNOWN",early,contractions:steps.length,residualVars:vars.length,counts};
 // Generalized arc consistency on exact residual supports, two traversal orders.
 function closure(A,reverse,verify){
 let D=new Uint8Array(norm.n).fill(3);for(let [v,b] of Object.entries(A))D[v]=1<<b;
 let change=true;while(change){change=false;for(let f of reverse?residual.slice().reverse():residual){
 let allowed=Array(f.vs.length).fill(0),found=false;
 for(let z=0;z<f.cost.length;z++){counts[verify?"replay":"search"]++;if(f.cost[z])continue;let ok=true;for(let j=0;j<f.vs.length;j++)if(!(D[f.vs[j]]&(1<<((z>>j)&1)))){ok=false;break}if(!ok)continue;found=true;for(let j=0;j<f.vs.length;j++)allowed[j]|=1<<((z>>j)&1)}
 if(!found)return null;for(let j=0;j<f.vs.length;j++){let v=f.vs[j],d=D[v]&allowed[j];if(d!==D[v]){D[v]=d;change=true}}
 }}return D}
 function rec(A){if(++counts.nodes>nodeCap)return {u:1};let D=closure(A,false,false);if(!D)return {n:1};let v=-1,score=-1;for(let x of vars)if(D[x]===3){let k=residual.filter(f=>f.vs.includes(x)).length;if(k>score){v=x;score=k}}
 if(v<0){let out={};for(let x of vars)out[x]=D[x]===2?1:0;return {y:out}}
 let l=rec({...A,[v]:0});if(l.y)return l;let r=rec({...A,[v]:1});if(r.y)return r;if(l.u||r.u)return {u:1};return {v,l,r}}
 let cert=rec({});
 function replay(t,A){counts.replayNodes++;let D=closure(A,true,true);if(t.n){if(D)throw Error("false leaf");return}if(!D)return;if(t.y){for(let f of residual)if(f.cost[f.vs.reduce((z,v,j)=>z+(t.y[v]||0)*2**j,0)])throw Error("SAT residual");return}if(t.u)return;if(D[t.v]!==3) {let b=D[t.v]===2?1:0;replay(b?t.r:t.l,{...A,[t.v]:b});return}replay(t.l,{...A,[t.v]:0});replay(t.r,{...A,[t.v]:1})}
 replay(cert,{});
 let status=cert.u?"UNKNOWN":cert.y?"SAT":"UNSAT";if(cert.y)checkNative(lift({...cert.y}));
 return {status,early,contractions:steps.length,residualVars:vars.length,residualFactors:residual.length,minCopies:Math.min(...leaves.map(f=>f.owners.length)),counts,proof:cert,proofHash:sha(JSON.stringify(cert))};
}
function cnfSolve(instance){
 const clauses=instance.dimacs.trim().split("\n").slice(1).map(l=>l.trim().split(/\s+/).map(Number).slice(0,-1));let nodes=0,scans=0;
 function go(A){nodes++;let change=true;while(change){change=false;for(let c of clauses){scans++;if(c.some(l=>A[Math.abs(l)]===(l>0?1:0)))continue;let u=c.filter(l=>A[Math.abs(l)]===undefined);if(!u.length)return false;if(u.length===1){A[Math.abs(u[0])]=u[0]>0?1:0;change=true}}}let v=Array.from({length:instance.nvars},(_,i)=>i+1).find(v=>A[v]===undefined);if(v===undefined)return A;return go({...A,[v]:0})||go({...A,[v]:1})}
 let a=go({});return {status:a?"SAT":"UNSAT",nodes,scans};
}
function run(compile,corpus){
 if(sha("")!=="e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"||sha("abc")!=="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad")throw Error("sha vectors");
 const expected=[["JOINT-24","e84a0ab6dc6f74deb8daeea2ccd41cca90e3d1294411877a813471760897c209",5363624,"68d21d234f32956200617b3a714d9f81f992cf2fa373f1285d639d6a703fa22b","dd44a7eee2ade0cb42bf9e29c08bd1bc96dad43dfe2a5e06b02f1d09fd97c998"],["RANDOM-3CNF-40","8a18e86479df916ea5c7fdd760ccd561e4fea3737a94517ab8dc2d28cc7e6bdb",5027816,"cfaccaa692ef736e2b5eaadde2eda83ca7351e30cf066237fbe5c63eedb55e67","3a3dc143d60bd7b6b2f2d17b1eaa32ccdb2d3613d23d68489c48abd40ca219c3"]];
 let R=[];
 for(let [id,hash,N,ch,mh] of expected){let x=corpus.instances.find(z=>z.id===id),g=compile(x),s=JSON.stringify(g.network)+"\n";if(sha(s)!==hash||s.length*8!==N||sha(x.dimacs)!==ch||sha(JSON.stringify(g.source_map)+"\n")!==mh)throw Error("authentication "+id);let a=solve(g.network,"bool"),c=cnfSolve(x);R.push({id,hash,N,cnfHash:ch,mapHash:mh,...a,cnf:c})}
 // Equality ring with one closing sign flipped, generated without provenance input to solver.
 for(let n of [4,8,16])for(let odd of [0,1]){let clauses=[];for(let i=1;i<=n;i++){let j=i%n+1,s=(odd&&i===n)?-1:1;clauses.push([-i,s*j],[i,-s*j])}let x={id:"RING-"+n+"-"+odd,nvars:n,dimacs:"p cnf "+n+" "+clauses.length+"\n"+clauses.map(c=>c.join(" ")+" 0").join("\n")+"\n"},g=compile(x),s=JSON.stringify(g.network)+"\n";let a=solve(g.network,"energy");let b=solve(g.network,"bool");if(a.status!==b.status||a.status!==(odd?"UNSAT":"SAT"))throw Error("control discrepancy");R.push({id:x.id,hash:sha(s),N:s.length*8,cnf:x.dimacs,energy:a,bool:{status:b.status,counts:b.counts,proofHash:b.proofHash}})}
 return R;
}


function k5chain(g,odd){
 let n=5*g,edges=[];for(let b=0;b<g;b++)for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)edges.push([5*b+i,5*b+j,0]);
 function take(a,b){let i=edges.findIndex(e=>e[0]===a&&e[1]===b);if(i<0)throw Error("missing chord");edges.splice(i,1)}
 for(let b=0;b<g-1;b++){let a=5*b,c=5*(b+1);take(a+1,a+3);take(c,c+2);edges.push([a+1,c,0],[a+3,c+2,0])}
 if(odd)edges.find(e=>e[0]===0&&e[1]===1)[2]=1;
 let deg=Array(n).fill(0),seen=new Set();let port=edges.map(([a,b,s])=>{let key=[a,b].sort((x,y)=>x-y).join(":");if(a===b||seen.has(key))throw Error("not simple");seen.add(key);return [4*a+deg[a]++,4*b+deg[b]++,s]});if(deg.some(x=>x!==4))throw Error("degree");
 return {format:"STRICT-EB4-v1",types:Array(n).fill("B"),edges:port};
}
function audit(net){
 let norm=normalize(net),leaf=norm.factors.map((f,i)=>({...f,id:i,group:[i]})),nodes=leaf.slice(),live=new Set(leaf),remaining=new Set(leaf.flatMap(f=>f.vs)),steps=[],count={inside:0,outside:0,recompute:0,verify:0,scan:0};
 while(remaining.size){
 let best=-1,bag=null,U=null;for(let v of remaining){let b=[...live].filter(f=>f.vs.includes(v));count.scan+=live.size;let u=[...new Set(b.flatMap(f=>f.vs))].sort((a,b)=>a-b);if(!U||u.length<U.length){best=v;bag=b;U=u}}
 if(U.length>8)throw Error("width cap");remaining.delete(best);
 let vs=U.filter(x=>x!==best),f={id:nodes.length,vs,U,v:best,children:bag,group:bag.flatMap(c=>c.group),cost:Array(2**vs.length).fill(Infinity)};
 for(let z=0;z<2**U.length;z++){let val=0;for(let c of bag){val+=c.cost[index(c.vs,U,z)];count.inside++}let i=index(vs,U,z);f.cost[i]=Math.min(f.cost[i],val)}
 for(let c of bag)live.delete(c);live.add(f);nodes.push(f);steps.push(f);
 }
 let roots=[...live],opt=roots.reduce((a,f)=>a+f.cost[0],0),C=new Map();for(let r of roots)C.set(r.id,[opt-r.cost[0]]);
 // One forward evaluation and one reverse context sweep, using shared sum.
 for(let t of steps.slice().reverse()){
 let D=C.get(t.id);for(let c of t.children)C.set(c.id,Array(c.cost.length).fill(Infinity));
 for(let z=0;z<2**t.U.length;z++){let vals=t.children.map(c=>c.cost[index(c.vs,t.U,z)]),total=D[index(t.vs,t.U,z)]+vals.reduce((a,b)=>a+b,0);count.outside+=vals.length;
 for(let i=0;i<t.children.length;i++){let c=t.children[i],j=index(c.vs,t.U,z),d=C.get(c.id);d[j]=Math.min(d[j],total-vals[i]);count.outside++}}
 }
 // Verify each context entry via independently recomputing from the leaf costs with the
 // entire node replaced by an exact indicator of its boundary word. For all deletion
 // queries use zero table, no extra conditioning needed. Reverse row order and use maps.
 function recompute(target){
 let data=new Map();for(let f of leaf)data.set(f.id,target.id===f.id?Array(f.cost.length).fill(0):f.cost);
 for(let t of steps){if(t.id===target.id){data.set(t.id,Array(t.cost.length).fill(0));continue}let table=Array(t.cost.length).fill(Infinity);
 for(let z=2**t.U.length-1;z>=0;z--){let A=new Map(t.U.map((v,j)=>[v,Math.floor(z/2**j)%2]));let value=0;for(let c of t.children){let k=c.vs.reduce((a,v,i)=>a+A.get(v)*2**i,0);value+=data.get(c.id)[k];count.recompute++}let k=t.vs.reduce((a,v,i)=>a+A.get(v)*2**i,0);table[k]=Math.min(table[k],value)}
 data.set(t.id,table)}
 return roots.reduce((a,r)=>a+data.get(r.id)[0],0)
 }
 let all=[],hist={};for(let f of nodes){let d=C.get(f.id),min=Math.min(...d),replay=recompute(f);if(replay!==min)throw Error("context disagreement");count.verify++;all.push({node:f.id,owners:f.group.map(i=>leaf[i].owners[0]),deleteOpt:min});if(f.id<leaf.length)hist[min]=(hist[min]||0)+1;}
 return {optimum:opt,nodes:nodes.length,maxScope:Math.max(...steps.map(t=>t.U.length)),singleDeletionHistogram:hist,repairOwners:all.slice(0,leaf.length).filter(a=>a.deleteOpt===0).flatMap(a=>a.owners),groupDeletionQueries:all.length-leaf.length,all,count};
}
function auditRun(){let out=[];for(let g of [1,2,4,8])for(let odd of [0,1]){let net=k5chain(g,odd),s=JSON.stringify(net)+"\n",a=audit(net),b=solve(net,"energy",8);if(a.optimum!==odd||b.optimum!==odd||JSON.stringify(a.singleDeletionHistogram)!==JSON.stringify(b.deletionHistogram))throw Error("cross check");out.push({id:"K5-CHAIN-"+g+"-"+odd,hash:sha(s),N:s.length*8,net,...a,physicalWitnessBad:b.bad,independentEnergyCounts:b.counts})}return out}

if(typeof require!=="undefined"&&require.main===module)console.log(JSON.stringify(auditRun(),null,2));
