// Run with node check_star.js
function auditStar(){
let results=[],strategyChecks=0;
for(const widths of [[1,1,1,1],[2,2,2],[3,3,3],[5,5,5],[2,3,4,2],[8,8,8,8]]){
 const d=widths.length,base=widths.map(x=>x+1),n=base.reduce((a,b)=>a*b,1),stride=base.map((_,i)=>base.slice(i+1).reduce((a,b)=>a*b,1)),adj=Array.from({length:n},()=>[]);let edges=0;
 for(let i=0;i<d;i++)for(let p=0;p<n/(base[i]*stride[i]);p++)for(let j=1;j<base[i];j++){let a=p*base[i]*stride[i],b=a+j*stride[i];adj[a].push(b);adj[b].push(a);edges++}
 let q=[0],vis=new Set(q);for(let i=0;i<q.length;i++)for(const v of adj[q[i]])if(!vis.has(v)){vis.add(v);q.push(v)}
 if(edges!==n-1||vis.size!==n)throw Error("star tree failure");
 const G=widths.reduce((a,b)=>a+b,0),count=G<=15?2**G:2000;
 let seed=0x12345678;
 for(let t=0;t<count;t++){let gs=G<=15?t:(seed=(Math.imul(seed,1664525)+1013904223)>>>0);let blocks=[],us=[],off=0;
  for(const w of widths){let b=Array.from({length:w},(_,j)=>(gs>>>(off+j))&1);blocks.push(b);us.push(b.indexOf(1)+1);off+=w}
  let lhs=0;for(let i=0;i<d;i++)if(us.slice(i+1).every(x=>x===0)){if(us[i]===0){for(const v of blocks[i])lhs^=v}else lhs^=blocks[i][us[i]-1]}
  const rhs=Number(us.every(x=>x===0));if(lhs===rhs)throw Error("counterstrategy failed");strategyChecks++;
 }
 results.push({widths,requiredHistories:n,expandedColumns:edges,strategyChecks:count});
}
return {results,strategyChecks,discrepancies:0};
}
console.log(JSON.stringify(auditStar(),null,2));
