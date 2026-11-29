function run(source,peer,reg,corpus,parent){
 const prefix=source.slice(0,source.indexOf("function pilot"));
 const body=source.slice(source.indexOf(" const stats=",source.indexOf("function experiment")),source.indexOf(" function anchor",source.indexOf("function experiment")));
 const {sha256,compile,chart,project,clean,digest,stats,dot,bit}=new Function(prefix+"\nconst sha=sha256;\n"+body+"\nreturn {sha256,compile,chart,project,clean,digest,stats,dot,bit};")();
 const counters={canon:0,contain:0,reduceXor:0,parallelMerges:0,absorptions:0,audit:0,products:0,queries:0,lifts:0};
 function normalize(F){counters.canon+=F.length;return clean(F)}
 function isSub(a,b){ // solution set of a subset of solution set of b
  if(a.length<b.length)return false;counters.contain++;
  for(let r of b){for(let j=a.length-1;j>=0;j--){let p=1n<<BigInt(a[j].toString(2).length-1);if(r&p){r^=a[j];counters.reduceXor++}}if(r)return false}return true;
 }
 // independent low-pivot span checker (including affine constant).
 function span(a,b){counters.audit++;let M=new Map();for(let r of a){while(r){let p=r&-r;if(M.has(p))r^=M.get(p);else{M.set(p,r);break}}}for(let r of b){while(r){let p=r&-r;if(!M.has(p))return false;r^=M.get(p)}}return true}
 function compress(F){
  F=normalize(F);let initial=F.length,cert=[];
  for(;;){
   F.sort((a,b)=>a.length-b.length||a.join(",").localeCompare(b.join(",")));
   let kept=[];for(let f of F){let p=kept.find(g=>isSub(f,g));if(p){if(!span(f,p))throw Error("absorb audit");cert.push({op:"absorb",a:f.map(String),b:p.map(String)});counters.absorptions++}else kept.push(f)}
   let groups=new Map();for(let f of kept){let key=f.map(r=>String(r>>1n)).join(",");if(!groups.has(key))groups.set(key,[]);groups.get(key).push(f)}
   let next=[],merges=0;
   for(let g of groups.values()){for(let i=0;i<g.length;i+=2){let a=g[i],b=g[i+1];if(!b){next.push(a);continue}let j=a.findIndex((r,k)=>r!==b[k]);if(j<0)throw Error("dup");let c=normalize([a.map((r,k)=>r^(r!==b[k]?a[j]:0n)).filter((_,k)=>k!==j)])[0];if(!c||c.length!==a.length-1||!span(a,c)||!span(b,c)||a.some((r,k)=>(r>>1n)!==(b[k]>>1n))||!a.some((r,k)=>r!==b[k]))throw Error("merge audit");next.push(c);cert.push({op:"merge",a:a.map(String),b:b.map(String),c:c.map(String)});merges++;counters.parallelMerges++}}
   if(!merges)return {F:kept,cert,initial};F=normalize(next);
  }
 }
 function projectPlane(F,v,w,piv){let clear=~(bit(piv[0])|bit(piv[1])),G=[[],[],[],[]],U=[];for(let f of F){let p=f.find(r=>dot(r,v)||dot(r,w));if(p===undefined){U.push(f);continue}let a=dot(p,v)+2*dot(p,w);for(let r of f){let m=dot(r,v)+2*dot(r,w);if(m&&m!==a)throw Error("rank");}G[a].push({g:f.filter(r=>r!==p).map(r=>(r^((dot(r,v)||dot(r,w))?p:0n))&clear),p:p&clear})}
  let L=[];for(let a=1;a<=3;a++)for(let i=0;i<G[a].length;i++)for(let j=i+1;j<G[a].length;j++){let p=G[a][i],q=G[a][j];L.push([...p.g,...q.g,p.p^q.p^1n]);counters.products++}
  for(let p of G[1])for(let q of G[2])for(let r of G[3]){L.push([...p.g,...q.g,...r.g,p.p^q.p^r.p]);counters.products++}
  return normalize([...U,...L]);
 }
 const val=(f,x)=>f.every(r=>(dot(r,x)^Number(r&1n))===0),ok=(F,x)=>!F.some(f=>val(f,x)),rows=F=>F.reduce((s,f)=>s+f.length,0);
 let seed=8246123,rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
 const native=[],certs={};
 for(let [i,alias,key] of [[0,"JOINT-24","joint"],[1,"RANDOM-3CNF-40","random"]]){
  let I=corpus.instances.find(i=>i.id===alias),R=reg.instances.find(r=>r.alias==="EB-"+alias),G=compile(I),raw=JSON.stringify(G.network)+"\n";
  if(sha256(raw)!==R.sha256||raw.length*8!==R.N_bits||sha256(I.dimacs)!==R.source_cnf.sha256||sha256(JSON.stringify(G.source_map)+"\n")!==R.source_map_sha256)throw Error("auth");
  let C=chart(G.network),F=C.F,A=Array.from({length:C.h},(_,i)=>i),P=parent[key];if(C.h!==P.h0||C.gauge!==P.gauge_original_port)throw Error("gauge");
  for(let j of P.steps){F=project(F,j);A=A.filter(k=>k!==j)}if(digest(F)!==P.final_sha256)throw Error("parent");
  let best=peer.native[i].projection.best,v=BigInt(best.v),w=BigInt(best.w),piv=best.pivot;
  let rawF=projectPlane(F,v,w,piv);if(digest(rawF)!==best.hash)throw Error("projection hash");
  let before={...counters},Q=compress(rawF);
  let local=0;for(let k=0;k<512;k++){let y=0n;for(let j of A)if(!piv.includes(j)&&rand(2))y|=bit(j);let orig=[y,y^v,y^w,y^v^w].some(x=>ok(F,x));if(ok(Q.F,y)!==orig||ok(rawF,y)!==orig)throw Error("native");counters.queries++;if(orig){local++;counters.lifts++}}
  let reserve=peer.native[i].projection.reserve,after={...counters},delta=Object.fromEntries(Object.keys(after).map(k=>[k,after[k]-before[k]]));
  native.push({alias,N:R.N_bits,sourceHash:R.sha256,sourceMapHash:R.source_map_sha256,parentHash:P.final_sha256,h:A.length,pivot:piv,v:String(v),w:String(w),rawFactors:rawF.length,rawRows:rows(rawF),compressedFactors:Q.F.length,compressedRows:rows(Q.F),reserve,admitted:rows(Q.F)<=reserve&&Q.F.length<=reserve,hash:digest(clean(Q.F)),rankHistogram:Q.F.reduce((s,f)=>(s[f.length]=(s[f.length]||0)+1,s),{}),queryChecks:512,localFeasible:local,delta});certs[key]={operations:Q.cert,final:Q.F.map(f=>f.map(String))};
 }
 let controls={cases:0,queries:0,growing:[]};
 for(let t=0;t<160;t++){let h=3+rand(5),F=normalize(Array.from({length:1+rand(15)},()=>Array.from({length:1+rand(4)},()=>BigInt(2+rand(2**(h+1)-2)))));let Q=compress(F);for(let x=0;x<2**h;x++){if(ok(F,BigInt(2*x))!==ok(Q.F,BigInt(2*x)))throw Error("control");controls.queries++}controls.cases++}
 // Each block forbids x_i=1 under each value of a private selector. It is exactly a unit constraint after merging. Independent product, plus a contradictory pin for UNSAT controls.
 for(let m of [4,16,64,256]){let F=[];for(let i=0;i<m;i++){let a=bit(2*i),b=bit(2*i+1);F.push([a^1n,b],[a^1n,b^1n])}let Q=compress(F),U=compress([...F,[bit(0)]]);if(Q.F.length!==m||Q.F.some(f=>f.length!==1)||!ok(Q.F,0n)||!U.F.some(f=>!f.length))throw Error("growth");controls.growing.push({blocks:m,rawRows:rows(F),compressedRows:rows(Q.F),satWitness:true,unsatEmptyFlat:true})}
 return {native,controls,counters,adapterCounters:stats,certs};
}
const fs=require('node:fs');const [s,p,r,c,t]=process.argv.slice(2);console.log(JSON.stringify(run(fs.readFileSync(s,'utf8'),... [p,r,c,t].map(x=>JSON.parse(fs.readFileSync(x,'utf8')))),null,2));
