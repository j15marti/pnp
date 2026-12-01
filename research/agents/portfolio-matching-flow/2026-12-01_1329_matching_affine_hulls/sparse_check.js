'use strict';
function sparseCheck(){
  let s=1977;const rand=n=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return (s>>>8)%n};
  const assert=(v,m)=>{if(!v)throw Error(m)};
  const pop=x=>{let p=0;while(x){p++;x&=x-1}return p};
  let cases=0,words=0,rankOne=0;
  for(let t=0;t<800;t++){
    let n=1+rand(4),edges=[];
    for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(i===j||rand(3))edges.push([i,n+j]);
    let matches=[];
    function dfs(i,used,mask){if(i===n){matches.push(mask);return}for(let e=0;e<edges.length;e++){let [a,b]=edges[e];if(a===i&&!(used&(1<<(b-n))))dfs(i+1,used|(1<<(b-n)),mask|(1<<e))}}
    dfs(0,0,0);assert(matches.length>0,'PM');
    let allowed=matches.reduce((a,b)=>a|b,0),obs=[];
    for(let e=0;e<edges.length;e++)if((allowed&(1<<e))&&rand(2)&&obs.length<10)obs.push(e);
    let oi=new Map(obs.map((e,i)=>[e,i])), parent=Array.from({length:2*n},(_,i)=>i);
    function root(i){while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i]}return i}
    function join(i,j){parent[root(i)]=root(j)}
    edges.forEach(([a,b],i)=>{if((allowed&(1<<i))&&!oi.has(i))join(a,b)});
    let bank=new Map;
    for(let i=0;i<2*n;i++){let r=root(i);if(!bank.has(r))bank.set(r,[0,0]);bank.get(r)[1]^=1}
    for(let i=0;i<obs.length;i++){let [a,b]=edges[obs[i]];bank.get(root(a))[0]^=1<<i;bank.get(root(b))[0]^=1<<i}
    let cPriv=bank.size;
    edges.forEach(([a,b],i)=>{if(allowed&(1<<i))join(a,b)});
    let cFull=new Set(parent.map((_,i)=>root(i))).size;
    let proj=matches.map(m=>obs.reduce((z,e,i)=>z|(((m>>e)&1)<<i),0)),base=proj[0],span=new Set([0]);
    for(let v of proj){let d=v^base;for(let x of [...span])span.add(x^d)}
    let r=obs.length-cPriv+cFull;assert(span.size===2**r,'quotient rank');
    if(r<=1){rankOne++;assert(new Set(proj).size===span.size,'rank1 exact')}
    for(let x=0;x<2**obs.length;x++){let inHull=span.has(x^base),inSparse=[...bank.values()].every(([m,b])=>(pop(x&m)&1)===b);assert(inHull===inSparse,'sparse hull');words++}cases++;
  }
  return {cases,words,rankOne};
}
if(require.main===module)console.log(JSON.stringify(sparseCheck(),null,2));
module.exports=sparseCheck;
