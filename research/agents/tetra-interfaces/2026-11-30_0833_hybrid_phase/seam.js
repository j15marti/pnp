function seam(){
const V=(m,i)=>1-((m>>(i-1))&1);
const lit=(l,m)=>l>0?V(m,l):1-V(m,-l);
const local=[[1,-2,-6],[4,-6,-1],[6,-5,-2],[1,2,3],[4,5,6]];
const ok=m=>local.every(c=>c.some(l=>lit(l,m)));
const adj=Array.from({length:64},()=>[]),indeg=Array(64).fill(0);let edges=0,loops=[];
for(let u=0;u<64;u++)for(let v=0;v<64;v++)if(ok(u)&&ok(v)&&(V(v,2)||!V(v,3)||!V(u,5))&&(V(v,3)||!V(v,1)||!V(u,4))&&(V(u,5)||!V(u,4)||!V(v,3))){edges++;if(u===v)loops.push(u);else{adj[u].push(v);indeg[v]++}}
let q=indeg.map((a,i)=>i).filter(i=>!indeg[i]),seen=0;for(let i=0;i<q.length;i++){seen++;for(let v of adj[q[i]])if(--indeg[v]===0)q.push(v)}
if(seen!==64||edges!==129||String(loops)!=="0,27,46,53")throw Error("seam mismatch");
return {pairs:4096,edges,loops,nonloopDAG:seen===64,topologicalOrder:q}
}
console.log(JSON.stringify(seam(),null,2));
