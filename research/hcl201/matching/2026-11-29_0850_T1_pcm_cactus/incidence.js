
// Each row is a Boolean signed occupancy equation with RHS two.
// The exact response is implicit in a switched capacitated incidence graph.
// Tree edges are constrained by subtree sums; disjoint cycles have independent integer intervals.
function acquire(rs,H){
 const high=new Set(H), occ=new Map(), nr=rs.length, b=rs.map(()=>2), A=rs.map(()=>new Map());
 for(let i=0;i<nr;i++)for(const [x,s] of rs[i].lits){b[i]-=s;A[i].set(x,(A[i].get(x)||0)+(s?-1:1))}
 for(let i=0;i<nr;i++)for(const [x,a] of A[i])if(a&&!high.has(x)){if(!occ.has(x))occ.set(x,[]);occ.get(x).push([i,a])}
 for(const z of occ.values())if(z.length>2||z.some(([i,a])=>Math.abs(a)!==1))return {status:"NONINCIDENCE"};
 const g=nr, adj=Array.from({length:nr},()=>[]), sw=Array(nr).fill(0);
 for(const z of occ.values())if(z.length===2){let [[u,a],[v,k]]=z;adj[u].push([v,-a*k]);adj[v].push([u,-a*k])}
 for(let i=0;i<nr;i++)if(!sw[i]){sw[i]=1;let q=[i];for(let j=0;j<q.length;j++)for(const [v,s] of adj[q[j]]){let val=sw[q[j]]*s;if(!sw[v]){sw[v]=val;q.push(v)}else if(sw[v]!==val)return {status:"UNSWITCHABLE"}}}
 let hasGround=[...occ.values()].some(z=>z.length===1), n=nr+Number(hasGround), root=hasGround?g:0, edges=[], em=new Map();
 for(const [x,z] of occ){let [u,a]=z[0],v=z.length===2?z[1][0]:g; a*=sw[u];if(u>v){[u,v]=[v,u];a=-a}let flip=a===-1;if(flip){for(const [r,k] of z)b[r]-=k}let key=u+":"+v;if(!em.has(key)){em.set(key,edges.length);edges.push({u,v,vars:[]})}edges[em.get(key)].vars.push([x,Number(flip)])}
 let G=Array.from({length:n},()=>[]);edges.forEach((e,i)=>{G[e.u].push([e.v,i]);G[e.v].push([e.u,i])});
 let par=Array(n).fill(-1),pe=Array(n).fill(-1),q=[root];par[root]=root;for(let j=0;j<q.length;j++)for(const [v,e] of G[q[j]])if(par[v]<0){par[v]=q[j];pe[v]=e;q.push(v)}
 if(q.length!==n)return {status:"DISCONNECTED"};
 let tree=new Set(pe.filter(e=>e>=0)),chords=edges.map((_,i)=>i).filter(i=>!tree.has(i)),cuts=[];
 for(let v of q.slice(1)){let S=new Set([v]);for(let j=0;j<q.length;j++)if(S.has(par[q[j]]))S.add(q[j]);let e=edges[pe[v]],sign=S.has(e.u)?1:-1,cr=[];
 for(let c of chords){let f=edges[c],z=Number(S.has(f.u))-Number(S.has(f.v));if(z)cr.push([c,z])}
 
 cuts.push({v,e:pe[v],S:[...S].filter(i=>i<nr),ground:S.has(g),sign,cr})}
 return {status:"EXACT",H,rs,b,A:A.map(m=>[...m]),sw,hasGround,root,edges,cuts,chords,n};
}
function evaluate(T,h){
 if(T.cuts.some(c=>c.cr.length>1))throw Error("not a cactus: use cut oracle or general flow");
 let {rs,b,A,sw,hasGround,edges,cuts,chords}=T, ds=b.map((z,i)=>sw[i]*(z-A[i].reduce((s,[x,a])=>s+(h.has(x)?a*h.get(x):0),0)));
 if(!hasGround&&ds.reduce((s,x)=>s+x,0)!==0)return {ok:false,reason:"total"};
 let L=new Map(chords.map(c=>[c,0])),U=new Map(chords.map(c=>[c,edges[c].vars.length])),f=Array(edges.length).fill(0),base=[];
 for(let cut of cuts){let d=cut.S.reduce((s,i)=>s+ds[i],0);if(cut.ground)d-=ds.reduce((s,x)=>s+x,0);let p=cut.sign*d,cap=edges[cut.e].vars.length;
 if(!cut.cr.length){if(p<0||p>cap)return {ok:false,reason:"bridge",edge:cut.e};f[cut.e]=p}
 else{let [c,k]=cut.cr[0],a=-cut.sign*k,lo=a===1?-p:p-cap,hi=a===1?cap-p:p;L.set(c,Math.max(L.get(c),lo));U.set(c,Math.min(U.get(c),hi));base.push([cut.e,p,a,c])}}
 for(let c of chords){if(L.get(c)>U.get(c))return {ok:false,reason:"cycle",edge:c};f[c]=L.get(c)}
 for(let [e,p,a,c] of base)f[e]=p+a*f[c];
 let lift=new Map(h);edges.forEach((e,i)=>{if(f[i]<0||f[i]>e.vars.length)throw Error("flow bounds");e.vars.forEach(([x,flip],j)=>lift.set(x,Number(j<f[i])^flip))});
 // Cancelled private carriers are irrelevant, but need a physical value for replay.
 for(let r of rs)for(let [x] of r.lits)if(!lift.has(x))lift.set(x,0);
 for(let r of rs)if(r.lits.reduce((s,[x,k])=>s+(lift.get(x)^k),0)!==2)throw Error("source lift");
 return {ok:true,lift:[...lift]};
}
module.exports={acquire};