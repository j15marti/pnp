// Node: node audit.js /path/to/pinned/compile.js
const fs=require('node:fs');
const src=fs.readFileSync(process.argv[2],'utf8');
const compile=Function(src.slice(src.indexOf("function compile("),src.indexOf("function auditLocal("))+";return compile")();
function audit(compile){
 const assert=(x,m)=>{if(!x)throw Error(m)};
 let cases=0,satCases=0,edgeChecks=0,portChecks=0,Bchecks=0;
 // Compile one source clause and independently lift through source-map occurrence and physical graph.
 for(let w of [3,4])for(let sign=0;sign<2**w;sign++){
  let C=Array.from({length:w},(_,i)=>(sign>>i&1)?-(i+1):i+1), G=compile({nvars:w,dimacs:`p cnf ${w} 1\n${C.join(" ")} 0\n`});
  for(let a=0;a<2**w;a++){
   let X=[0,...Array.from({length:w},(_,i)=>a>>i&1)],lit=l=>X[Math.abs(l)]^Number(l<0);
   let good=C.some(lit); if(w===4)X.push(Number(!lit(C[0])&&!lit(C[1])));
   let values=G.source_map.ternary_clauses.map(c=>{
    let [a,b,c0]=c.map(lit),q=null;
    for(let z=0;z<2;z++){let d=2-a-b-z,e=2-(1-z)-c0;if(d>=0&&d<=1&&e>=0&&e<=1){q=[[a,b,z,d],[1-z,c0,0,e]];break}}
    return q??[[a,b,0,0],[1,c0,0,0]];
   });
   let g=G.network,N=g.types.length*4,p=new Int8Array(N).fill(-1),adj=Array.from({length:N},()=>[]);
   const add=(i,j,s)=>{adj[i].push([j,s]);adj[j].push([i,s])};
   for(let [i,j,s] of g.edges)add(i,j,s);
   for(let v=0;v<g.types.length;v++)if(g.types[v]==="E")for(let j=1;j<4;j++)add(4*v,4*v+j,0);
   let queue=[];for(let v=0;v<g.types.length;v++)if(g.types[v]==="B"){let [_,parent,i,j]=G.source_map.vertex_provenance[v];for(let k=0;k<4;k++){p[4*v+k]=values[i][j][k];queue.push(4*v+k)}}
   for(let k=0;k<queue.length;k++){let i=queue[k];for(let [j,s] of adj[i]){let val=p[i]^s;if(p[j]<0){p[j]=val;queue.push(j)}else assert(p[j]===val,"edge/E inconsistency")}}
   assert(p.every(x=>x>=0),"unfilled port");portChecks+=N;
   for(let [i,j,s] of g.edges){assert((p[i]^p[j])===s,"edge");edgeChecks++}
   let vcount=0;for(let v=0;v<g.types.length;v++){let q=Array.from(p.slice(v*4,v*4+4));if(g.types[v]==="E")assert(q.every(x=>x===q[0]),"E");else{vcount+=Number(q.reduce((x,y)=>x+y)!==2);Bchecks++}}
   assert((vcount===0)===good,"lift equivalence");cases++;satCases+=Number(good);
  }
 }
 let torus=[];for(let k of [3,5,9,17,33]){
  let n=k*k,E=[],adj=Array.from({length:n},()=>[]);
  for(let i=0;i<k;i++)for(let j=0;j<k;j++){let v=i*k+j;E.push([v,i*k+(j+1)%k],[v,((i+1)%k)*k+j])}
  E.forEach(([v,w],i)=>{adj[v].push([w,i]);adj[w].push([v,i])});
  let parent=new Int32Array(n).fill(-1),pe=new Int32Array(n).fill(-1),queue=[0];parent[0]=0;
  for(let v of queue)for(let [w,e] of adj[v])if(parent[w]===-1){parent[w]=v;pe[w]=e;queue.push(w)}
  let minima=[];for(let parity of [0,1]){let charge=new Uint8Array(n);charge[0]=parity;let x=new Uint8Array(E.length),res=charge.slice();for(let j=queue.length-1;j>0;j--){let v=queue[j];x[pe[v]]=res[v];res[parent[v]]^=res[v]}
   let errors=0;for(let v=0;v<n;v++){let p=charge[v];for(let [w,e] of adj[v])p^=x[e];errors+=p}assert(errors===parity,"forest");minima.push(errors)}
  let cutChecks=0,seed=123456789;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};
  for(let j=0;j<200;j++){let S=Uint8Array.from({length:n},()=>rnd()>>>31),s=S.reduce((a,b)=>a+b),b=E.reduce((a,[v,w])=>a+(S[v]^S[w]),0);if(3*s>=n&&3*(n-s)>=n){assert(b>=2*k,"balanced cut");cutChecks++}}
  torus.push({k,edges:E.length,sourceLevel:k-1,nativeLevel:Math.floor((k-1)/4),minima,cutChecks});
 }
 return {cases,satCases,edgeChecks,portChecks,Bchecks,torus};
}
console.log(JSON.stringify(audit(compile),null,2));
