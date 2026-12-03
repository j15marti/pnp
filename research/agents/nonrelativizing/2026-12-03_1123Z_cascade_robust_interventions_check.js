function verify(){
 const assert=(b)=>{if(!b)throw Error("assertion failed")}; const pop=x=>{let c=0;for(;x;x&=x-1)c++;return c};
 let qbf=0, sets=0, threshold=0, greedy=0, group=0, calls=0, worst=0;
 for(let table=0;table<65536;table++){
  let expected=false,max=0;
  for(let a=0;a<4;a++) if(((table>>(4*a))&15)===15)expected=true;
  const bad=(mask,x)=>{let c=pop(mask);if(c<2)return false;if(c!==2)return true;let lo=mask&3,hi=(mask>>2)&3;if(pop(lo)!==1||pop(hi)!==1)return true;let a=(lo===2?1:0)+(hi===2?2:0);return ((table>>(4*a+x))&1)===0};
  for(let s=0;s<16;s++){
   let safe=true;for(let u=s;;u=(u-1)&s){for(let x=0;x<4;x++)if(bad(u,x))safe=false;if(!u)break}
   let want=pop(s)<2 || (pop(s)===2 && ![0,1,2,3].some(x=>bad(s,x)));
   assert(safe===want);sets++;if(safe)max=Math.max(max,pop(s));
  }
  assert(max===(expected?2:1));qbf++;
 }
 for(let m=2;m<=14;m++)for(let r=0;r<m;r++)for(let s=0;s<(1<<m);s++){
  let bad=pop(s)>r;let minimal=bad;for(let j=0;j<m;j++)if((s>>j)&1)minimal&&=pop(s^(1<<j))<=r;
  assert(minimal===(pop(s)===r+1));threshold++;
 }
 function batch(m,safe){let A=0,R=0,J=0;function visit(l,u){let block=((1<<(u-l))-1)<<l;J++;if(safe(A|block)){A|=block;return}if(u-l===1){R++;return}let mid=(l+u)>>1;visit(l,mid);visit(mid,u)}visit(0,m);assert(safe(A));for(let i=0;i<m;i++)if(!(A&(1<<i)))assert(!safe(A|(1<<i)));assert(R===m-pop(A));assert(J<=Math.min(2*m-1,1+2*R*Math.ceil(Math.log2(m))));group++;calls+=J;return A}
 for(let m=2;m<=12;m++)for(let r=1;r<m;r++){let all=(1<<m)-1,block=(1<<r)-1;let safe=s=>((s&block)!==block)||((s&~block)===0);let got=batch(m,safe);assert(got===block);let opt=0;for(let s=0;s<=all;s++)if(safe(s))opt=Math.max(opt,pop(s));assert(opt===m-1);greedy++;worst=Math.max(worst,opt/r)}
 for(let hyper=0;hyper<128;hyper++){let safe=s=>{for(let t=1;t<8;t++)if(((hyper>>(t-1))&1)&&((s&t)===t))return false;return true};batch(3,safe)}
 let rng=123456789;const next=()=>{rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng};
 for(let i=0;i<2000;i++){let m=2+next()%12,all=(1<<m)-1,edges=Array.from({length:1+next()%20},()=>1+next()%all);batch(m,s=>!edges.some(t=>(s&t)===t))}
 return {qbf,sets,threshold,greedy,group,calls,worst};
}
console.log(JSON.stringify(verify(),null,2));
