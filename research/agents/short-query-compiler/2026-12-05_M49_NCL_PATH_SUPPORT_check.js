"use strict";
// M49-NCL exact path support recurrence and temporal cut split check.
const check = ()=>{
const assert=(x,msg)=>{if(!x)throw Error(msg)};
let counts={pathCoefficientChecks:0,minimumSupportChecks:0,splitSearchChecks:0,adjacentStepPairChecks:0};
for(let m=2;m<=15;m++){
 let prev2=1n,prev1=3n;for(let i=2;i<=m;i++){let cur=prev1^(prev2<<BigInt(1<<(i-1)));prev2=prev1;prev1=cur}
 let p=prev1^1n, total=0,degree=0;
 for(let S=0;S<1<<m;S++){let expected=!!S&&!(S&(S<<1));let b=!!((p>>BigInt(S))&1n);assert(b===expected,"independent coefficient");counts.pathCoefficientChecks++;if(b){total++;degree=Math.max(degree,S.toString(2).replace(/0/g,"").length)}}
 let a=0,b=1;for(let i=0;i<m+2;i++){[a,b]=[b,a+b]}assert(total===a-1&&degree===Math.ceil(m/2),"support and degree");counts.minimumSupportChecks++;
 let L=Math.ceil(Math.log2(m));
 for(let i=0;i<m-1;i++){let a=(1<<i)-1,b=(1<<(i+1))-1;assert((a^b)===(1<<i),"step adjacency");counts.adjacentStepPairChecks++}
 if(m<=10)for(let x=0;x<1<<(m-1);x++)for(let s=0;s<=L;s++){
   const bit=j=>j===0?1:j===m?0:(x>>(j-1))&1;
   let lo=0,hi=m,code=0;
   for(let k=0;k<s;k++){let b=0;if(hi-lo>1){let mid=(lo+hi)>>1;b=bit(mid);if(b)lo=mid;else hi=mid}code=(code<<1)|b}
   lo=0;hi=m;
   for(let k=s-1;k>=0;k--){if(hi-lo>1){let mid=(lo+hi)>>1;if((code>>k)&1)lo=mid;else hi=mid}}
   let t=0;while(hi-lo>1){let mid=(lo+hi)>>1;if(bit(mid))lo=mid;else hi=mid;t++}
   assert(bit(lo)&&!bit(hi)&&t<=L-s,"split replay");counts.splitSearchChecks++
 }
}
return counts
};
console.log(JSON.stringify(check(),null,2));
