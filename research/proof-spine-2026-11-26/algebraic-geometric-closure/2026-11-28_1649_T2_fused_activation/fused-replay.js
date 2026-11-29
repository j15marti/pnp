// CLI: node prefix27-check.js joint24.eb.json prefix27-certificate.json
// Input: exact native bytes, not a source CNF or reference refutation.
const fs=require('fs'),crypto=require('crypto');
const assert=(x,msg)=>{if(!x)throw Error(msg)};
const raw=fs.readFileSync(process.argv[2]),c=JSON.parse(fs.readFileSync(process.argv[3],'utf8'));
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
assert(c.problem_id==='STRICT-EB4-v1'&&c.instance_id==='STRICT-EB4-v1:sha256:'+sha(raw)&&c.original_N_bits===8*raw.length,'identity');
assert(c.guard_id==='EMPTY'&&c.residual_id==='ROOT','root decision');
const g=JSON.parse(raw),n=4*g.types.length,adj=Array.from({length:n},()=>[]),seen=new Set(),degree=new Uint8Array(n);
const edge=(a,b,s)=>{adj[a].push([b,s]);adj[b].push([a,s]);};
for(const [a,b,s] of g.edges){assert(a>=0&&a<n&&b>=0&&b<n&&Number.isInteger(a)&&Number.isInteger(b)&&(s===0||s===1)&&a>>2!==b>>2,'edge');let k=[a>>2,b>>2].sort((x,y)=>x-y).join(',');assert(!seen.has(k),'parallel');seen.add(k);degree[a]++;degree[b]++;edge(a,b,s)}
assert(degree.every(x=>x===1)&&g.types.every(t=>t==='B'||t==='E'),'ports/types');
for(let i=0;i<g.types.length;i++)if(g.types[i]==='E')for(let j=1;j<4;j++)edge(4*i,4*i+j,0);
const root=new Int32Array(n).fill(-1),sign=new Uint8Array(n);let traversals=0;
for(let a=0;a<n;a++)if(root[a]<0){root[a]=a;let Q=[a];for(let i=0;i<Q.length;i++){let p=Q[i];for(let [q,s] of adj[p]){traversals++;let b=sign[p]^s;if(root[q]<0){root[q]=a;sign[q]=b;Q.push(q)}else assert(root[q]===a&&sign[q]===b,'signed equality conflict')}}}
const factors=[],dedup=new Set(),occ=new Map();
for(let i=0;i<g.types.length;i++)if(g.types[i]==='B'){
 const ports=[0,1,2,3].map(j=>4*i+j),v=[...new Set(ports.map(p=>root[p]))].sort((a,b)=>a-b),A=[];
 for(let w=0;w<2**v.length;w++)if(ports.reduce((s,p)=>s+(((w>>v.indexOf(root[p]))&1)^sign[p]),0)===2)A.push(w);
 const key=JSON.stringify([v,A]);if(dedup.has(key))continue;dedup.add(key);factors.push({v,A});for(let p of ports)occ.set(root[p],(occ.get(root[p])||0)+1);
}
let F=factors.slice(),low=[...occ.keys()].filter(x=>occ.get(x)<=2),projectionVisits=0,scans=0;
function project(w,v,u){let r=0;for(let j=0;j<u.length;j++)r|=((w>>v.indexOf(u[j]))&1)<<j;return r}
const idx=new Map();function add(f){for(let x of f.v){if(!idx.has(x))idx.set(x,new Set());idx.get(x).add(f)}}
for(let f of F)add(f);
while(low.length){let best=null;for(let x of low){let hit=[...(idx.get(x)||[])],v=[...new Set(hit.flatMap(f=>f.v))].sort((a,b)=>a-b);scans+=1+hit.length;if(best===null||v.length<best.v.length||(v.length===best.v.length&&x<best.x))best={x,hit,v};if(v.length===0)break}
 const {x,hit,v}=best;low=low.filter(y=>y!==x);if(!hit.length)continue;assert(v.length<=12,'projection cap');const u=v.filter(y=>y!==x),A=[];
 for(let w=0;w<2**u.length;w++){let ok=false;for(let b=0;b<2;b++){let z=0;for(let j=0;j<v.length;j++)z|=(v[j]===x?b:((w>>u.indexOf(v[j]))&1))<<j;let pass=true;for(let f of hit){projectionVisits++;if(!f.A.includes(project(z,v,f.v))){pass=false;break}}ok||=pass}if(ok)A.push(w)}
 F=F.filter(f=>!hit.includes(f));for(let f of hit)for(let y of f.v)idx.get(y).delete(f);if(A.length!==2**u.length){let f={v:u,A};F.push(f);add(f)}
}
const high=new Set([...occ.keys()].filter(x=>occ.get(x)>2)),gauge=c.internal_guard.port,gp=root[gauge],gb=sign[gauge];assert(high.has(gp),'gauge carrier');
for(let f of F)assert(f.A.every(w=>f.A.includes(w^((1<<f.v.length)-1))),'complement');
F=F.map(f=>{let u=f.v.filter(x=>x!==gp),A=[...new Set(f.A.filter(w=>!f.v.includes(gp)||((w>>f.v.indexOf(gp))&1)===gb).map(w=>project(w,f.v,u)))].sort((a,b)=>a-b);return {v:u,A}}).filter(f=>f.A.length!==2**f.v.length);
let visits=0,filterVisits=0;
function conflict(F,pins){let a=new Map(pins);while(true){let changed=false;for(let i=F.length-1;i>=0;i--){let f=F[i],allowed=[];for(let w of f.A){visits++;if(f.v.every((x,j)=>!a.has(x)||a.get(x)===((w>>j)&1)))allowed.push(w)}if(!allowed.length)return true;for(let j=0;j<f.v.length;j++){let x=f.v[j],b=(allowed[0]>>j)&1;if(!a.has(x)&&allowed.every(w=>((w>>j)&1)===b)){a.set(x,b);changed=true}}}if(!changed)return false}}
function admit(F,a,b,x,y){F=F.map(f=>{if(!f.v.includes(a)||!f.v.includes(b))return f;let i=f.v.indexOf(a),j=f.v.indexOf(b);filterVisits+=f.A.length;return {v:f.v,A:f.A.filter(w=>!(((w>>i)&1)===x&&((w>>j)&1)===y))}});F.push({v:[a,b],A:[0,1,2,3].filter(w=>w!==(x+2*y))});return F}
let admissions=0;let trace=[];for(let t of c.proof.admissions){let [p,q]=t.ports,[x,y]=t.bad,a=root[p],b=root[q];assert(a!==b&&a!==gp&&b!==gp&&high.has(a)&&high.has(b),'carrier map');x^=sign[p];y^=sign[q];let before=visits;assert(conflict(F,[[a,x],[b,y]]),'bad proof admission '+admissions);F=admit(F,a,b,x,y);admissions++;trace.push({p,q,x,y,visits:visits-before});}
assert(conflict(F,[]),'terminal missing');console.log(JSON.stringify({status:'UNSAT',source:sha(raw),N:8*raw.length,admissions,traversals,projectionVisits,scans,visits,filterVisits,trace,certificate:sha(fs.readFileSync(process.argv[3]))}));
