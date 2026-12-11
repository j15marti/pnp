// Grok 4.7, 2026-12-12 05:45 KST. One-tape fooling family with UNSAT diagonal for STRICT-EB4-v1.
// Uses the pinned compile.js (blob 7cb030354b765aa003cd295bd538165ef83507b3) verbatim via vm,
// then permutes the edge list: u-dependent records first, fixed records (mu) in the middle,
// v-dependent records last. Satisfiability and validity do not depend on edge order.
// stdin: JSON {tasks:[[n,"u","v"],...]}  stdout: JSON array of {n,u,v,x,offU,offV,muStart,muEnd,nB,V}
const fs=require("node:fs"),vm=require("node:vm"),path=require("node:path");
const src=fs.readFileSync(path.join(__dirname,"compile.js"),"utf8");
const body=src.slice(0,src.indexOf('if(process.argv[2]==="--audit")'));
const ctx={require,console,Error,Math,Number,Array,Map,Set,JSON,String,Boolean};vm.createContext(ctx);
vm.runInContext(body+"\nthis.compile=compile;",ctx);
const compile=ctx.compile;
function cnf(n,u,v){ // vars: w_j=j, d_j=n+j
  const cl=[];
  for(let j=0;j<n;j++){const w=j+1,d=n+j+1,l1=u[j]==="1"?-w:w,l2=v[j]==="1"?-w:w;
    cl.push([-d,l1,l2]);cl.push([-d,-l1,-l2]);}
  cl.push(Array.from({length:n},(_,j)=>n+j+1));
  return {nvars:2*n,dimacs:`p cnf ${2*n} ${cl.length}\n`+cl.map(c=>c.join(" ")+" 0").join("\n")+"\n"};
}
const cache=new Map();
function classify(n){ // per-edge dependence: which bit of u or v flips its sign (exactly linear; checked)
  if(cache.has(n))return cache.get(n);
  const z="0".repeat(n),base=compile(cnf(n,z,z)).network;
  const dep=base.edges.map(()=>null);
  const mark=(net,tag)=>net.edges.forEach((e,i)=>{const b=base.edges[i];
    if(e[0]!==b[0]||e[1]!==b[1])throw Error("ports moved");
    if(e[2]!==b[2]){if(dep[i]!==null)throw Error("edge depends on two bits");dep[i]=tag;}});
  if(n<=24){for(let j=0;j<n;j++){const e=z.slice(0,j)+"1"+z.slice(j+1);
      mark(compile(cnf(n,e,z)).network,"u"+j);mark(compile(cnf(n,z,e)).network,"v"+j);}}
  else{mark(compile(cnf(n,"1".repeat(n),z)).network,"u");mark(compile(cnf(n,z,"1".repeat(n))).network,"v");}
  const r={base,dep};cache.set(n,r);return r;
}
function build(n,u,v){
  const {base,dep}=classify(n);const net=compile(cnf(n,u,v)).network;
  if(JSON.stringify(net.types)!==JSON.stringify(base.types))throw Error("types moved");
  const U=[],M=[],W=[];
  net.edges.forEach((e,i)=>{const t=dep[i];(t===null?M:t[0]==="u"?U:W).push(e);});
  const x=JSON.stringify({format:net.format,types:net.types,edges:[...U,...M,...W]})+"\n";
  // offsets of the sign characters of U and W records, and the extent of mu
  const head=JSON.stringify({format:net.format,types:net.types,edges:[]}).slice(0,-2);
  let pos=head.length,offU=[],offV=[],muStart,muEnd;
  const all=[...U,...M,...W];
  all.forEach((e,i)=>{if(i>0)pos+=1;const s=JSON.stringify(e);
    if(i===U.length)muStart=pos; const signPos=pos+s.length-2;
    if(i<U.length)offU.push(signPos); else if(i>=U.length+M.length)offV.push(signPos);
    pos+=s.length; if(i===U.length+M.length-1)muEnd=pos;});
  return {n,u,v,x,offU,offV,muStart,muEnd,nU:U.length,nM:M.length,nW:W.length,
          V:net.types.length,nB:net.types.filter(t=>t==="B").length};
}
const inp=JSON.parse(fs.readFileSync(0,"utf8"));
process.stdout.write(JSON.stringify(inp.tasks.map(([n,u,v])=>build(n,u,v))));
