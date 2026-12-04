// Independent selected-edge DAG oracle, no activation recurrence.
function oracle(H) {
 const g=H.length,n=2*g, C=[];
 for(let i=0;i<g;i++)for(let h=0;h<2;h++)if(h||!H[i]) C.push([2*i+h,2*((i+1)%g),2*((i+1)%g)+1]);
 let best=Infinity;
 for(let mask=0;mask<2**C.length;mask++){
   const adj=Array.from({length:n},()=>[]), indeg=Array(n).fill(0),rank=Array(n).fill(1);
   C.forEach(([v,a,b],j)=>{let u=(mask>>j)&1?b:a;adj[u].push(v);indeg[v]++});
   let Q=indeg.flatMap((d,i)=>d===0?[i]:[]),count=0;
   for(let k=0;k<Q.length;k++){let u=Q[k];count++;for(let v of adj[u]){rank[v]=Math.max(rank[v],rank[u]+1);if(--indeg[v]===0)Q.push(v)}}
   if(count===n)best=Math.min(best,Math.max(...rank))
 }
 return best;
}
function gap(H){let P=H.flatMap((b,i)=>b?[i]:[]);if(!P.length)return Infinity;return 1+Math.max(...P.map((v,i)=>(P[i+1]??(P[0]+H.length))-v))}
let tests=0,thresholds=0;
for(let g=2;g<=6;g++)for(let mask=0;mask<2**g;mask++){
 const H=Array.from({length:g},(_,i)=>Boolean(mask>>i&1)); const a=oracle(H),b=gap(H);if(a!==b)throw Error("height");
 for(let x=1;x<=g+2;x++){const L=Math.min(g,x-1);const pred=H.every((_,i)=>Array.from({length:L},(_,j)=>H[(i+j)%g]).some(Boolean));if(pred!==(a<=x))throw Error("window");thresholds++}
 tests++;
}
console.log(JSON.stringify({edge_selection_controls:tests,thresholds}));