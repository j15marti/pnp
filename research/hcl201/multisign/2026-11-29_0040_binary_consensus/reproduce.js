// node reproduce.js /path/to/pinned/compile.js /path/to/pinned/benchmarks.json /path/to/pinned/instance-registry-v1.json
const fs=require("node:fs"), crypto=require("node:crypto");
const {nativeChart,eliminate,clauses,probeSolver,independentDPLL,verifyPorts,replay,lift}=require("./filtered-consensus");
const sha=s=>crypto.createHash("sha256").update(s,"ascii").digest("hex");
const cs=fs.readFileSync(process.argv[2],"utf8"),compile=new Function(cs.slice(cs.indexOf("function compile"),cs.indexOf("function auditLocal"))+"return compile;")();
const corpus=JSON.parse(fs.readFileSync(process.argv[3],"utf8")),registry=JSON.parse(fs.readFileSync(process.argv[4],"utf8")),expected=require("./filtered-results.json");
function run(x,r){const g=compile({dimacs:x.dimacs,nvars:x.nvars}).network,b=JSON.stringify(g)+"\n";
if(r&&(sha(b)!==r.sha256||8*b.length!==r.N_bits||sha(x.dimacs)!==r.source_cnf.sha256||8*x.dimacs.length!==r.source_cnf.N_bits))throw Error("auth");
const ch=nativeChart(g),portReplayVisits=verifyPorts(g,ch.port),el=eliminate(ch.F),cc=clauses(el.F),n=cc.vars.length;
if(!el.F.every(f=>f.rows.every(w=>f.rows.includes(w^((1<<f.vars.length)-1)))))throw Error("gauge");
const C=n?cc.C.concat([[-1]]):cc.C,hybrid=probeSolver(C,n,{consensus:true,rounds:10}),audit=replay(C,n,hybrid);
return {g,ch,el,cc,C,hybrid,audit,hash:sha(b),N:8*b.length,chartHash:sha(JSON.stringify(el.F)),portReplayVisits};}
for(const e of expected.roots){const x=corpus.instances.find(x=>x.id===e.id),r=registry.instances.find(x=>x.alias==="EB-"+e.id),z=run(x,r);
if(z.chartHash!==e.chartHash||JSON.stringify(z.hybrid)!==JSON.stringify(e.hybrid)||JSON.stringify(z.audit)!==JSON.stringify(e.audit))throw Error("replay mismatch "+e.id);
console.log(e.id,z.hybrid.result,z.audit);}
for(const e of expected.controls){const n=e.n,c=[];for(let i=1;i<n;i++)c.push([-i,i+1],[i,-i-1]);c.push([1]);if(e.unsat)c.push([-n]);
const dimacs="p cnf "+n+" "+c.length+"\n"+c.map(a=>a.join(" ")+" 0\n").join(""),z=run({nvars:n,dimacs},null),q=independentDPLL(z.C,z.cc.vars.length);
if(z.hash!==e.hash||z.N!==e.N||(q.result===false)!==e.unsat||q.result===null)throw Error("control mismatch");
if(!e.unsat)console.log("lift",n,lift(z.g,z.ch,z.el,z.cc,q.result));else console.log("control UNSAT",n,z.audit);}
