function audit(G,z){
 let n=4*G.types.length,p=Int32Array.from({length:n},(_,i)=>i),sg=new Uint8Array(n),sz=new Int32Array(n).fill(1),c={unions:0,findSteps:0,physicalRows:0,wordTests:0,signatureFields:0,matchingEdges:0,barrierEdges:0,liftLits:0,graphEdges:0};
 function find(i){let s=0;while(p[i]!==i){s^=sg[i];i=p[i];c.findSteps++}return [i,s]}
 function join(a,b,s){c.unions++;let [u,x]=find(a),[v,y]=find(b);if(u===v){if((x^y)!==s)throw Error("sign");return}if(sz[u]<sz[v]){[u,v]=[v,u];[x,y]=[y,x]}p[v]=u;sg[v]=x^y^s;sz[u]+=sz[v]}
 for(let [a,b,s] of G.edges)join(a,b,s);G.types.forEach((t,v)=>{if(t==="E")for(let i=1;i<4;i++)join(4*v,4*v+i,0)});
 let lookup=new Map(),carrier=new Int32Array(n),sign=new Uint8Array(n),rep=[];
 for(let i=0;i<n;i++){let [r,s]=find(i);if(!lookup.has(r)){lookup.set(r,[rep.length,s]);rep.push(i)}let [k,t]=lookup.get(r);carrier[i]=k;sign[i]=s^t}
 if(JSON.stringify(rep)!==JSON.stringify(z.physicalPortReps))throw Error("rep");
 let seen=new Set(),rowKeys=new Set(),counts=new Map(),priv=new Map(),ownerTotal=G.types.filter(x=>x==="B").length;
 for(let [i,f] of z.cert.entries())for(let r of f.rows){let key=r.lits.map(([x,s])=>x*2+s).sort((a,b)=>a-b).join(",");if(rowKeys.has(key))throw Error("duplicate");rowKeys.add(key);for(let [x,s] of r.lits)counts.set(x,(counts.get(x)||0)+1);for(let v of r.owners){if(seen.has(v)||G.types[v]!=="B")throw Error("owner");seen.add(v);c.physicalRows++;let k=Array.from({length:4},(_,j)=>carrier[4*v+j]*2+sign[4*v+j]).sort((a,b)=>a-b).join(",");if(k!==key)throw Error("row map")}}
 if(seen.size!==ownerTotal)throw Error("owner cover");
 for(let [i,f] of z.cert.entries()){
  let H=[...new Set(f.rows.flatMap(r=>r.lits.map(x=>x[0])).filter(x=>counts.get(x)>2))].sort((a,b)=>a-b);if(JSON.stringify(H)!==JSON.stringify(f.high))throw Error("high set");let hs=new Set(H);
  for(let r of f.rows)for(let [x] of r.lits)if(!hs.has(x)){if(priv.has(x)&&priv.get(x)!==i)throw Error("shared low");priv.set(x,i)}
  let allowed=[];if(f.sigIds.length!==2**H.length||f.lbs.length!==2**H.length)throw Error("cover");
  for(let [j,t] of f.entries.entries()){
   if(t.id!==j)throw Error("signature id");
   // Independent graph construction: numbered slots, occurrence ports, then variable gadget vertices.
   let edges=[],node=0,optional=[],occ=new Map(),ports=[],forced=0,min=Infinity;
   for(let [k,r] of f.rows.entries()){let low=r.lits.filter(([x])=>!hs.has(x)),d=t.ds[k];if(d<0||d>low.length){forced+=r.owners.length;continue}min=Math.min(min,r.owners.length);let slots=[];for(let j=0;j<d;j++)slots.push(node++);for(let [x,s] of low){let a=node++;for(let b of slots)edges.push([a,b]);if(!occ.has(x))occ.set(x,[]);occ.get(x).push([a,s]);ports.push([a,x,s,slots])}}
   for(let list of occ.values()){let [[a,s],q]=list;if(!q){optional.push(node);edges.push([a,node++])}else if(s===q[1])edges.push([a,q[0]]);else{edges.push([a,node],[q[0],node]);node++}}
   if(node%2)optional.push(node++);for(let a=0;a<optional.length;a++)for(let b=a+1;b<optional.length;b++)edges.push([optional[a],optional[b]]);
   let adj=Array.from({length:node},()=>new Set());for(let [a,b] of edges){adj[a].add(b);adj[b].add(a);c.graphEdges++}
   let m=t.m;if(m.length!==node)throw Error("match length");for(let v=0;v<node;v++)if(m[v]>=0){c.matchingEdges++;if(m[m[v]]!==v||!adj[v].has(m[v]))throw Error("match")}
   let def=m.filter(v=>v<0).length,removed=new Set(t.U),vis=new Set(t.U),odd=0;
   if(removed.size!==t.U.length||t.U.some(v=>v<0||v>=node))throw Error("barrier set");
   if(def){for(let v=0;v<node;v++)if(!vis.has(v)){let stack=[v],size=0;vis.add(v);while(stack.length){let w=stack.pop();size++;for(let u of adj[w]){c.barrierEdges++;if(!vis.has(u)){vis.add(u);stack.push(u)}}}odd+=size%2}if(odd-removed.size!==def)throw Error("barrier")}
   if(t.lb!==forced+(Number.isFinite(min)?min:0)*def/2)throw Error("lower bound");
  }
  for(let w=0;w<2**H.length;w++){c.wordTests++;let x=new Map(H.map((v,i)=>[v,(w>>i)&1])),t=f.entries[f.sigIds[w]];if(!t)throw Error("sig");
   for(let [k,r] of f.rows.entries()){let d=2;for(let [v,s] of r.lits)if(hs.has(v))d-=x.get(v)^s;c.signatureFields++;if(d!==t.ds[k])throw Error("demand")}
   if(f.lbs[w]!==t.lb)throw Error("cost");
   if(!t.lb){allowed.push(w);for(let [v,b] of t.wit){if(hs.has(v))throw Error("private witness");x.set(v,b)}for(let r of f.rows){let k=0;for(let [v,s] of r.lits){c.liftLits++;if(!x.has(v))throw Error("missing");k+=x.get(v)^s}if(k!==2)throw Error("local witness")}}
  }
  if(JSON.stringify(allowed)!==JSON.stringify(f.allowed))throw Error("response");
 }
 return {verified:true,c}
}
module.exports={audit};
