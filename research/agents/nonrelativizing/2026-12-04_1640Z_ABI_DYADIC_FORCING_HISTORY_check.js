'use strict';
function check(){
 let seed=20261204;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)};
 const eq=(a,b,msg)=>{if(a!==b)throw Error(msg+": "+a+" != "+b)};
 const par=x=>{let p=0;while(x){p^=1;x&=x-1}return p};
 const mv=(A,v)=>A.reduce((z,row,i)=>z|(par(row&v)<<i),0);
 const mm=(A,B)=>A.map(row=>B.reduce((z,b,j)=>z^((row>>j&1)?b:0),0));
 const powers=(A,l)=>{let p=[A];for(let j=1;j<l;j++)p.push(mm(p[j-1],p[j-1]));return p};
 const force=(terms,i)=>terms.reduce((z,[mask,v])=>z^((i&mask)===mask?v:0),0);
 function evalAt(P,l,x0,terms,t){
   let x=x0;for(let j=0;j<l;j++)if(t>>j&1)x=mv(P[j],x);
   for(let b=l-1;b>=0;b--)if(t>>b&1){
     let low=(1<<b)-1,a=t&~((1<<(b+1))-1),v=0;
     for(const [mask,co] of terms){
       let hi=mask&~low;if((a&hi)!==hi)continue;
       let z=co;for(let j=0;j<b;j++)if(!(mask>>j&1))z^=mv(P[j],z);
       v^=z;
     }
     for(let j=0;j<b;j++)if(t>>j&1)v=mv(P[j],v);
     x^=v;
   }return x;
 }
 function mobius(a,l){a=a.slice();for(let j=0;j<l;j++)for(let i=0;i<a.length;i++)if(i>>j&1)a[i]^=a[i^(1<<j)];return a}
 let endpointChecks=0,systems=0,singularControls=0,nonlinearChecks=0,mutants=0,denseChecks=0,parityChecks=0,mixedGadgetChecks=0;
 for(let trial=0;trial<600;trial++){
   let l=1+rnd(8),d=1+rnd(6),A=Array.from({length:d},()=>rnd(1<<d)),x0=rnd(1<<d);
   if(trial%5===0){A[0]=0;singularControls++}if(trial%5===1)A=A.map((_,i)=>1<<i);
   const P=powers(A,l),terms=Array.from({length:rnd(15)},()=>[rnd(1<<l),rnd(1<<d)]);
   let state=x0;for(let t=0;t<1<<l;t++){
     eq(evalAt(P,l,x0,terms,t),state,"dyadic");endpointChecks++;
     state=mv(A,state)^force(terms,t);
   }systems++;
 }
 // Recover the forcing from nonlinear actual transitions, then replay and reject single defects.
 for(let trial=0;trial<120;trial++){
   let l=1+rnd(6),d=2+rnd(4),A=Array.from({length:d},()=>rnd(1<<d)),P=powers(A,l),x0=rnd(1<<d);
   let C=Array.from({length:d},()=>rnd(1<<d)),h=rnd(1<<d),m=rnd(1<<l);
   const F=(i,x)=>mv(C,x)^(((x&3)===3)?h:0)^((i&m)===m?1:0);
   let a=[],xs=[x0];for(let i=0;i<1<<l;i++){let y=F(i,xs[i]);a.push(y^mv(A,xs[i]));xs.push(y)}
   const terms=mobius(a,l).map((v,i)=>[i,v]).filter(x=>x[1]);
   for(let i=0;i<1<<l;i++){eq(evalAt(P,l,x0,terms,i),xs[i],"nonlinear");nonlinearChecks++}
   // Change forcing at one in-range time < maximal endpoint. The first mismatch must occur there.
   const j=rnd((1<<l)-1);a[j]^=1;const bad=mobius(a,l).map((v,i)=>[i,v]).filter(x=>x[1]);let first=-1;
   for(let i=0;i<(1<<l)-1;i++){if(evalAt(P,l,x0,bad,i+1)!==F(i,evalAt(P,l,x0,bad,i))){first=i;break}}
   eq(first,j,"first defect");mutants++;
 }
 for(let l=2;l<=12;l++)for(let A=0;A<2;A++){
   let y=0,arr=[];for(let i=0;i<1<<l;i++){let f=+(i%2===0&&i>>1!==0);arr.push(f^(A&y));eq(y,+(i%2===1&&i>>1!==0),"easy history");y=f;denseChecks++}
   const even=arr.filter((_,i)=>i%2===0);
   eq(mobius(even,l-1).filter(Boolean).length,(1<<(l-1))-1,"dense restriction");
 }
 for(let l=1;l<=8;l++)for(let trial=0;trial<20;trial++){
   let a=Array.from({length:1<<l},()=>rnd(2)),coeff=mobius(a,l);eq(coeff[(1<<l)-1],a.reduce((x,y)=>x^y,0),"parity top coefficient");parityChecks++;
 }
 for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let c=0;c<2;c++){
   let count=0;for(let z=0;z<2;z++)for(let u=0;u<2;u++)if((u===(b^z))&&(!a||!z)&&(a||u)&&(!z||c))count++;
   eq(count,+(!!(a||b||c)),"mixed gadget");mixedGadgetChecks++;
 }
 return {systems,endpointChecks,singularControls,nonlinearChecks,mutants,denseChecks,parityChecks,mixedGadgetChecks,discrepancies:0};
}
console.log(JSON.stringify(check()));
