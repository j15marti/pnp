function independentNative(G){
 let n=4*G.types.length,adj=Array.from({length:n},()=>[]),checks=0;function add(a,b,s){adj[a].push([b,s]);adj[b].push([a,s])}for(let [a,b,s] of G.edges)add(a,b,s);G.types.forEach((t,v)=>{if(t==="E")for(let j=1;j<4;j++)add(4*v,4*v+j,0)});
 let root=new Int32Array(n).fill(-1),sign=new Uint8Array(n);for(let v=0;v<n;v++)if(root[v]<0){let q=[v];root[v]=v;for(let i=0;i<q.length;i++){let x=q[i];for(let [y,s] of adj[x]){checks++;if(root[y]<0){root[y]=v;sign[y]=sign[x]^s;q.push(y)}else if(root[y]!==v||sign[y]!== (sign[x]^s))throw Error("edge parity")}}}
 let m=new Map(),F=[];for(let v=0;v<G.types.length;v++)if(G.types[v]==="B"){let q=[0,1,2,3].map(j=>{let p=4*v+j;if(!m.has(root[p]))m.set(root[p],m.size);return [m.get(root[p]),sign[p]]}),S=[...new Set(q.map(x=>x[0]))].sort((a,b)=>a-b),T=[];for(let u=0;u<1<<S.length;u++){checks++;if(q.map(([r,s])=>((u>>S.indexOf(r))&1)^s).reduce((a,b)=>a+b,0)===2)T.push(u)}F.push({S,T,ids:[v]})}return {F,n:m.size,root,sign,m,checks}
}

function lift(F,log,w){let a={...w},stack=[];F=F.map(f=>({...f}));for(let e of log){let J=F.filter(f=>f.S.includes(e.v));stack.push([e.v,J]);F=F.filter(f=>!f.S.includes(e.v));F.push({S:e.scope,T:e.rows,ids:J.flatMap(f=>f.ids)})}for(let i=stack.length-1;i>=0;i--){let [v,J]=stack[i],hit=false;for(let b=0;b<2;b++){a[v]=b;if(J.every(f=>f.T.includes(f.S.reduce((z,x,j)=>z|((a[x]??0)<<j),0)))){hit=true;break}}if(!hit)throw Error("lift")}return a}

function fullCheck(G,R,a){let x=Array.from(R.root,(r,i)=>(a[R.m.get(r)]??0)^R.sign[i]),ok=G.edges.every(([u,v,s])=>(x[u]^x[v])===s)&&G.types.every((t,v)=>{let z=x.slice(4*v,4*v+4);return t==="B"?z.reduce((a,b)=>a+b,0)===2:z.every(y=>y===z[0])});return {ok,ports:x.length,vertices:G.types.length,edges:G.edges.length,witness:x.join("")}}
module.exports={independentNative,lift,fullCheck};
