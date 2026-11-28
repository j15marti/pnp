// Node.js; use only pinned inputs and locally committed routines.
// Usage: node replay.js compile.js benchmarks.json instance-registry-v1.json indexed-interface.js
const fs=require("node:fs"), path=require("node:path"), read=p=>fs.readFileSync(p,"utf8"), own=p=>read(path.join(__dirname,p));
const [c,b,r,p]=process.argv.slice(2).map(read), corpus=JSON.parse(b),reg=JSON.parse(r);
const compile=Function(c.slice(c.indexOf("function compile("),c.indexOf("function auditLocal("))+";return compile")();
const sha=Function(p.slice(0,p.indexOf("function experiment("))+";return sha")();
if(sha("abc")!=="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad")throw Error("sha");
const pre=Function(p.slice(p.indexOf("function experiment("),p.indexOf("const projected=F"))+`return {g,dig,N,cnfSha,mapSha,n,H,rows,roots:[...roots],F,steps,init,initialForced,wordChecks,joins,hops,projOps,verifyOps,scans,maxBucket};}\nreturn experiment`)();
function root(id){const x=id==="SAT-CONTROL"?{id,nvars:3,dimacs:"p cnf 3 1\n1 2 3 0\n"}:corpus.instances.find(x=>x.id===id),ex=reg.instances.find(z=>z.alias==="EB-"+id);const q=pre(x,ex,compile,sha);if(!ex&&q.dig!=="a239af056a64253ad0b17eab6ff971a422efbd0f62c11a849ba5809818a9fc1e")throw Error("SAT control auth");return q}
for(const id of ["JOINT-24","RANDOM-3CNF-40","SAT-CONTROL"]){let q=root(id);for(const [src,suffix] of [["regional.js",".json"],["regional-retraction.js","-retraction.json"]]){let f=Function(own(src)+";return regional")(),z=f(q,sha),old=JSON.parse(own(id+suffix)).regional;if(JSON.stringify(z)!==JSON.stringify(old))throw Error("regional mismatch "+id+suffix);console.log(id,suffix,"OK",z.spent)}}
let raw=own("JOINT-24-retraction.json"),co=JSON.parse(raw),q=root("JOINT-24");if(sha(raw)!=="21f2dbbf60a7c1e35a0b35adaeb242c0b14172f7613b9b85b0df4f684f63e99d")throw Error("parent digest");
let terminal=Function(own("terminal-check.js")+";return terminal")(),t=terminal(q,co);if(JSON.stringify(t)!==JSON.stringify(JSON.parse(own("JOINT-24-terminal.json")).terminal))throw Error("terminal mismatch");console.log("terminal",t.status,t.rank,t.free,t.candidates);
let {replayBranch,glue}=Function(own("guard-glue.js")+";return {replayBranch,glue}")(),child=[replayBranch(q,co,1),replayBranch(q,co,2)],g=glue(co.regional,child),old=JSON.parse(own("JOINT-24-guard-glue.json"));if(JSON.stringify(child)!==JSON.stringify(old.child)||JSON.stringify(g)!==JSON.stringify(old.glue))throw Error("glue mismatch");console.log("guard glue",g);
// Cut rank computation: fixed final projected factor order, not optimal branchwidth.
let z=co.regional,vs=z.vars,idx=new Map(vs.map((v,i)=>[v,i])),mask=v=>v.reduce((x,i)=>x|(1n<<BigInt(idx.get(i))),0n),E=z.results[0].base.eq.map(e=>BigInt(e[0])),E2=[...E,...g.newEq.map(e=>BigInt(e.mask))],S=z.tables.map(t=>mask(t.v));
function rank(xs){let B=new Map();for(let x of xs)while(x){let k=x.toString(2).length-1;if(!B.has(k)){B.set(k,x);break}x^=B.get(k)}return B.size}
const vec=x=>vs.flatMap((_,i)=>((x>>BigInt(i))&1n)?[1n<<BigInt(i)]:[]),dim=(x,K)=>rank([...vec(x),...K])-rank(K),cut=(a,b,K)=>dim(a,K)+dim(b,K)-dim(a|b,K);
let local=S.map(x=>[dim(x,E),dim(x,E2)]),cuts=[];for(let j=1;j<S.length;j++){let a=S.slice(0,j).reduce((x,y)=>x|y,0n),b=S.slice(j).reduce((x,y)=>x|y,0n);cuts.push([cut(a,b,E),cut(a,b,E2)])}
console.log("cut metrics",{localImproved:local.filter(([a,b])=>a>b).length,localMax:[Math.max(...local.map(x=>x[0])),Math.max(...local.map(x=>x[1]))],cutImproved:cuts.filter(([a,b])=>a>b).length,cutWorse:cuts.filter(([a,b])=>a<b).length,cutSame:cuts.filter(([a,b])=>a===b).length,cutMax:[Math.max(...cuts.map(x=>x[0])),Math.max(...cuts.map(x=>x[1]))]});
