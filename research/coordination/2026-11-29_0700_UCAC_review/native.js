// Run node native.js compile.js benchmarks.json registry.json
const fs=require('node:fs'),crypto=require('node:crypto');
const c=fs.readFileSync(process.argv[2],'utf8');const compile=new Function(c.slice(c.indexOf("function compile"),c.indexOf("function auditLocal"))+"\nreturn compile;")();
function run(compile,data,reg,sha){
 if(sha("")!=="e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"||sha("abc")!=="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad")throw Error("sha");
 function native(g){
  const n=g.types.length*4,p=Array.from({length:n},(_,i)=>i),s=new Uint8Array(n),sz=new Int32Array(n).fill(1);let ops=0;
  function f(a){let v=0;while(p[a]!==a){v^=s[a];a=p[a];ops++}return [a,v]}
  function merge(a,b,t){let [x,u]=f(a),[y,v]=f(b);if(x===y){if((u^v)!==t)throw Error("signed inconsistency");return}if(sz[x]>sz[y])[x,y]=[y,x];p[x]=y;s[x]=u^v^t;sz[y]+=sz[x]}
  for(const [a,b,t] of g.edges)merge(a,b,t);for(let v=0;v<g.types.length;v++)if(g.types[v]==="E")for(let j=1;j<4;j++)merge(4*v,4*v+j,0);
  let ix=new Map(),ports=[];for(let i=0;i<n;i++){let [a,t]=f(i);if(!ix.has(a))ix.set(a,ix.size);ports.push([ix.get(a),t])}
  const fs=[];let occupancy=0;for(let v=0;v<g.types.length;v++)if(g.types[v]==="B"){const ps=ports.slice(4*v,4*v+4),vs=[...new Set(ps.map(x=>x[0]))].sort((a,b)=>a-b),rows=[];for(let k=0;k<2**vs.length;k++){occupancy++;if(ps.reduce((z,[i,t])=>z+(((k>>vs.indexOf(i))&1)^t),0)===2)rows.push(k)}fs.push({vs,rows,owners:[v]})}
  return {fs,ports,n:ix.size,ops,occupancy}
 }
 function solve(chart){
  let F=chart.fs.slice(),checks=0,probes=0,peak=0,elims=[],verify=0;const proj=(k,from,to)=>to.reduce((z,v,i)=>z|(((k>>from.indexOf(v))&1)<<i),0);
  function simplify(){const M=new Map();for(const f of F){const k=f.vs.join(",");if(!M.has(k))M.set(k,f);else{let a=M.get(k);M.set(k,{vs:a.vs,rows:a.rows.filter(x=>f.rows.includes(x)),owners:a.owners.concat(f.owners)})}}F=[...M.values()]}
  simplify();const initial=F.length;
  while(true){if(F.some(f=>!f.rows.length))break;const adj=new Map();for(const f of F)for(const v of f.vs){if(!adj.has(v))adj.set(v,[]);adj.get(v).push(f)}
   let best=null;for(const [v,fs] of adj){probes++;const vs=[...new Set(fs.flatMap(f=>f.vs))].sort((a,b)=>a-b);if(vs.length<=7&&(!best||vs.length<best.vs.length||vs.length===best.vs.length&&v<best.v))best={v,fs,vs}}
   if(!best)break;const {v,fs,vs}=best,out=vs.filter(x=>x!==v),rows=new Set();let lifts={};for(let k=0;k<2**vs.length;k++){let ok=true;for(const f of fs){checks++;if(!f.rows.includes(proj(k,vs,f.vs))){ok=false;break}}if(ok){let a=proj(k,vs,out);rows.add(a);lifts[a]=k}}
   for(let y=0;y<2**out.length;y++){let ok=false;for(let b=0;b<2;b++){let w=vs.reduce((z,i,j)=>z|((i===v?b:(y>>out.indexOf(i))&1)<<j),0);if(fs.every(f=>{verify++;return f.rows.includes(proj(w,vs,f.vs))}))ok=true}if(ok!==rows.has(y))throw Error("projection")}
   elims.push({v,vs,out,rows:[...rows],lifts,owners:fs.flatMap(f=>f.owners)});peak=Math.max(peak,rows.size);F=F.filter(f=>!fs.includes(f));F.push({vs:out,rows:[...rows],owners:fs.flatMap(f=>f.owners)});simplify()
  }
  const vars=[...new Set(F.flatMap(f=>f.vs))];let nodes=0,visits=0,units=0;
  function search(A){if(++nodes>10000)return {type:"unknown"};let changed=true;while(changed){changed=false;for(let j=0;j<F.length;j++){const f=F[j],rr=f.rows.filter(k=>{visits++;return f.vs.every((v,i)=>A[v]<0||A[v]===((k>>i)&1))});if(!rr.length)return {type:"reject",factor:j};for(let i=0;i<f.vs.length;i++){let v=f.vs[i],b=(rr[0]>>i)&1;if(A[v]<0&&rr.every(k=>((k>>i)&1)===b)){A[v]=b;units++;changed=true}}}}
   let v=vars.filter(v=>A[v]<0).sort((a,b)=>F.filter(f=>f.vs.includes(b)).length-F.filter(f=>f.vs.includes(a)).length||a-b)[0];if(v===undefined)return {type:"sat",assignment:Array.from(A)};let a=A.slice(),b=A.slice();a[v]=0;b[v]=1;let l=search(a);if(l.type==="sat")return l;let rr=search(b);if(rr.type==="sat")return rr;return {type:"branch",v,left:l,right:rr}}
  let tree=search(new Int8Array(chart.n).fill(-1));let replayNodes=0,replayChecks=0;
  function replay(t,A){replayNodes++;let changed=true;while(changed){changed=false;for(const f of F){let or=0,and=(1<<f.vs.length)-1,n=0;for(const row of f.rows){let ok=true;for(let i=0;i<f.vs.length;i++){replayChecks++;if(A[f.vs[i]]>=0&&A[f.vs[i]]!==((row>>i)&1)){ok=false;break}}if(ok){or|=row;and&=row;n++}}if(!n)return t.type==="reject";for(let i=0;i<f.vs.length;i++){let v=f.vs[i];if(A[v]<0&&((or^and)&(1<<i))===0){A[v]=(or>>i)&1;changed=true}}}}
    if(t.type!=="branch"||A[t.v]>=0)return false;let a=A.slice(),b=A.slice();a[t.v]=0;b[t.v]=1;return replay(t.left,a)&&replay(t.right,b)}
  const rejected=replay(tree,new Int8Array(chart.n).fill(-1));
  return {initial,eliminations:elims.length,residualVariables:vars.length,residualFactors:F.length,checks,verify,probes,peak,nodes,visits,units,replayNodes,replayChecks,decision:rejected?"UNSAT":tree.type==="sat"?"SAT_UNLIFTED":"UNKNOWN",tree,projectionHash:sha(JSON.stringify(F)),eliminationHash:sha(JSON.stringify(elims))}
 }
 const out=[];for(const id of ["JOINT-24","RANDOM-3CNF-40"]){let src=data.instances.find(x=>x.id===id),entry=reg.instances.find(x=>x.alias==="EB-"+id),g=compile(src),raw=JSON.stringify(g.network)+"\n";let hash=sha(raw);if(hash!==entry.sha256||raw.length*8!==entry.N_bits||sha(src.dimacs)!==entry.source_cnf.sha256)throw Error("auth");let ch=native(g.network);out.push({id,hash,N:raw.length*8,carriers:ch.n,occupancy:ch.occupancy,dsuTraversals:ch.ops,...solve(ch)})}return out
}
console.log(JSON.stringify(run(compile,JSON.parse(fs.readFileSync(process.argv[3])),JSON.parse(fs.readFileSync(process.argv[4])),s=>crypto.createHash('sha256').update(s).digest('hex')),null,2));
