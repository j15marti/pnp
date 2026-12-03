'use strict';
const check=function(){
 let games=0,subgames=0,affineChecks=0,rootChecks=0;
 const lines=[1,2,3],full=15;const line=l=>1|(1<<l);
 function add(s,l){let out=s;for(let x=0;x<4;x++)if(s>>x&1)out|=1<<(x^l);return out;}
 function affine(s){for(let x=0;x<4;x++)for(let y=0;y<4;y++)for(let z=0;z<4;z++)if((s>>x&1)&&(s>>y&1)&&(s>>z&1)&&!(s>>(x^y^z)&1))throw Error("not affine");affineChecks++;}
 function trial(q,t){
  function truth(i,h){if(i===q.length)return !!(t>>h&1);let a=truth(i+1,h),b=truth(i+1,h|(1<<i));return q[i]==="E"?a||b:a&&b;}
  function build(i,h,l){
   let s;if(i===q.length){const b=(t>>h)&1;s=add(add(1,l),b?lines.find(x=>x!==l):l);}
   else if(q[i]==="U"){s=build(i+1,h,l)&build(i+1,h|(1<<i),l);}
   else{const other=lines.filter(x=>x!==l);const a=build(i+1,h,other[0]),b=build(i+1,h|(1<<i),other[1]);affine(a&b);s=add(a&b,l);}
   affine(s);if(s!==(truth(i,h)?full:line(l)))throw Error("gadget mismatch");subgames++;return s;
  }
  const s=build(0,0,1);if(!!(s>>2&1)!==truth(0,0))throw Error("root mismatch");rootChecks++;games++;
 }
 for(let n=1;n<=3;n++)for(let qs=0;qs<(1<<n);qs++)for(let t=0;t<(1<<(1<<n));t++)trial(Array.from({length:n},(_,i)=>qs>>i&1?"E":"U"),t);
 return {games,subgames,affineChecks,rootChecks,discrepancies:0};
};
console.log(JSON.stringify(check(),null,2));
