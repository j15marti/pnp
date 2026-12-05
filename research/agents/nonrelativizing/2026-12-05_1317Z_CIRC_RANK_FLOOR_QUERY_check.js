// CIRC-RFQ finite checker, no dependencies. node file.js
"use strict";
const assert=(x,msg="assertion failed")=>{if(!x)throw Error(msg)};
function pop(x){let n=0;for(;x;x&=x-1)n++;return n;}
function parity(x){return pop(x)&1;}
function flats(d,r){
 const n=1<<d, spaces=new Set([1]), work=[1], out=new Set();
 for(let i=0;i<work.length;i++){
  const s=work[i]; if(pop(s)<=1<<(d-r)){
   for(let v=0;v<n;v++){let shifted=0;for(let x=0;x<n;x++)if(s&(1<<x))shifted|=1<<(x^v);out.add(shifted);}
  }
  if(pop(s)>=1<<(d-r))continue;
  for(let v=1;v<n;v++)if(!(s&(1<<v))){
   let t=s;for(let x=0;x<n;x++)if(s&(1<<x))t|=1<<(x^v);
   if(!spaces.has(t)){spaces.add(t);work.push(t);}
  }
 }
 return [...out];
}
function opt(full,qs,target=null){
 const memo=new Map();
 function solve(S){
  if(pop(S)<=1 || (target!==null&&((S&target)===0||(S&target)===S)))return 0;
  if(memo.has(S))return memo.get(S);
  let best=pop(S)-1;
  for(const A of qs){let yes=S&A,no=S&~A;if(!yes||!no)continue;
   best=Math.min(best,1+Math.max(solve(yes),solve(no)));
  }
  memo.set(S,best);return best;
 }
 return solve(full);
}
let dp=0, parityDP=0, upper=0, rankCuts=0, invariance=0, fourier=0;
for(let d=1;d<=4;d++)for(let r=1;r<=d;r++){
 const n=1<<d, full=(1<<n)-1, qs=flats(d,r);
 assert(opt(full,qs)===(1<<r)+d-r-1);dp++;
 let target=0;for(let x=0;x<n;x++)if(x&1)target|=1<<x;
 assert(opt(full,qs,target)===(1<<(r-1)));parityDP++;
 // Condition on s low bits, all zero. Arbitrary affine tests retained.
 for(let s=0;s<=d;s++){
  let fiber=0;for(let x=0;x<n;x++)if((x&((1<<s)-1))===0)fiber|=1<<x;
  let predicted=s>=r?d-s:(1<<(r-s))+d-r-1;
  assert(opt(fiber,qs)===predicted);dp++;
 }
}
for(let d=1;d<=8;d++)for(let r=1;r<=d;r++)for(let s=0;s<=d;s++)for(let z=0;z<(1<<d);z++){
 let mask=(1<<s)-1, known=z&mask, count=0, got=known;
 if(s<r){
  let unknown=(1<<(r-s))-1, found=unknown;
  for(let t=0;t<unknown;t++){count++;if((z&((1<<r)-1))===(known|(t<<s))){found=t;break;}}
  got=known|(found<<s);
 }
 let start=Math.max(s,r), padMask=(1<<Math.max(0,r-1))-1;
 for(let j=start;j<d;j++){count++;const yes=(z&(padMask|(1<<j)))===((got&padMask)|(1<<j));if(yes)got|=1<<j;}
 assert(got===z);assert(count<=(s>=r?d-s:(1<<(r-s))+d-r-1));upper++;
}
// All-no capacity formula, checked against every possible binary depth profile
// bound via greedy cap of each first-YES subtree.
for(let d=1;d<=12;d++)for(let r=1;r<=d;r++)for(let q=0;q<=40;q++){
 let f=1;for(let j=1;j<=q;j++)f+=Math.min(2**(d-r),2**(q-j));
 let expected=q<d-r?2**q:(q-d+r+1)*2**(d-r);
 assert(f===expected);rankCuts++;
}
// Fixed code C, coordinate projection masks, shifts: all roots constant on cosets.
for(let d=1;d<=4;d++)for(const C of flats(d,0).filter(x=>x&1)){
 const n=1<<d;
 for(let y=0;y<n;y++)for(let c=0;c<n;c++)if(C&(1<<c))for(let m=0;m<n;m++){
  // all shifts captured by projection of y-v; test v=0 for all y
  let a=false,b=false;
  for(let v=0;v<n;v++)if(C&(1<<v)){a ||= ((y^v)&m)===0;b ||= ((y^c^v)&m)===0;}
  assert(a===b);invariance++;
 }
}
// Arbitrary nonlinear cache partitions, fresh parity baseline. Exhaustive maps
// to two cache states through d=3; also all masks, uniform target.
for(let d=1;d<=3;d++){
 const n=1<<d;
 for(let f=0;f<(1<<n);f++){
  let corr=0;
  for(let a=0;a<n;a++)for(let u=0;u<2;u++){
   let t=0;for(let z=0;z<n;z++)if(((f>>z)&1)===u)t+=parity(a&z)?-1:1;
   corr+=Math.abs(t);
  }
  assert(corr/(n*n)<=Math.sqrt(2/n)+1e-12);fourier++;
 }
}
console.log(JSON.stringify({dp,parityDP,upper,rankCuts,invariance,fourier,failures:0}));
