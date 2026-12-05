"use strict";
function benchmark(){
 const cap=1000000, result=[];
 function source(k,unsat){
  const n=k*k,clauses=[],leaves=[],edges=[];
  for(let r=0;r<k;r++)for(let c=0;c<k;c++){let v=r*k+c;if((r+c)%2){leaves.push(v);continue}
   let nbr=[];if(c>0)nbr.push(v-1);if(c+1<k)nbr.push(v+1);if(r+1<k)nbr.push(v+k);
   if(nbr.length>=2){let [a,b]=nbr;clauses.push([[],v],[[a,b],-1]);edges.push([a,b])}}
  let ind=[];for(let v of leaves)if(!edges.some(([a,b])=>a===v&&ind.includes(b)||b===v&&ind.includes(a)))ind.push(v);
  let r=Math.min(k,ind.length),pins=unsat?[...edges[0],...leaves.filter(v=>!edges[0].includes(v))].slice(0,r):ind.slice(0,r);
  let A=pins.map((v,j)=>j?[pins[j-1],v]:[v]),b=pins.map((_,j)=>j?0:1);
  return {n,clauses,pins,A,b,r}
 }
 function run(src,mode){
  let ev=0,found=false,probes=0;const tick=(n=1)=>{ev+=n;if(ev>cap)throw "cap"};
  const {n,clauses,A,b,r}=src;const bit=i=>1n<<BigInt(i);
  const pset=m=>{let v=[];for(let i=0;i<n;i++)if(m&bit(i))v.push(i);return v};
  function close(p){probes++;tick(n);let z=Array(n).fill(false);for(let i of p){tick();z[i]=true}
   for(;;){let change=false;for(let [a,h] of clauses){tick();let yes=true;for(let i of a){tick();if(!z[i]){yes=false;break}}if(yes){if(h<0)return null;tick();if(!z[h]){z[h]=true;change=true}}}if(!change)return z}}
  function syndrome(z){for(let j=0;j<r;j++){let v=0;for(let i of A[j]){tick();v^=Number(z[i])}if(v!==b[j])return false}return true}
  function tryPins(p){let z=close(p);if(z&&syndrome(z))found=true}
  try{
   tick(n+clauses.length+A.reduce((a,row)=>a+row.length,0)); // source read, same for all
   if(mode==="sparse"){
    let P=new Set([0n]);
    for(let j=0;j<r;j++){let factors=A[j].map(bit);if(!b[j])factors.push(0n);let Q=new Set();for(let u of P)for(let v of factors){tick();let w=u|v;Q.has(w)?Q.delete(w):Q.add(w)}P=Q}
    for(let u of P){tick(n);tryPins(pset(u));if(found)break}
   }else if(mode==="bank"){
    let p=[];function comb(start,left){if(found)return;tick();if(!left){tryPins(p);return}for(let i=start;i<=n-left&&!found;i++){p.push(i);comb(i+1,left-1);p.pop()}}
    for(let j=0;j<=r&&!found;j++)comb(0,j);
   }else{
    for(let m=0n;m<(1n<<BigInt(n))&&!found;m++){probes++;tick(n);let z=Array.from({length:n},(_,i)=>Boolean(m&bit(i))),good=true;
     for(let [a,h] of clauses){tick();let all=true;for(let i of a){tick();if(!z[i]){all=false;break}}if(all&&(h<0||!z[h])){good=false;break}}if(good&&syndrome(z))found=true}
   }
   return {decision:found?"SAT":"UNSAT",events:ev,probes}
  }catch(e){if(e!=="cap")throw e;return {decision:"CAPPED",events:ev,probes}}
 }
 for(let k of [4,6,8,10,12,16])for(let unsat of [false,true]){let src=source(k,unsat),out={n:src.n,r:src.r,expected:unsat?"UNSAT":"SAT"};for(let mode of ["sparse","bank","enum"]){out[mode]=run(src,mode);if(out[mode].decision!=="CAPPED"&&out[mode].decision!==out.expected)throw Error("wrong answer")}
 result.push(out)}return result;
}
console.log(JSON.stringify(benchmark(),null,2));
