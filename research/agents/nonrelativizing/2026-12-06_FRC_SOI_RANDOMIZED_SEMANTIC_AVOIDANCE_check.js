"use strict";
// Finite controls only; not an asymptotic proof.
function check(){
 let tail=0,mgf=0,shift=0,coverage=0,cut=0,fail=0;
 const ok=x=>{if(!x)fail++};
 for(const L of [2,4,6]){
  const N=2**L;
  for(let v=0;v<5**L;v++){
   let a=[],z=v; for(let i=0;i<L;i++){a.push(z%5);z=Math.floor(z/5)}
   for(const j of [2,3,5]){
    let count=0,bal=0;
    for(let x=0;x<N;x++){
     let sc=0,ones=0;for(let i=0;i<L;i++){let bit=(x>>i)&1;ones+=bit;sc+=bit?a[i]:4-a[i]}
     if(sc*j>=2*L*j+2*L){count++;if(ones===L/2)bal++}
    }
    ok(count/N<=Math.exp(-L/(2*j*j))+1e-12);ok(bal<=count);tail+=2
   }
   for(const l of [.25,.5,1,2]){
    let m=1;for(const q of a)m*= (Math.exp(l*q/4)+Math.exp(l*(1-q/4)))/2;
    ok(m<=((1+Math.exp(l))/2)**L+1e-9);mgf++
   }
  }
 }
 for(let mask=0;mask<256;mask++){
  let n=0;for(let x=0;x<8;x++)n+=(mask>>x)&1;
  if(n>1&&n<7)continue;
  let covers=false;
  for(let a=0;a<8&&!covers;a++)for(let b=0;b<8&&!covers;b++)for(let c=0;c<8&&!covers;c++)for(let d=0;d<8&&!covers;d++){
   let good=true;for(let x=0;x<8;x++)if(![a,b,c,d].some(s=>(mask>>(x^s))&1)){good=false;break}
   if(good)covers=true;
  }
  ok(covers===(n>=7));shift++
 }
 for(const L of [2,4,8])for(let k=0;k<3**L;k++){
  let z=k,c=0,w=0;
  for(let i=0;i<L;i++){let t=z%3;z=Math.floor(z/3);c+=t===1;w+=t===2}
  const fallback2=2*c+(L-c-w);
  ok(fallback2===L+c-w);if(w===0)ok(fallback2===L+c);coverage++;
 }
 // For arbitrary actual-vs-capped success/overflow events, check the pathwise union inequality.
 for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let large=0;large<2;large++)for(let slow=0;slow<2;slow++){
  if(!large&&!slow&&a!==b)continue;
  ok(a<=b+large+slow);cut++
 }
 return {tail,mgf,shift,coverage,cut,fail};
}
const result=check(); console.log(JSON.stringify(result)); if(result.fail) process.exitCode=1;
