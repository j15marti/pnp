
function repair(compiler,corpus,records){
 let compile=new Function(compiler.slice(compiler.indexOf("function compile("),compiler.indexOf("function auditLocal("))+";return compile")();
 return records.map(rec=>{
 let G=compile(corpus.instances.find(x=>x.id===rec.id)).network,normal=normalize(G),pr=project(normal.rs,normal.n),M=new Map(),setup=0;
 if(sha(JSON.stringify(G)+"\n")!==rec.hash)throw Error("input mismatch");
 for(let r of normal.rs){M.set(r.id,{...r,cost:Array.from({length:2**r.vs.length},(_,w)=>r.words.includes(w)?0:r.owners.length)})}
 for(let r of pr.records){let ps=r.parents.map(id=>M.get(id)),cost=[],arg=[];
 for(let w=0;w<2**r.vs.length;w++){let best=Infinity,bb=0;for(let b=0;b<2;b++){let t=0;for(let p of ps){setup++;let z=p.vs.reduce((z,v,j)=>z+((v===r.v?b:(w>>r.vs.indexOf(v))&1)<<j),0);t+=p.cost[z]}if(t<best){best=t;bb=b}}cost.push(best);arg.push(bb)}
 M.set(r.id,{...r,cost,arg})}
 let rows=pr.rows.map(r=>M.get(r.id)),vs=[...new Set(rows.flatMap(r=>r.vs))].sort((a,b)=>a-b),inc=new Map(vs.map(v=>[v,rows.filter(r=>r.vs.includes(v))])),visits=0,cap=2000000,moves=0,starts=0,seed=123456789,best=Infinity,besta=null,trace=[];
 const rand=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0};
 const val=(r,a)=>{visits++;return r.cost[r.vs.reduce((z,v,j)=>z+(a[v]<<j),0)]};
 for(let k=0;k<128&&visits<cap&&best>2;k++){
 let a=rec.carrierWitness.slice();if(k>0)for(let v of vs)a[v]=rand()&1;starts++;
 let cost=rows.reduce((t,r)=>t+val(r,a),0);
 while(visits<cap){
 if(cost<best){best=cost;besta=a.slice();trace.push([starts,moves,best,visits])}
 if(cost===2)break;let bd=0,bv=-1;
 for(let v of vs){let rs=inc.get(v),before=rs.reduce((t,r)=>t+val(r,a),0);a[v]^=1;let after=rs.reduce((t,r)=>t+val(r,a),0);a[v]^=1;let d=after-before;if(d<bd){bd=d;bv=v}}
 if(bv<0)break;a[bv]^=1;cost+=bd;moves++
 }
 }
 function walk(r){if(!r.parents)return;let w=r.vs.reduce((z,v,j)=>z+(besta[v]<<j),0);besta[r.v]=r.arg[w];r.parents.forEach(id=>walk(M.get(id)))}
 rows.forEach(walk);let bits=normal.ports.map(([v,s])=>besta[v]^s),viol=[],checks=0;
 for(let [u,v,s] of G.edges){checks++;if((bits[u]^bits[v])!==s)throw Error("edge")}
 for(let i=0;i<G.types.length;i++){checks++;let p=bits.slice(4*i,4*i+4);if(G.types[i]==="E"){if(p.some(x=>x!==p[0]))throw Error("E")}else if(p.reduce((a,b)=>a+b,0)!==2)viol.push(i)}
 if(viol.length!==best)throw Error("objective mismatch");
 let x={id:rec.id,hash:rec.hash,N:rec.N,guard:"EMPTY",residual:"ROOT",parent:rec.certificateID,starts,moves,visits,cap,setup,checks,best,trace,violations:viol,carrierWitness:besta,witnessHash:sha(bits.join(""))};x.certID="sha256:"+sha(JSON.stringify(x)+"\n");return x
 })
}

if(typeof require!=="undefined"&&require.main===module){const fs=require("fs"),path=require("path");let old=fs.readFileSync(path.join(__dirname,"run.js"),"utf8").split('if(typeof require!=="undefined"')[0];let current=fs.readFileSync(__filename,"utf8").split('if(typeof require!=="undefined"')[0];let f=new Function(old+current+";return repair")();console.log(JSON.stringify(f(fs.readFileSync(process.argv[2],"utf8"),JSON.parse(fs.readFileSync(process.argv[3],"utf8")),JSON.parse(fs.readFileSync(process.argv[4],"utf8"))),null,2))}
