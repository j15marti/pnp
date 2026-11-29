// node replay.js /path/to/benchmarks.json /path/to/compile.js /path/to/instance-registry-v1.json /path/to/defect-packing.json
// Fetch dependencies at the pins in report.md. All local modules are in this directory.
const fs=require("node:fs"),crypto=require("node:crypto"),assert=require("node:assert/strict");
const read=p=>fs.readFileSync(p,"utf8"),local=p=>JSON.parse(read(__dirname+"/"+p)),digest=s=>crypto.createHash("sha256").update(s,"ascii").digest("hex");
const [corpusPath,compilerPath,registryPath,packingPath]=process.argv.slice(2);
if(!packingPath)throw Error("usage: node replay.js corpus compiler registry packing");
const C=JSON.parse(read(corpusPath)),R=JSON.parse(read(registryPath)),s=read(compilerPath);
const compile=new Function(s.slice(s.indexOf("function compile"),s.indexOf("function auditLocal"))+";return compile")();
const P=require("./native-pilot.js"),I=require("./independent-source.js"),K=require("./global-period-cut.js"),Q=require("./gauge-pair-check.js"),G=require("./gauge-pair.js"),W=require("./weighted-block-period.js"),L=require("./costed-glue.js");
const D=local("native-pilot.json"),A=local("gauge-pair.json"),expected=local("gauge-pair-check.json"),cuts=local("global-period-cut.json");
const audit=[];
for(const c of D.certs){
 const x=c.id==="SAT-CONTROL"?{nvars:3,dimacs:"p cnf 3 2\n1 2 3 0\n-1 -2 3 0\n"}:C.instances.find(x=>x.id===c.id);
 const net=compile(x).network,bytes=JSON.stringify(net)+"\n",r=R.instances.find(x=>x.alias==="EB-"+c.id);
 assert.equal(digest(bytes),c.hash);assert.equal(Buffer.byteLength(bytes,"ascii")*8,c.N);assert.equal(P.sha(bytes),c.hash);
 if(r){assert.equal(r.sha256,c.hash);assert.equal(r.N_bits,c.N);assert.equal(r.source_cnf.sha256,digest(x.dimacs));assert.equal(r.source_cnf.N_bits,Buffer.byteLength(x.dimacs,"ascii")*8)}
 let {F}=I.independent(net),F0=F;
 assert.deepEqual(F,P.native(net).factors);
 for(const e of c.result.events){let scope=[...new Set(e.parents.flatMap(f=>f.vars))].filter(v=>v!==e.v).sort((a,b)=>a-b);assert.deepEqual(scope,e.vars)}
 assert.equal(P.check(F,c.result).ok,true);
 for(const e of c.result.events){F=F.filter(t=>!t.vars.includes(e.v));F.push({vars:e.vars,rows:e.rows})}
 const row=A.find(x=>x.id===c.id);assert.equal(digest(JSON.stringify(c.result.events)),row.parentCertificate);
 assert.deepEqual({id:c.id,hash:c.hash,N:c.N,initial:K.chart(F0),residual:K.chart(F),residualId:"sha256:"+digest(JSON.stringify(F))},cuts.find(x=>x.id===c.id));
 const q=Q.verifyGauge(F,row,digest);assert.deepEqual({id:c.id,hash:c.hash,N:c.N,parentCertificate:row.parentCertificate,certificateHash:digest(JSON.stringify(row)),...q},expected.find(x=>x.id===c.id));
 assert.deepEqual({id:c.id,hash:c.hash,N:c.N,parentCertificate:row.parentCertificate,...G.gaugePair(F,digest,K.chart)},row);
 if(c.result.status==="SAT"){const a=P.native(net),map=new Map(c.result.witness),bits=Array.from({length:net.types.length*4},(_,i)=>{let [v,s]=a.find(i);return (map.get(v)||0)^s});assert(net.edges.every(([u,v,s])=>(bits[u]^bits[v])===s));assert(net.types.every((t,i)=>{let w=bits.slice(4*i,4*i+4);return t==="E"?w.every(b=>b===w[0]):w.reduce((a,b)=>a+b,0)===2}))}
 audit.push({id:c.id,native:c.result.status,orientation:row.status,companion:P.cnfRun(x).status});
}
for(const x of local("costed-glue.json"))assert.deepEqual(L.experiment(x.n,x.q,x.twist,x.remove),x);
const x=C.instances.find(x=>x.id==="RANDOM-3CNF-40");assert.equal(digest(x.dimacs),"cfaccaa692ef736e2b5eaadde2eda83ca7351e30cf066237fbe5c63eedb55e67");assert.equal(digest(read(packingPath)),"0d785ca0e8c1107a8473592b46e3243fb8911897fc3cdbe1e0c9826e73846abc");
const F=x.dimacs.trim().split("\n").slice(1).map(l=>l.trim().split(/\s+/).map(Number).slice(0,-1)),B=JSON.parse(read(packingPath)).packing.cert;
for(const row of local("weighted-block-period.json"))assert.deepEqual(W.weightedBlocks(F,B,row.guard),row);
console.log(JSON.stringify({verified:audit,weightedGlueControls:local("costed-glue.json").length,weightedBlockCharts:2},null,2));
