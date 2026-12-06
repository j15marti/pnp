// M49-SRC: finite controls, not asymptotic proof verification.
"use strict";
function parity(x){let p=0;while(x){p^=1;x&=x-1;}return p;}
function run(){
 let checks=0, cases=0, lists=0, exact=0;
 function ok(b){checks++;if(!b)throw Error("failed assertion "+checks);}
 function test(m,E){
  cases++;const M=1<<m,N=E.length;
  if(!N)return;
  const span=new Set([0]);for(const [a] of E)for(const v of [...span])span.add(v^a);
  const r=Math.log2(span.size);ok(Number.isInteger(r));
  const seen=new Set(), reps=[];
  for(let y=0;y<M;y++){
   const signature=E.map(([a])=>parity(a&y)).join("");
   if(!seen.has(signature)){seen.add(signature);reps.push(y);}
  }
  ok(reps.length===span.size);
  const scores=reps.map(y=>E.reduce((s,[a,b])=>s+(parity(a&y)===b?1:-1),0));
  const exactCount=scores.filter(s=>s===N).length;
  ok(exactCount<=1);exact+=exactCount;
  let B=0,minDist=N;
  for(let i=0;i<reps.length;i++)for(let j=i+1;j<reps.length;j++){
   const dot=E.reduce((s,[a])=>s+(parity(a&(reps[i]^reps[j]))?-1:1),0);
   B=Math.max(B,dot);minDist=Math.min(minDist,(N-dot)/2);
  }
  // B>=0 is a conservative upper bound on every distinct codeword inner product.
  for(let k=1;k<=N;k++){
   const L=scores.filter(s=>s>=k).length;lists++;
   if(k*k>B*N)ok(L*(k*k-B*N)<=N*(N-B));
   if(2*(N-k)/2<minDist)ok(L<=1);
  }
  ok(scores.filter(s=>s===N).length*(1<<(m-r))===Array.from({length:M},(_,y)=>y).filter(y=>E.every(([a,b])=>parity(a&y)===b)).length);
 }
 for(let m=1;m<=2;m++){
  const M=1<<(m+1);
  for(let mask=1;mask<(1<<M);mask++){
   const E=[];for(let i=0;i<M;i++)if(mask>>i&1)E.push([i>>1,i&1]);test(m,E);
  }
 }
 let seed=92317;function next(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed;}
 for(let m=3;m<=6;m++)for(let j=0;j<250;j++){
  const E=[];for(let a=0;a<(1<<m);a++)for(let b=0;b<2;b++)if((next()>>>24)<(j%200+20))E.push([a,b]);
  test(m,E);
 }
 // Basis supports full rank, yet many approximate candidates.
 for(let m=2;m<=12;m++){const E=Array.from({length:m},(_,i)=>[1<<i,0]);const L=Array.from({length:1<<m},(_,y)=>y).filter(y=>{let w=0;for(let v=y;v;v&=v-1)w++;return w<=1;}).length;ok(L===m+1);test(Math.min(m,6),E.filter(([a])=>a<(1<<Math.min(m,6))));}
 return {checks,cases,lists,exact};
}
if(typeof module!=="undefined")module.exports=run;
if(typeof console!=="undefined")console.log(JSON.stringify(run()));
