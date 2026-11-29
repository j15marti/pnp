function solveEuler(net){
 const n=net.types.length,adj=Array.from({length:n},()=>[]),seen=new Uint8Array(net.edges.length),ports=new Uint8Array(4*n),values=new Int8Array(4*n).fill(-1),idx=new Int32Array(n),cert=[],c={scan:0,pairs:0,physical:0};
 if(net.types.some(x=>x!=="B"))throw Error("not pure B");
 net.edges.forEach(([p,q,s],i)=>{if(p<0||q<0||p>=4*n||q>=4*n||ports[p]||ports[q]||p===q||![0,1].includes(s))throw Error("port");ports[p]=ports[q]=1;adj[p>>2].push([i,p,q,s]);adj[q>>2].push([i,q,p,s])});if(ports.some(x=>!x))throw Error("missing port");
 for(let root=0;root<n;root++){
  if(adj[root].every(e=>seen[e[0]]))continue;
  let stack=[{v:root,e:null}],walk=[],par=0;
  while(stack.length){let u=stack[stack.length-1].v;
   while(idx[u]<adj[u].length&&seen[adj[u][idx[u]][0]]){idx[u]++;c.scan++}
   if(idx[u]===adj[u].length){let x=stack.pop();if(x.e)walk.push(x.e);continue}
   let e=adj[u][idx[u]++];c.scan++;seen[e[0]]=1;par^=e[3];stack.push({v:e[2]>>2,e});
  }
  walk.reverse();for(let i=0;i<walk.length;i++)if((walk[i][2]>>2)!==(walk[(i+1)%walk.length][1]>>2))throw Error("bad Euler order");
  if(par){return {decision:"UNSAT",componentEdges:walk.map(e=>e[0]),parity:par,c}}
  let t=0;for(let e of walk){values[e[1]]=t;values[e[2]]=t^e[3];t=1^values[e[2]];c.pairs++}if(t!==0)throw Error("closure");
  cert.push(walk.map(e=>[e[0],e[1]]))
 }
 for(let i=0;i<n;i++){if(values.slice(4*i,4*i+4).reduce((a,b)=>a+b,0)!==2)throw Error("B");c.physical++}
 for(let [p,q,s] of net.edges){if((values[p]^values[q])!==s)throw Error("edge");c.physical++}
 return {decision:"SAT",witness:Array.from(values).join(""),tours:cert,c}
}
function checkEuler(net,res){
 if(res.decision==="SAT"){let w=res.witness;if(w.length!==4*net.types.length)throw Error("witness length");for(let i=0;i<net.types.length;i++)if(w.slice(4*i,4*i+4).split("").filter(x=>x==="1").length!==2)throw Error("checker B");for(let [p,q,s] of net.edges)if((Number(w[p])^Number(w[q]))!==s)throw Error("checker E");return true}
 let E=new Set(res.componentEdges),V=new Set(),par=0;for(let i of E){let [a,b,s]=net.edges[i];V.add(a>>2);V.add(b>>2);par^=s}for(let i=0;i<net.edges.length;i++){let [a,b]=net.edges[i];if((V.has(a>>2)||V.has(b>>2))!==E.has(i))throw Error("not closed")}if(par!==1)throw Error("not odd");return true;
}
function rng(seed){let s=seed>>>0||1;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296}}
function rootReadTwo(net){
 // Independent signed normalization with BFS (not DSU).
 let n=net.types.length*4,adj=Array.from({length:n},()=>[]),root=new Int32Array(n).fill(-1),sign=new Uint8Array(n),c={arcs:0,ports:0};
 function edge(a,b,s){adj[a].push([b,s]);adj[b].push([a,s])}
 for(let [a,b,s] of net.edges)edge(a,b,s);for(let i=0;i<net.types.length;i++)if(net.types[i]==="E")for(let j=1;j<4;j++)edge(4*i,4*i+j,0);
 for(let i=0;i<n;i++)if(root[i]<0){let Q=[i];root[i]=i;for(let j=0;j<Q.length;j++)for(let [b,s] of adj[Q[j]]){c.arcs++;let t=sign[Q[j]]^s;if(root[b]<0){root[b]=i;sign[b]=t;Q.push(b)}else if(root[b]!==i||sign[b]!==t)throw Error("signed contradiction")}}
 let occ=new Map,owners=[];for(let i=0;i<net.types.length;i++)if(net.types[i]==="B"){owners.push(i);for(let j=0;j<4;j++){let p=4*i+j,r=root[p];if(!occ.has(r))occ.set(r,[]);occ.get(r).push(p);c.ports++}}
 let B=new Map(owners.map(i=>[i,[]])),boundary=new Map(owners.map(i=>[i,0]));for(let [r,O] of occ){if(O.length===2){let [p,q]=O;B.get(p>>2).push(q>>2);B.get(q>>2).push(p>>2)}else for(let p of O)boundary.set(p>>2,boundary.get(p>>2)+1)}
 let seen=new Set,hist={},small=[];for(let i of owners)if(!seen.has(i)){let Q=[i],count=0;seen.add(i);for(let j=0;j<Q.length;j++){let u=Q[j];count+=boundary.get(u);for(let v of B.get(u))if(!seen.has(v)){seen.add(v);Q.push(v)}}hist[count]=(hist[count]??0)+1;if(count<=2)small.push({owners:Q,boundary:count})}
 return {carriers:occ.size,readTwo:[...occ.values()].filter(a=>a.length===2).length,components:Object.values(hist).reduce((a,b)=>a+b,0),boundaryHistogram:hist,small,c}
}
function dpll(dimacs,cap=200000){
 const lines=dimacs.trim().split("\n"),n=Number(lines.shift().split(/\s+/)[2]),clauses=lines.map(l=>l.trim().split(/\s+/).map(Number).slice(0,-1));let nodes=0,visits=0;
 function close(a){for(;;){let change=false;for(let c of clauses){let sat=false,u=0,last=0;for(let l of c){visits++;let t=a[Math.abs(l)];if(t===(l>0?1:-1)){sat=true;break}if(!t){u++;last=l}}if(sat)continue;if(!u)return false;if(u===1){a[Math.abs(last)]=last>0?1:-1;change=true}}if(!change)return true}}
 function rec(a){if(++nodes>cap)return null;if(!close(a))return 0;let score=new Int32Array(n+1);for(let c of clauses){if(c.some(l=>a[Math.abs(l)]===(l>0?1:-1)))continue;for(let l of c)if(!a[Math.abs(l)])score[Math.abs(l)]++}let v=0;for(let i=1;i<=n;i++)if(!a[i]&&score[i]>score[v])v=i;if(!v)return 1;let p=a.slice(),q=a.slice();p[v]=1;q[v]=-1;let l=rec(p);if(l!==0&&!(l&&typeof l==="object"))return l;let rr=rec(q);if(rr!==0&&!(rr&&typeof rr==="object"))return rr;return {v,l,r:rr}}
 let proof=rec(new Int8Array(n+1)),decision=proof===null?"UNKNOWN":proof===1?"SAT":"UNSAT",acq=visits,checks=0;
 // Independent replay: unit propagation as repeated clause reduction on arrays.
 function replay(p,a){let C=clauses.map(c=>c.slice());for(let l of a)C=C.filter(c=>!c.includes(l)).map(c=>c.filter(x=>x!==-l));for(;;){checks+=C.length;if(C.some(c=>!c.length))return p===0;let u=C.find(c=>c.length===1);if(!u)break;let l=u[0];a.push(l);C=C.filter(c=>!c.includes(l)).map(c=>c.filter(x=>x!==-l))}if(!p||typeof p!=="object")return false;return replay(p.l,[...a,p.v])&&replay(p.r,[...a,-p.v])}
 if(decision==="UNSAT"&&!replay(proof,[]))throw Error("CNF replay");
 return {decision,nodes,literalVisits:acq,checkerClauseVisits:checks,proof};
}
module.exports={solveEuler,checkEuler,rng,rootReadTwo,dpll};
