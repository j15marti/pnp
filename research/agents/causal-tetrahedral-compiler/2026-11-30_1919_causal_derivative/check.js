"use strict";
function checker(){
 let seed=123456789;function rng(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n;}
 let cases=0,yes=0,no=0,edgeChecks=0,baselineOnlyFalse=0,overlapCancellations=0;
 function xor(a,b){return a^b}
 for(let it=0;it<5000;it++){
  const r=1+rng(5),p=1+rng(4),g=1+rng(5),len=p+g;
  const positions=Array.from({length:len},(_,i)=>i);for(let i=len-1;i>0;i--){const j=rng(i+1);[positions[i],positions[j]]=[positions[j],positions[i]];}
  const up=positions.slice(0,p).sort((a,b)=>a-b),gp=positions.slice(p).sort((a,b)=>a-b);
  const edges=gp.map(()=>{let a=rng(r+1),b=rng(r);if(b>=a)b++;return [a,b]});
  const col=edges.map(([a,b])=>(a<r?1<<a:0)^(b<r?1<<b:0));
  const factors=Array.from({length:1+rng(5)},()=>{let j=rng(r),mask=rng(1<<p),tab=Array.from({length:1<<p},()=>rng(2));return {j,mask,tab};});
  const rhs=Array.from({length:1<<p},(_,u)=>factors.reduce((a,f)=>a^(f.tab[u&f.mask]<<f.j),0));
  function truth(t,u,v){if(t===len)return v===rhs[u];let j=up.indexOf(t);if(j>=0)return truth(t+1,u,v)&&truth(t+1,u|(1<<j),v);j=gp.indexOf(t);return truth(t+1,u,v)||truth(t+1,u,v^col[j]);}
  function span(t){let s=new Set([0]);for(let i=0;i<g;i++)if(gp[i]>t)for(const x of Array.from(s))s.add(x^col[i]);return s;}
  function graph(t,v){let c=Array.from({length:r+1},(_,i)=>i);for(let i=0;i<g;i++)if(gp[i]>t){const [a,b]=edges[i],x=c[a],y=c[b];c=c.map(z=>z===y?x:z);}
   const parity=new Array(r+1).fill(0);for(let j=0;j<r;j++)parity[c[j]]^=(v>>j)&1;return parity.every((z,j)=>j===c[r]||z===0);}
  const brute=truth(0,0,0);let derived=span(-1).has(rhs[0]),graphic=graph(-1,rhs[0]);if(derived&&!brute)baselineOnlyFalse++;
  for(let j=0;j<p;j++){const s=span(up[j]);for(let u=0;u<(1<<p);u++)if(!(u&(1<<j))){const d=rhs[u]^rhs[u|(1<<j)];const ok=s.has(d),gg=graph(up[j],d);if(ok!==gg)throw Error("graph mismatch");edgeChecks++;derived=derived&&ok;graphic=graphic&&gg;}}
  if(brute!==derived||brute!==graphic)throw Error("causal mismatch "+it);
  // Independent example: shared bit cancellation can remove two individually illegal changes.
  if(it===0){const a=1,b=1;if((a^b)!==0)throw Error("cancel");overlapCancellations++;}
  cases++;if(brute)yes++;else no++;
 }
 return {cases,yes,no,edgeChecks,baselineOnlyFalse,overlapCancellations,seed:"123456789"};
}
console.log(JSON.stringify(checker(),null,2));
