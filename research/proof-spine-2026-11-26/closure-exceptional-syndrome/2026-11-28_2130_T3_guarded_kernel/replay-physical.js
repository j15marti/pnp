// node replay-physical.js /path/to/pinned/compile.js /path/to/pinned/benchmarks.json
const fs=require("node:fs"),crypto=require("node:crypto");
const K=require("./kernel.js"),A=require("./active-kernel.js"),J=require("./guard-audit.js");
const source=fs.readFileSync(process.argv[2],"utf8");
const compile=Function(source.slice(source.indexOf("function compile("),source.indexOf("function auditLocal("))+";return compile;")();
const corpus=JSON.parse(fs.readFileSync(process.argv[3],"utf8"));
const audit=JSON.parse(fs.readFileSync(__dirname+"/physical-equation-audit.json","utf8"));
for(const d of audit){
 const G=compile(corpus.instances.find(x=>"EB-"+x.id===d.alias)).network,bytes=JSON.stringify(G)+"\n";
 if(crypto.createHash("sha256").update(bytes).digest("hex")!==d.instanceID.split(":").pop()||Buffer.byteLength(bytes)*8!==d.N)throw Error("identity");
 const R=J.independentNative(G),E=K.eliminate(R.F,R.n),P=A.verifyProjection(R.F,E.log);
 let checked=0;
 for(const p of d.physicalProofs){
  const [u,v]=p.physicalPorts,x=R.m.get(R.root[u]),y=R.m.get(R.root[v]),rhs=p.physicalRhs^R.sign[u]^R.sign[v];
  if(x!==p.independentChart[0]||y!==p.independentChart[1]||rhs!==p.chartRhs)throw Error("adapter");
  const {certificateSHA256,...body}=p;
  if(crypto.createHash("sha256").update(JSON.stringify(body)+"\n").digest("hex")!==certificateSHA256)throw Error("certificate hash");
  for(let b=0;b<2;b++){const guard=[[x,b],[y,b^rhs^1]];if(JSON.stringify(guard)!==JSON.stringify(p.arms[b].guard)||!K.replay(P.F,R.n,p.arms[b].proof,guard).ok)throw Error("proof");checked++}
 }
 console.log(JSON.stringify({instance:d.instanceID,verifiedEquations:d.physicalProofs.length,checked}));
}
