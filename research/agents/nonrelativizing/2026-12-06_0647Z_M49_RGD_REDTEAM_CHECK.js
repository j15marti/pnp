'use strict';
const check = function check(){
 const c={cover:0,partition:0,corpwitness:0,seedtrap:0,amplification:0,checkpoint:0};
 const assert=(v,k)=>{if(!v)throw Error(k);c[k]++};
 const pc=x=>{let s=0;while(x){x&=x-1;s++}return s};
 for(let m=1;m<=3;m++){
  const N=1<<m,all=(1<<N)-1;
  for(let set=0;set<=all;set++){
   const r=pc(set);const shifts=Array.from({length:N},(_,s)=>{let v=0;for(let x=0;x<N;x++)if((set>>x)&1)v|=1<<(x^s);return v});
   let unions=new Set([0]);
   for(let l=1;l<=m+1;l++){
    unions=new Set([...unions].flatMap(u=>shifts.map(v=>u|v)));
    const covered=unions.has(all);
    if(l*r<N)assert(!covered,"cover");
    if(BigInt(N)*BigInt(N-r)**BigInt(l)<BigInt(N)**BigInt(l))assert(covered,"cover");
   }
  }
 }
 // A is the subset of rejecting random tapes with admissible accepting traces.
 // The gap completion is 0 below 2/5, 1 above 3/5, arbitrary in between.
 for(let N=1;N<=180;N++)for(let r=0;r<=N;r++)for(let a=0;a<=r;a++){
  for(let L=0;L<=1;L++){
   if(5*a<=2*N&&L!==0)continue;
   if(5*a>=3*N&&L!==1)continue;
   if(L===1&&3*r>N)continue;
   if(L===0&&3*r<2*N)continue;
   assert(L===0,"partition");
   assert(15*(r-a)>=(N),"partition");
  }
  // one-sided: if L=1, r=0; if L=0, r>=2N/3; L iff a>0.
  const L=Number(a>0);
  if((L===1&&r===0)||(L===0&&3*r>=2*N)){
   assert(L===0&&a===0,"corpwitness");
   assert(3*(r-a)>=2*N,"corpwitness");
  }
 }
 for(let m=2;m<=16;m++){
  const N=1<<m;assert(3<=N,"seedtrap");
  // A single bad seed, all other tapes accept: existential self-consistency.
  assert(3*(N-1)>=2*N,"seedtrap");
 }
 for(let m=1;m<=100000;m++){
  const t=1000*Math.ceil(Math.log2(m+2)),d=m*t;
  assert(Math.log(d)-t/50<0&&Math.log(2)-t/50<0,"amplification");
 }
 // min-checkpoint cover, with a public zero state at t=0 and a final partial interval.
 for(let T=0;T<=180;T++){
  const S=Array.from({length:T+1},(_,i)=>1+(i*29+T*13)%17);
  for(let h=1;h<=Math.max(1,T+1);h++){
   let P=0,last=0;
   for(let start=1;start+h-1<=T;start+=h){
    let j=start;for(let k=start+1;k<start+h;k++)if(S[k]<S[j])j=k;
    P+=S[j];assert(j-last<=2*h-1,"checkpoint");last=j;
   }
   assert(T-last<=2*h-1,"checkpoint");
   assert(h*P<=S.reduce((a,b)=>a+b,0),"checkpoint");
  }
 }
 return c;
};
console.log(JSON.stringify(check()));
