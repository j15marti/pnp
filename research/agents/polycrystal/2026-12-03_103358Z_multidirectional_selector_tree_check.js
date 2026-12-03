// STP-1 independent fixed-selector verification; node file.js.
"use strict";
let seed=20261203;
function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
function proj(n,es){
  const adj=Array.from({length:n},()=>[]),ports=Array.from({length:n},()=>[]),out=[];
  // D endpoint [0,index,0], E endpoint [1,index,layer].
  const lit=e=>(e[1]+1)*(e[2]===0?1:-1);
  for(const [a,b] of es){
    if(!b){if(!a[0])ports[a[1]].push(0);}
    else if(!a[0]&&!b[0]){adj[a[1]].push(b[1]);adj[b[1]].push(a[1]);}
    else if(a[0]&&b[0])out.push([lit(a),lit(b)]);
    else {const [d,e]=a[0]?[b,a]:[a,b];ports[d[1]].push(lit(e));}
  }
  const seen=new Set();
  for(let i=0;i<n;i++){
    if(seen.has(i))continue;
    let vs=[i],degree=0,ls=[];seen.add(i);
    for(const u of vs){degree+=adj[u].length;ls.push(...ports[u]);for(const v of adj[u])if(!seen.has(v)){seen.add(v);vs.push(v);}}
    if(degree/2===vs.length-1&&!ls.includes(0))out.push(ls);
  }
  return out;
}
function evalCNF(cs,x){return cs.every(c=>c.some(l=>Boolean(x&(1<<(Math.abs(l)-1)))===(l>0)))}
function brute(n,es,x){
  for(let y=0;y<(1<<es.length);y++){
    let ok=true,cov=new Set();
    for(let i=0;i<es.length&&ok;i++){
      const side=(y>>i)&1,ends=es[i];if(!ends[1]&&side===1){ok=false;break}
      for(let s=0;s<2;s++){const e=ends[s];if(!e)continue;
        if(!e[0]&&s===side)cov.add(e[1]);
        if(e[0]&&((x>>e[1])&1)===e[2]&&s!==side)ok=false;
      }
    }
    if(ok&&cov.size===n)return true;
  }
  return false;
}
function regression(){
  let comparisons=0;
  for(let k=0;k<700;k++){
    const n=1+rnd(4),q=1+rnd(3),ep=[];
    for(let i=0;i<n;i++)ep.push([0,i,0]);
    for(let i=0;i<q;i++)for(let j=0;j<2;j++)ep.push([1,i,j]);
    const m=1+rnd(8),es=[];
    for(let i=0;i<m;i++)es.push([ep[rnd(ep.length)],([...ep,null])[rnd(ep.length+1)]]);
    const cs=proj(n,es);
    for(let x=0;x<(1<<q);x++){if(evalCNF(cs,x)!==brute(n,es,x))throw Error(JSON.stringify({n,q,es,x,cs}));comparisons++}
  }
  return {networks:700,comparisons,discrepancies:0};
}
const result=regression();
console.log(JSON.stringify(result));
