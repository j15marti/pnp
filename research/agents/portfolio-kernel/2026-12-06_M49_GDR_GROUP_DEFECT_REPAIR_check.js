"use strict";
// CIRC-M49-GDR: finite controls only, no asymptotic proof or benchmark.
const result = (function checker(){
 const e=[0,1,2,3,4], key=x=>x.join(""), eq=(a,b)=>key(a)===key(b);
 const mul=(a,b)=>b.map(i=>a[i]), inv=a=>{let b=[];a.forEach((v,i)=>b[v]=i);return b};
 const cyc=(...xs)=>{let a=e.slice();xs.forEach((x,i)=>a[x]=xs[(i+1)%xs.length]);return a};
 const alpha=cyc(0,1,2,3,4), beta=cyc(0,2,4,3,1), comm=(a,b)=>mul(mul(mul(a,b),inv(a)),inv(b)), gamma=comm(alpha,beta);
 const perms=a=>a.length===0?[[]]:a.flatMap((v,i)=>perms(a.filter((_,j)=>i!==j)).map(p=>[v,...p]));
 const G=perms(e), conj=(h,g)=>mul(mul(h,g),inv(h));
 const pairs=new Map(G.map(h=>[key(conj(h,gamma)),[conj(h,alpha),conj(h,beta)]]));
 const product=a=>a.reduce(mul,e);
 const assert=(v,msg)=>{if(!v)throw Error(msg)};
 assert(pairs.size===24,"commutator not 5-cycle");
 const lengths=[1];for(let i=1;i<=6;i++)lengths.push(4*lengths[i-1]+1);
 function indexed(q,table,level,prefix,neg,target,index){
  const d=q.length-level;
  if(d===0)return (!!table[prefix]!==neg)?target:e;
  const and=(q[level]===0)!==neg, L=lengths[d-1];
  if(index===4*L)return and?e:target;
  const block=Math.floor(index/L), off=index%L, [a,b]=pairs.get(key(target));
  const child=and?(block%2):(1-block%2), reverse=block>=2;
  const result=indexed(q,table,level+1,2*prefix+child,and?neg:!neg,child===0?a:b,reverse?L-1-off:off);
  return reverse?inv(result):result;
 }
 function truth(q,t,level=0,prefix=0){
  if(level===q.length)return !!t[prefix];
  const a=truth(q,t,level+1,prefix*2),b=truth(q,t,level+1,prefix*2+1);
  return q[level]===0?a&&b:a||b;
 }
 const stats={qbf_cases:0,indexed_letters:0,repair_prefixes:0,grammar_prefixes:0,dense_defects:0};
 for(let n=0;n<=3;n++){
  for(let mask=0;mask<(1<<n);mask++){
   const q=Array.from({length:n},(_,j)=>(mask>>j)&1);
   for(let t=0;t<2**(2**n);t++){
    const table=Array.from({length:2**n},(_,j)=>(t>>j)&1);
    const a=Array.from({length:lengths[n]},(_,i)=>indexed(q,table,0,0,false,gamma,i));
    assert(eq(product(a),truth(q,table)?gamma:e),"qbf product");
    stats.qbf_cases++;stats.indexed_letters+=a.length;
   }
  }
 }
 let state=72489;const rnd=n=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state%n};
 for(let trial=0;trial<500;trial++){
  const n=1+rnd(64), g=Array.from({length:n},()=>G[rnd(G.length)]), a=Array.from({length:n+1},()=>G[rnd(G.length)]);
  const d=g.map((x,i)=>mul(mul(a[i],x),inv(a[i+1])));
  let p=e, correction=inv(a[0]);
  for(let i=0;i<=n;i++){
   assert(eq(p,mul(correction,a[i])),"noncommutative repair");
   stats.repair_prefixes++;
   if(i<n){p=mul(p,g[i]);correction=mul(correction,d[i]);}
  }
 }
 for(let trial=0;trial<500;trial++){
  const nodes=[{letter:G[rnd(G.length)]},{letter:G[rnd(G.length)]}], words=nodes.map(x=>[x.letter]), totals=nodes.map(x=>x.letter);
  for(let j=2;j<16;j++){
   const l=rnd(j),r=rnd(j);if(words[l].length+words[r].length>256)break;
   nodes.push({l,r});words.push([...words[l],...words[r]]);totals.push(mul(totals[l],totals[r]));
  }
  function prefix(i,k){let ans=e;while(k>0){let node=nodes[i];if(k===words[i].length)return mul(ans,totals[i]);assert(node.letter===undefined,"terminal partial");const len=words[node.l].length;if(k<=len)i=node.l;else{ans=mul(ans,totals[node.l]);k-=len;i=node.r;}}return ans;}
  const root=nodes.length-1;
  for(let k=0;k<=words[root].length;k++){assert(eq(prefix(root,k),product(words[root].slice(0,k))),"grammar prefix");stats.grammar_prefixes++;}
 }
 // Dense constant residual word: every local edge fails but powers repair all.
 for(let n=1;n<=64;n++){let p=e;for(let i=0;i<n;i++){p=mul(p,alpha);assert(eq(p,product(Array(i+1).fill(alpha))),"dense residual");stats.dense_defects++;}}
 // Noncommuting control.
 assert(!eq(mul(alpha,beta),mul(beta,alpha)),"order control");
 return stats;
})();
console.log(JSON.stringify(result,null,2));
