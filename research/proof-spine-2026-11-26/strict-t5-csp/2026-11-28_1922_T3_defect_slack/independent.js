function independent(G,result,groups){
 const {types,edges}=G.network,n=4*types.length,adj=Array.from({length:n},()=>[]);let traversals=0,wordChecks=0,proofVisits=0;
 const edge=(a,b,s)=>{adj[a].push([b,s]);adj[b].push([a,s])};
 for(const [a,b,s] of edges)edge(a,b,s);for(let v=0;v<types.length;v++)if(types[v]==="E")for(let j=1;j<4;j++)edge(4*v,4*v+j,0);
 const root=new Int32Array(n).fill(-1),sgn=new Uint8Array(n);
 for(let i=0;i<n;i++)if(root[i]<0){root[i]=i;let q=[i];for(let h=0;h<q.length;h++){let a=q[h];for(let [b,s] of adj[a]){traversals++;if(root[b]<0){root[b]=i;sgn[b]=sgn[a]^s;q.push(b)}else if(root[b]!==i||sgn[b]!==(sgn[a]^s))throw Error("bad graph")}}}
 let rows=new Map(),keys=new Set();
 for(let v=0;v<types.length;v++)if(types[v]==="B"){const scope=[...new Set([0,1,2,3].map(j=>root[4*v+j]))].sort((a,b)=>a-b),ok=[];for(let w=0;w<2**scope.length;w++){wordChecks++;let sum=0;for(let j=0;j<4;j++){let p=4*v+j;sum+=((w>>scope.indexOf(root[p]))&1)^sgn[p]}if(sum===2)ok.push(w)}let key=JSON.stringify([scope,ok]);if(!keys.has(key)){keys.add(key);rows.set(rows.size,{scope,ok})}}
 const initial=rows.size;for(const t of result.trace){const old=t.row.parents.map(i=>rows.get(i));if(old.some(x=>!x))throw Error("parent missing");const touch=[...rows.values()].filter(r=>r.scope.includes(t.eliminated));if(touch.length!==old.length||touch.some(r=>!old.includes(r)))throw Error("unaccounted scope");
 const scope=[...new Set(old.flatMap(r=>r.scope))].filter(v=>v!==t.eliminated).sort((a,b)=>a-b);if(scope.join(",")!==t.row.scope.join(","))throw Error("scope");
 const ok=[],ext=[];for(let w=0;w<2**scope.length;w++){const a=new Map(scope.map((v,j)=>[v,(w>>j)&1]));let vals=[];for(let b of [0,1]){wordChecks++;a.set(t.eliminated,b);if(old.every(r=>r.ok.some(z=>r.scope.every((v,j)=>a.get(v)===((z>>j)&1)))))vals.push(b)}if(vals.length){ok.push(w);ext.push(vals)}}
 if(JSON.stringify(ok)!==JSON.stringify(t.row.ok)||JSON.stringify(ext)!==JSON.stringify(t.extension))throw Error("projection");for(let id of t.row.parents)rows.delete(id);if(scope.length||!ok.length)rows.set(t.row.id,{scope,ok});
 }
 const residual=[...rows.values()];function close(a){let change=true;while(change){change=false;for(const r of residual){const words=r.ok.filter(w=>{proofVisits++;return r.scope.every((v,j)=>!a.has(v)||a.get(v)===((w>>j)&1))});if(!words.length)return false;for(let j=0;j<r.scope.length;j++){let v=r.scope[j],b=(words[0]>>j)&1;if(!a.has(v)&&words.every(w=>((w>>j)&1)===b)){a.set(v,b);change=true}}}}return true}
 let proofNodes=0;function replay(t,a){proofNodes++;let consistent=close(a);if(t.leaf){if(consistent)throw Error("unproved leaf");return}if(!consistent) return; if(a.has(t.v))throw Error("branch forced");replay(t.l,new Map([...a,[t.v,0]]));replay(t.r,new Map([...a,[t.v,1]]))}
 let witness=null;if(result.decision==="UNSAT"){if(result.early.length)throw Error("early proof not separately supported");replay(result.proof,new Map())}else if(result.decision==="SAT"){const a=new Map(result.proof.assignment);for(const t of [...result.trace].reverse()){let w=t.row.scope.reduce((w,v,j)=>{if(!a.has(v))throw Error("missing");return w|(a.get(v)<<j)},0),ix=t.row.ok.indexOf(w);if(ix<0)throw Error("bad lift");a.set(t.eliminated,t.extension[ix][0])}const bit=p=>(a.get(root[p])||0)^sgn[p];for(let v=0;v<types.length;v++){let b=[0,1,2,3].map(j=>bit(4*v+j));if(types[v]==="E"?b.some(x=>x!==b[0]):b.reduce((x,y)=>x+y,0)!==2)throw Error("bad vertex")}for(let [a,b,s] of edges)if((bit(a)^bit(b))!==s)throw Error("bad edge");witness=Array.from({length:n},(_,p)=>bit(p)).join("")}
 let nativeGroups=[];const refs=G.source_map.representative_ports;for(const group of groups){const L=new Set(),R=new Set();let lc=0,rc=1;const toggle=(set,r)=>set.has(r)?set.delete(r):set.add(r);let B=[],slack=[];
 for(const id of group){const i=G.source_map.original_clause_ids.indexOf(id);if(i<0)throw Error("missing clause");for(const v of [4*i,4*i+2]){if(types[v]!=="B")throw Error("not B");B.push(v);for(let j=0;j<4;j++){let p=4*v+j;toggle(L,root[p]);lc^=sgn[p]}}for(const tag of ["w"+i+"_0","w"+i+"_1"]){const [p,s]=refs[tag];slack.push([p,s]);toggle(R,root[p]);rc^=sgn[p]^s}}
 if(lc!==rc||[...L].sort((a,b)=>a-b).join(",")!==[...R].sort((a,b)=>a-b).join(","))throw Error("native group parity mismatch");nativeGroups.push({originalClauseIds:group,B,slack,carrierRoots:[...L].sort((a,b)=>a-b),rhs:lc});
 }
 return {initial,graphTraversals:traversals,wordChecks,proofVisits,proofNodes,nativeGroups,witness};
}
module.exports={independent};
