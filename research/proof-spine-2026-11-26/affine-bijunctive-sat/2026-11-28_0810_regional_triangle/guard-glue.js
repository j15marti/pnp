function replayBranch(q,certificate,arm){
const z=certificate.regional,t=z.results[arm].base,guard=z.results[arm].guard;if(z.anchor!==q.H[0]||JSON.stringify(z.vars)!==JSON.stringify(q.H.slice(1)))throw Error("chart mismatch");
const forms=z.forms.map(BigInt),vs=z.vars,ids=new Map(vs.map((v,i)=>[v,i])),rootPorts=new Map(q.roots.map(([p,v])=>[v,p]));if(vs.some((v,i)=>rootPorts.get(v)!==z.ports[i])||rootPorts.get(z.anchor)!==z.anchorPort)throw Error("port map");
const mask=v=>v.reduce((s,x)=>s|(1n<<BigInt(ids.get(x))),0n),par=x=>{let b=0;while(x){b^=1;x&=x-1n}return b};
const project=(w,from,to)=>to.reduce((s,x,i)=>s|(((w>>from.indexOf(x))&1)<<i),0);
let ops=0;const tick=()=>{if(++ops>1000000)throw Error("terminal cap")};
const tables=q.F.map(f=>{if(f.a.some(w=>!f.a.includes(w^((1<<f.v.length)-1))))throw Error("symmetry");let v=f.v.filter(x=>x!==z.anchor),a=f.a.filter(w=>!f.v.includes(z.anchor)||!((w>>f.v.indexOf(z.anchor))&1)).map(w=>project(w,f.v,v));if(guard&&v.includes(guard.carrier))a=a.filter(w=>((w>>v.indexOf(guard.carrier))&1)===guard.rhs);let scope=mask(v),obs=forms.flatMap((f,i)=>(f&scope)===f?[i]:[]);let words=a.map(w=>v.reduce((s,x,i)=>s|((BigInt((w>>i)&1))<<BigInt(ids.get(x))),0n));return{id:f.id,v,a,scope,obs,words}});
const adj=Array.from({length:2*forms.length},()=>new Set());let seed=0;if(guard){let i=forms.findIndex(m=>m===(1n<<BigInt(ids.get(guard.carrier))));if(i<0)throw Error('guard observation');adj[2*i+(guard.rhs^1)].add(2*i+guard.rhs)}for(const f of tables){for(let k=0;k<f.obs.length;k++)for(let l=k;l<f.obs.length;l++){let i=f.obs[k],j=f.obs[l],allowed=new Set();for(const w of f.words){tick();allowed.add(2*par(w&forms[j])+par(w&forms[i]));if(allowed.size===4)break}for(let a=0;a<2;a++)for(let b=0;b<2;b++)if(!allowed.has(a+2*b)){let x=2*i+a,y=2*j+b;if(x===(y^1))continue;adj[x].add(y^1);adj[y].add(x^1);seed++}}}
const paths=new Map();function reach(x){if(paths.has(x))return paths.get(x);let parent=new Map([[x,-1]]),Q=[x];for(let j=0;j<Q.length;j++)for(const y of adj[Q[j]]){tick();if(!parent.has(y)){parent.set(y,Q[j]);Q.push(y)}}paths.set(x,parent);return parent}
const removed=new Map(),tab=new Map(tables.map(f=>[f.id,f]));for(const [id,w,[a,b]] of t.pruneLog){let f=tab.get(id),k=f?.a.indexOf(w);if(k===undefined||k<0||!f.obs.includes(a>>1)||!f.obs.includes(b>>1)||par(f.words[k]&forms[a>>1])!==(a&1)||par(f.words[k]&forms[b>>1])!==(b&1)||!reach(a).has(b^1))throw Error("bad exclusion");if(!removed.has(id))removed.set(id,new Set());removed.get(id).add(w)}
const eq=t.eq.map(([m,b])=>[BigInt(m),b]),parents=[];for(const [m,b] of eq){let f=tables.find(f=>(m&f.scope)===m&&f.words.some((_,i)=>!removed.get(f.id)?.has(f.a[i]))&&f.words.every((w,i)=>removed.get(f.id)?.has(f.a[i])||par(w&m)===b));if(!f)throw Error("equation missing local parent");parents.push(f.id)}
return{arm,guard,eq:t.eq,parents,excluded:t.pruneLog.length,seed,ops,paths:paths.size};}

function glue(z,child){
let n=z.vars.length,mask=(1n<<BigInt(n))-1n,enc=([x,b])=>BigInt(x)|(BigInt(b)<<BigInt(n)),root=z.results[0].base.eq.map(enc),A=child[0].eq.map(enc),B=child[1].eq.map(enc);
const basis=new Map();let work=0;
function add(vec,tag){let x=vec,t=tag;while(x){work++;let k=x.toString(2).length-1;if(!basis.has(k)){basis.set(k,[x,t]);return null}let [v,u]=basis.get(k);x^=v;t^=u}return t}
let deps=[];[...A,...B].forEach((x,i)=>{let d=add(x,1n<<BigInt(i));if(d!==null)deps.push(d)});
function combo(V,t,off){let x=0n,indices=[];for(let i=0;i<V.length;i++)if((t>>BigInt(i+off))&1n){x^=V[i];indices.push(i)}return{x,indices}}
const unionRank=basis.size;basis.clear();for(let x of root)add(x,0n);const rootRank=basis.size;let newEq=[];
for(let t of deps){let a=combo(A,t,0),b=combo(B,t,A.length);if(a.x!==b.x)throw Error("intersection");if(add(a.x,0n)===null){let m=a.x&mask,rhs=Number(a.x>>BigInt(n));let ports=z.ports.filter((_,i)=>(m>>BigInt(i))&1n);if(ports.length%2)ports.push(z.anchorPort);newEq.push({mask:String(m),rhs,ports:ports.sort((a,b)=>a-b),parents0:a.indices,parents1:b.indices})}}
return{rootRank,childRanks:[A.length,B.length],unionRank,intersectionRank:A.length+B.length-unionRank,combinedRank:basis.size,newEq,work}
}
