const {normalize,maxmatch}=require('./demand.js');
function blocks(a){let rows=a.rows,cnt=new Map();for(let r of rows)for(let [x] of r.lits)cnt.set(x,(cnt.get(x)||0)+1);let H=new Set([...cnt].filter(([x,k])=>k>2).map(x=>x[0]));let p=rows.map((r,i)=>i),first=new Map();function root(i){while(p[i]!==i)i=p[i];return i}for(let i=0;i<rows.length;i++)for(let [x] of rows[i].lits)if(!H.has(x)){if(first.has(x))p[root(i)]=root(first.get(x));else first.set(x,i)}let cs=new Map();for(let i=0;i<rows.length;i++){let r=root(i);if(!cs.has(r))cs.set(r,[]);cs.get(r).push(rows[i])}return [...cs.values()].map(rs=>({rs,H:[...new Set(rs.flatMap(r=>r.lits.map(l=>l[0])).filter(x=>H.has(x)))].sort((a,b)=>a-b)}))}

function graph(rs,H,ds,c){
 let adj=[],opt=[],occ=new Map(),ports=[],forced=0,min=Infinity;const hs=new Set(H),V=()=>{adj.push([]);return adj.length-1},E=(a,b)=>{adj[a].push(b);adj[b].push(a);c.construct++};
 for(let i=0;i<rs.length;i++){let r=rs[i],low=r.lits.filter(([x])=>!hs.has(x)),d=ds[i];if(d<0||d>low.length){forced+=r.owners.length;continue}min=Math.min(min,r.owners.length);let slots=Array.from({length:d},V);for(let [x,s] of low){let p=V();for(let q of slots)E(p,q);ports.push({p,x,s,slots});if(!occ.has(x))occ.set(x,[]);occ.get(x).push([p,s])}}
 for(let a of occ.values()){let [p,s]=a[0];if(a.length===1){let z=V();opt.push(z);E(p,z)}else if(a.length===2){let [q,t]=a[1];if(s===t)E(p,q);else{let z=V();E(p,z);E(q,z)}}else throw Error("read twice")}
 if(adj.length%2)opt.push(V());for(let i=0;i<opt.length;i++)for(let j=i+1;j<opt.length;j++)E(opt[i],opt[j]);
 return {adj,ports,forced,min:Number.isFinite(min)?min:0}
}

function oddComponents(adj,U,c){let gone=new Set(U),seen=new Set(U),odd=0;for(let i=0;i<adj.length;i++)if(!seen.has(i)){let q=[i];seen.add(i);for(let j=0;j<q.length;j++)for(let z of adj[q[j]]){c.checkEdges++;if(!seen.has(z)){seen.add(z);q.push(z)}}odd+=q.length%2}return odd}

function barrier(adj,m,c){
 let def=m.filter(x=>x<0).length;if(!def)return [];
 if(oddComponents(adj,[],c)===def)return [];
 let D=new Set(),nu=(adj.length-def)/2;
 for(let v=0;v<adj.length;v++){if(m[v]===-1){D.add(v);continue}let g=adj.filter((_,i)=>i!==v).map(a=>a.filter(x=>x!==v).map(x=>x-(x>v?1:0)));c.deleteCalls++;c.deleteConstruct+=g.reduce((s,a)=>s+a.length,0);let t=maxmatch(g,c);if(t.filter(x=>x>=0).length/2===nu)D.add(v)}
 let U=new Set();for(let v of D)for(let u of adj[v])if(!D.has(u))U.add(u);
 return [...U].sort((a,b)=>a-b)
}

function verifyGraph(g,m,U,c){const {adj}=g;for(let i=0;i<m.length;i++){c.checkMatching++;if(m[i]>=0&&(m[m[i]]!==i||!adj[i].includes(m[i])))throw Error("matching check")}let def=m.filter(x=>x<0).length;if(def&&oddComponents(adj,U,c)-U.length!==def)throw Error("Tutte barrier check");return def}

function certify(G,cap=60000000){
 let a=normalize(G),cs=blocks(a),c={edges:0,construct:0,deleteCalls:0,deleteConstruct:0,checkEdges:0,checkMatching:0,truthChecks:0,demandOps:0},out=[],calls=0,words=0,yes=0,no=0,peak=0,skipped=0,lbHist={},distinctHistogram={};
 for(let {rs,H} of cs){if(H.length>16||c.edges>cap){skipped++;continue}let cache=new Map(),allowed=[],lbs=[],entries=[],sigIds=[];for(let w=0;w<2**H.length;w++){let f=new Map(H.map((x,i)=>[x,(w>>i)&1])),ds=rs.map(r=>{let d=2;for(let [x,s] of r.lits){c.demandOps++;if(f.has(x))d-=f.get(x)^s}return d}),key=ds.join(",");let t=cache.get(key);
 if(!t){let g=graph(rs,H,ds,c),m=maxmatch(g.adj,c),U=barrier(g.adj,m,c),def=verifyGraph(g,m,U,c),lb=g.forced+g.min*def/2,wit=[];if(!lb){let vals=new Map();for(let {p,x,s,slots} of g.ports){let v=Number(slots.includes(m[p]))^s;if(vals.has(x)&&vals.get(x)!==v)throw Error("lift");vals.set(x,v)}wit=[...vals]}
 t={id:entries.length,ds,m,U,lb,wit};cache.set(key,t);entries.push(t);calls++;peak=Math.max(peak,g.adj.length)}
 if(!t.lb){for(let [x,v] of t.wit)f.set(x,v);for(let r of rs){let k=0;for(let [x,s] of r.lits){c.truthChecks++;if(!f.has(x))throw Error("missing");k+=f.get(x)^s}if(k!==2)throw Error("row lift")}allowed.push(w);yes++}else no++;words++;lbs.push(t.lb);sigIds.push(t.id);lbHist[t.lb]=(lbHist[t.lb]||0)+1}
 distinctHistogram[H.length]=(distinctHistogram[H.length]||0)+cache.size;out.push({owners:rs.flatMap(r=>r.owners),high:H,allowed,lbs,rows:rs,sigIds,entries})}
 return {carriers:a.n,normalizationScans:a.scans,physicalPortReps:[...Array(a.n)].map((_,i)=>0).map((_,i)=>a.comp.indexOf(i)),physicalPort10:{carrier:a.comp[10],sign:a.sg[10]},physicalPort16:{carrier:a.comp[16],sign:a.sg[16]},components:cs.length,words,calls,yes,no,peak,skipped,lbHist,distinctHistogram,c,out}
}
module.exports={blocks,graph,oddComponents,barrier,verifyGraph,certify};
