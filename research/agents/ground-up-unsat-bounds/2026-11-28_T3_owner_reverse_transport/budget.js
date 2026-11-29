
function buildCost(normal,pr){
 let M=new Map(),ops=0;
 for(let r of normal.rs)M.set(r.id,{...r,cost:Array.from({length:2**r.vs.length},(_,w)=>r.words.includes(w)?0:r.owners.length)});
 for(let r of pr.records){let ps=r.parents.map(id=>M.get(id)),cost=[],arg=[];for(let w=0;w<2**r.vs.length;w++){let cs=[0,0];for(let b=0;b<2;b++)for(let p of ps){ops++;let z=p.vs.reduce((z,v,j)=>z+((v===r.v?b:(w>>r.vs.indexOf(v))&1)<<j),0);cs[b]+=p.cost[z]}let b=Number(cs[1]<cs[0]);cost.push(cs[b]);arg.push(b)}M.set(r.id,{...r,cost,arg})}
 return {rows:pr.rows.map(r=>M.get(r.id)),M,ops}
}
function budgetSolve(rows,n,B,cap=10000000,tree=null,check=false){
 let visits=0,nodes=0,order=check?[...rows].reverse():rows,forced=0,leaves=0;
 // Compute exact conditional minima for both values of each coordinate, then add block minima.
 function close(a){for(;;){let stats=[],sum=0;
 for(let r of order){let min=Infinity,mins=r.vs.map(()=>[Infinity,Infinity]);
 for(let w=0;w<r.cost.length;w++){if(++visits>cap)return 0;let good=true;for(let j=0;j<r.vs.length;j++)if(a[r.vs[j]]>=0&&a[r.vs[j]]!==((w>>j)&1)){good=false;break}if(!good)continue;
 let c=r.cost[w];min=Math.min(min,c);for(let j=0;j<r.vs.length;j++){let b=(w>>j)&1;mins[j][b]=Math.min(mins[j][b],c)}}
 sum+=min;stats.push({r,min,mins});if(sum>B)return -1}
 let changed=false;
 for(let {r,min,mins} of stats)for(let j=0;j<r.vs.length;j++){let v=r.vs[j];let ok=mins[j].map(c=>sum-min+c<=B);if(!ok[0]&&!ok[1])return -1;if(a[v]>=0&&!ok[a[v]])return -1;if(a[v]<0&&ok[0]!==ok[1]){a[v]=Number(ok[1]);forced++;changed=true}}
 if(!changed)return 1}
 }
 function rec(a,p){nodes++;let c=close(a);if(c===0)return {kind:"UNKNOWN"};if(c===-1){leaves++;return {kind:"UNSAT",tree:0}}
 if(check&&!Array.isArray(p))throw Error("invalid leaf");let counts=new Map();for(let r of rows)for(let v of r.vs)if(a[v]<0)counts.set(v,(counts.get(v)||0)+1);
 if(!counts.size){if(check)throw Error("SAT in proof");return {kind:"SAT",a:Array.from(a,x=>x<0?0:x)}}
 let v=check?p[0]:[...counts].sort((a,b)=>b[1]-a[1]||a[0]-b[0])[0][0],children=[];
 for(let b=0;b<2;b++){let t=a.slice();if(t[v]>=0&&t[v]!==b){children.push(0);continue}t[v]=b;let z=rec(t,check?p[b+1]:null);if(z.kind!=="UNSAT")return z;children.push(z.tree)}return {kind:"UNSAT",tree:[v,...children]}
 }
 return {...rec(new Int8Array(n).fill(-1),tree),visits,nodes,forced,leaves}
}
function budgetRun(compiler,corpus,records){
 let compile=new Function(compiler.slice(compiler.indexOf("function compile("),compiler.indexOf("function auditLocal("))+";return compile")();
 return records.map(rec=>{let G=compile(corpus.instances.find(x=>x.id===rec.id)).network;if(sha(JSON.stringify(G)+"\n")!==rec.hash)throw Error("hash");let n=normalize(G),p=project(n.rs,n.n),q=buildCost(n,p),B=rec.best-1;
 let z=budgetSolve(q.rows,n.n,B),check=z.kind==="UNSAT"?budgetSolve(q.rows,n.n,B,20000000,z.tree,true):null;
 if(check&&check.kind!=="UNSAT")throw Error("check");let out={id:rec.id,hash:rec.hash,N:rec.N,guard:"EMPTY",residual:"ROOT",objective:"number of violated original B owners; E and signed edges hard",B,parent:rec.certID,constructionOps:q.ops,result:z,check,exactOptimum:check?rec.best:null};out.certID="sha256:"+sha(JSON.stringify(out)+"\n");return out})
}

if(typeof require!=="undefined"&&require.main===module){const fs=require("fs"),path=require("path");let old=fs.readFileSync(path.join(__dirname,"run.js"),"utf8").split('if(typeof require!=="undefined"')[0];let current=fs.readFileSync(__filename,"utf8").split('if(typeof require!=="undefined"')[0];let f=new Function(old+current+";return budgetRun")();console.log(JSON.stringify(f(fs.readFileSync(process.argv[2],"utf8"),JSON.parse(fs.readFileSync(process.argv[3],"utf8")),JSON.parse(fs.readFileSync(process.argv[4],"utf8"))),null,2))}
