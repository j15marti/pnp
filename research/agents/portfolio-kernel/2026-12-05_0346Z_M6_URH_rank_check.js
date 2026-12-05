"use strict";
function check(){
let seed=119237; function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
let trials=0,clauses=0,rankChecks=0,lowerChecks=0,wrongRoot=0;
function run(gates){
 const G=gates.length, nodes=[];
 const add=(cs=[])=>{let id=nodes.length;nodes.push(cs);return id};
 const pair=(cs=[])=>[add(cs),add(cs)];
 const true0=pair(),false0=pair([true0]);
 let cur=gates.map(()=>[false0,true0]); let tRail=true0,fRail=false0;
 function combine(op,a,b){if(op==='copy')return pair([a]);if(op==='or')return pair([[a[0],b[0]]]);if(op==='and')return pair([a,b]);throw Error(op)}
 // OR with identical operands may have repeated indices; use two copies instead.
 function op2(op,a,b){return a[0]===b[0]?combine('copy',a):combine(op,a,b)}
 let truth=[];
 for(const g of gates){let [op,a,b]=g;truth.push(op==='0'?false:op==='1'?true:op==='not'?!truth[a]:op==='and'?truth[a]&&truth[b]:truth[a]||truth[b]);}
 for(let t=1;t<=G;t++){
  const nextT=combine('copy',tRail),nextF=combine('copy',fRail);
  cur=gates.map(([op,a,b])=>op==='0'?[combine('copy',fRail),combine('copy',tRail)]:op==='1'?[combine('copy',tRail),combine('copy',fRail)]:op==='not'?[combine('copy',cur[a][1]),combine('copy',cur[a][0])]:[op2(op,cur[a][0],cur[b][0]),op2(op==='and'?'or':'and',cur[a][1],cur[b][1])]);
  tRail=nextT;fRail=nextF;
 }
 let out=combine('copy',cur[G-1][0]); let ranks=[];
 for(let v=0;v<nodes.length;v++){for(let [a,b] of nodes[v]){if(a>=v||b>=v||a===b)throw Error('grammar');clauses++}ranks[v]=Math.max(1,...nodes[v].map(([a,b])=>1+Math.min(ranks[a],ranks[b])));}
 let H=G+2; if(Math.max(...ranks)!==H+(truth[G-1]?0:1)||ranks[out[0]]!==H+(truth[G-1]?0:1))throw Error('root');trials++;
 // Generate lower labels sequentially, guaranteeing local lower condition.
 let low=[];
 for(let v=0;v<nodes.length;v++){let rhs=Math.max(1,...nodes[v].map(([a,b])=>1+Math.min(low[a],low[b])));low[v]=1+rnd(rhs);if(low[v]>ranks[v])throw Error('lower');lowerChecks++}
 for(let v=0;v<nodes.length;v++){for(let [a,b] of nodes[v])if(!(ranks[v]>ranks[a]||ranks[v]>ranks[b]))throw Error('upper');rankChecks++}
 if(!truth[G-1])wrongRoot++;
}
for(let n=1;n<=12;n++)for(let j=0;j<200;j++){let gs=[];for(let g=0;g<n;g++){let op=['0','1','not','and','or'][rnd(g?5:2)];gs.push([op,g?rnd(g):0,g?rnd(g):0]);}run(gs)}
return {trials,clauses,rankChecks,lowerChecks,falseOutputs:wrongRoot};
}
console.log(JSON.stringify(check()));
