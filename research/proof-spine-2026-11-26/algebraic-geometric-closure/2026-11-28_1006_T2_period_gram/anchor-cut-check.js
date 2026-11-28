// CLI: node anchor-cut-check.js native.eb.json anchor-certificate.json
// Input: exact native bytes, not a source CNF or reference refutation.
const fs=require('fs'),crypto=require('crypto');
const assert=(x,msg)=>{if(!x)throw Error(msg)};
const raw=fs.readFileSync(process.argv[2]),c=JSON.parse(fs.readFileSync(process.argv[3],'utf8'));
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
assert(c.problem_id==='STRICT-EB4-v1'&&c.instance_id==='STRICT-EB4-v1:sha256:'+sha(raw)&&c.original_N_bits===8*raw.length,'identity');
assert(c.proof.keys.length===7,'anchor guard count');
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
const high=new Set([...occ.keys()].filter(x=>occ.get(x)>2)),gp=root[0],gb=sign[0];assert(high.has(gp),'gauge carrier');
for(let f of F)assert(f.A.every(w=>f.A.includes(w^((1<<f.v.length)-1))),'complement');
const ports=[...high].filter(p=>p!==gp).sort((a,b)=>a-b),m=ports.length,bit=i=>1n<<BigInt(i),par=x=>{let p=0;while(x){p^=1;x&=x-1n}return p};
function rank(rows){let B=new Map();for(let a of rows){while(a){let p=a.toString(2).length-1;if(B.has(p))a^=B.get(p);else{B.set(p,a);break}}}return B}
function red(a,B){for(let p of [...B.keys()].sort((a,b)=>b-a))if(a&bit(p))a^=B.get(p);return a}
const R=F.map(f=>{let u=f.v.filter(x=>x!==gp),A=[...new Set(f.A.filter(w=>!f.v.includes(gp)||((w>>f.v.indexOf(gp))&1)===gb).map(w=>project(w,f.v,u)))].sort((a,b)=>a-b);return {v:u.map(p=>ports.indexOf(p)),A}}).filter(f=>f.A.length!==2**f.v.length);
assert(R.every(f=>f.v.every(x=>x>=0)),'gauge projection');let tests=0,shiftTests=0,hullTests=0;
function close(pins){let G=R.map(f=>({v:f.v,A:f.A.slice()})),B=rank(pins.filter(p=>p[0]!==0).map(([p,b])=>bit(ports.indexOf(root[p])+1)^BigInt(b^sign[p])));
 while(true){if(G.some(f=>!f.A.length)||B.has(0))return null;let old=B.size,total=G.reduce((s,f)=>s+f.A.length,0),rows=[...B.values()];
 for(let f of G){for(let u=1;u<2**f.v.length;u++){let b=par(BigInt(u&f.A[0]));hullTests+=f.A.length;if(f.A.every(w=>par(BigInt(u&w))===b)){let z=BigInt(b);for(let i=0;i<f.v.length;i++)if(u>>i&1)z^=bit(f.v[i]+1);rows.push(z)}}}
 B=rank(rows);if(B.has(0))return null;
 G=G.map(f=>{let forms=f.v.map(p=>red(bit(p+1),B));return{v:f.v,A:f.A.filter(w=>{tests++;return !rank(forms.map((a,j)=>a^BigInt((w>>j)&1))).has(0)})}});
 if(G.some(f=>!f.A.length))return null;if(old===B.size&&total===G.reduce((s,f)=>s+f.A.length,0))return {G,B};}
}
function active(f,B){let forms=f.v.map(p=>red(bit(p+1),B)>>1n),bs=[],ix=[];for(let j=0;j<forms.length;j++)if(red(forms[j],rank(bs))){bs.push(forms[j]);ix.push(j)}
 let S=new Set(f.A.map(w=>ix.reduce((s,j,i)=>s+(((w>>j)&1)<<i),0)));assert(S.size===f.A.length,'lossy chart');let first=[...S][0],periods=[];
 for(let z of S){let t=z^first;shiftTests+=S.size;if([...S].every(w=>S.has(w^t)))periods.push(t)}
 let P=rank(periods.map(BigInt));assert(periods.length===2**P.size,'period subspace');let C=[];
 for(let u=1;u<2**bs.length;u++)if([...P.values()].every(t=>!par(t&BigInt(u)))){let f=0n;for(let j=0;j<bs.length;j++)if(u>>j&1)f^=bs[j];C.push(f)}
 return [...rank(C).values()];
}
function profile(z){let M=z.G.map(f=>active(f,z.B)),suffix=Array(M.length+1);suffix[M.length]=new Map();for(let i=M.length-1;i>=0;i--)suffix[i]=rank([...M[i],...suffix[i+1].values()]);let r=suffix[0].size,L=new Map(),cuts=[];
 for(let i=0;i<M.length;i++){L=rank([...L.values(),...M[i]]);cuts.push(L.size+suffix[i+1].size-r)}return {rank:z.B.size,active_rank:r,cut:cuts[c.proof.cut_index-1],max_cut:Math.max(0,...cuts),words:z.G.reduce((s,f)=>s+f.A.length,0)};
}
let rootProfile=profile(close([[0,0]]));assert(rootProfile.cut===c.proof.root_cut,'root cut');let results=[];
for(let [i,rec] of c.proof.guard_records.entries()){let z=close(rec.pins),expected=c.proof.branch_results[i];if(!z){assert(expected.status==='UNSAT','unexpected NO');results.push({key:c.proof.keys[i],status:'UNSAT'});continue}let got=profile(z);for(let k of Object.keys(got))assert(got[k]===expected[k],k+' mismatch '+i+' '+got[k]+' '+expected[k]);results.push({key:c.proof.keys[i],...got})}
console.log(JSON.stringify({status:'VERIFIED_CUT_PROFILES',source:sha(raw),rootProfile,results,traversals,projectionVisits,scans,tests,shiftTests,hullTests,certificate:sha(fs.readFileSync(process.argv[3]))}));
