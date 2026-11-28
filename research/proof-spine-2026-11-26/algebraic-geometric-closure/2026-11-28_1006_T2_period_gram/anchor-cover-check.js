// CLI: node anchor-cover-check.js native.eb.json anchor-certificate.json
// Input: exact native bytes, not a source CNF or reference refutation.
const fs=require('fs'),crypto=require('crypto');
const assert=(x,msg)=>{if(!x)throw Error(msg)};
const raw=fs.readFileSync(process.argv[2]),c=JSON.parse(fs.readFileSync(process.argv[3],'utf8'));
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
assert(c.problem_id==='STRICT-EB4-v1'&&c.instance_id==='STRICT-EB4-v1:sha256:'+sha(raw)&&c.original_N_bits===8*raw.length,'identity');
assert(c.proof.keys.length===7,'keys');
const g=JSON.parse(raw),n=4*g.types.length,adj=Array.from({length:n},()=>[]),seen=new Set(),degree=new Uint8Array(n);
const edge=(a,b,s)=>{adj[a].push([b,s]);adj[b].push([a,s]);};
for(const [a,b,s] of g.edges){assert(a>=0&&a<n&&b>=0&&b<n&&Number.isInteger(a)&&Number.isInteger(b)&&(s===0||s===1)&&a>>2!==b>>2,'edge');let k=[a>>2,b>>2].sort((x,y)=>x-y).join(',');assert(!seen.has(k),'parallel');seen.add(k);degree[a]++;degree[b]++;edge(a,b,s)}
assert(degree.every(x=>x===1)&&g.types.every(t=>t==='B'||t==='E'),'ports/types');
for(let i=0;i<g.types.length;i++)if(g.types[i]==='E')for(let j=1;j<4;j++)edge(4*i,4*i+j,0);
const root=new Int32Array(n).fill(-1),sign=new Uint8Array(n);let traversals=0;
for(let a=0;a<n;a++)if(root[a]<0){root[a]=a;let Q=[a];for(let i=0;i<Q.length;i++){let p=Q[i];for(let [q,s] of adj[p]){traversals++;let b=sign[p]^s;if(root[q]<0){root[q]=a;sign[q]=b;Q.push(q)}else assert(root[q]===a&&sign[q]===b,'signed equality conflict')}}}
const owners=c.original_ids.affected_B_vertices,ports=c.original_ids.anchor_ports,all=[...new Set(owners.flatMap(i=>[0,1,2,3].map(j=>root[4*i+j])))].sort((a,b)=>a-b);assert(owners.every(i=>g.types[i]==='B')&&all.length<=12,'local owners');
const value=(w,p)=>((w>>all.indexOf(root[p]))&1)^sign[p];assert([0,...ports].every(p=>all.includes(root[p])),'boundary');let keys=new Set(),words=0;
for(let w=0;w<2**all.length;w++){if(value(w,0)!==0)continue;if(!owners.every(i=>[0,1,2,3].reduce((s,j)=>s+value(w,4*i+j),0)===2))continue;words++;keys.add(ports.reduce((s,p,i)=>s+(value(w,p)<<i),0))}
const K=[...keys].sort((a,b)=>a-b);assert(JSON.stringify(K)===JSON.stringify(c.proof.keys),'anchor coverage');
for(let [i,key] of K.entries()){let pins=[[0,0],...ports.map((p,j)=>[p,(key>>j)&1])];let rec=c.proof.guard_records[i];assert(JSON.stringify(pins)===JSON.stringify(rec.pins),'guard pins');let gd=sha(JSON.stringify(pins)+'\n');assert(gd===rec.guard_sha256&&rec.guard_id==='GUARD-v1:sha256:'+sha(JSON.stringify(['PNP-GUARD-v1',c.instance_id,'EB-PORT-PINS-v1',gd])+'\n'),'guard id')}
console.log(JSON.stringify({status:'VERIFIED_EXHAUSTIVE_COVER',instance:c.instance_id,N:c.original_N_bits,keys:K,localWords:words,localCarriers:all,traversals,certificate:sha(fs.readFileSync(process.argv[3]))}));
