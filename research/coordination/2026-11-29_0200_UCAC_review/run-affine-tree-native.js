// Run: node run-affine-tree-native.js benchmarks.json compile.js instance-registry-v1.json
const fs=require("node:fs"), crypto=require("node:crypto");
const base=fs.readFileSync(__dirname+"/tree-deficit.js","utf8"), {affineTree}=require("./affine-tree.js");
const m={exports:{}};
new Function("module","custom",base.replace("const result=solve(F.map","const result=custom(F.map"))(m,F=>affineTree(F,m.exports.plan,12));
const cc=fs.readFileSync(process.argv[3],"utf8"),compile=new Function(cc.slice(cc.indexOf("function compile"),cc.indexOf("function auditLocal"))+"\nreturn compile;")();
const B=JSON.parse(fs.readFileSync(process.argv[2],"utf8")),R=JSON.parse(fs.readFileSync(process.argv[4],"utf8")),sha=s=>crypto.createHash("sha256").update(s).digest("hex");
let out=[];
for(const id of ["JOINT-24","RANDOM-3CNF-40"]){const x=B.instances.find(x=>x.id===id),G=compile({nvars:x.nvars,dimacs:x.dimacs}),s=JSON.stringify(G.network)+"\n",r=R.instances.find(r=>r.alias==="EB-"+id);if(sha(s)!==r.sha256||Buffer.byteLength(s)*8!==r.N_bits||sha(x.dimacs)!==r.source_cnf.sha256)throw Error("auth");out.push({id:r.alias,sha:r.sha256,N:r.N_bits,guard:"EMPTY",residual:"ROOT",...m.exports.native(G.network)})}
const F=[{a:[1n,2n],s:[0n]},{a:[4n,8n],s:[0n]},{a:[5n,10n],s:[1n,2n,3n]}];
console.log(JSON.stringify({native:out,nonAffineHole:affineTree(F,m.exports.plan,2)},null,2));
