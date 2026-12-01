// Exact exponent arithmetic, not a solver or resource measurement.
let pair=0,coarseFail=0,scan=0,rows=[];
const max=(...x)=>x.reduce((a,b)=>a>b?a:b);
function calc(k,p){k=BigInt(k);p=BigInt(p);let D=100n*k*k,s=70n*k*k,t=30n*k*k*k+70n*k*k-k,qs=t-10n*k*k,ql=10n*k*k*k,bs=100n,bl=100n*k;let v=max(t,qs+bs,ql+bl),sp=max(s,p*bl),u=max(t,qs+p*bs,ql+p*bl),co=max(t,max(qs,ql)+p*bl)+(k-1n)*sp;return {D,s,t,qs,ql,bs,bl,v,sp,u,co,ordinary:u+(k-1n)*sp,oracle:v+(k-2n)*s,selected:t+(k-3n)*s,threshold:k*D,k};}
for(let k=2;k<=1000;k++){const K=BigInt(k);if(3n*70n*(K-1n)<=40n*K)throw Error("G bound");for(let p=1;p<=Math.floor(.7*k);p++){if(k<7)continue;let a=calc(k,p);if(a.ordinary!==a.threshold-K||a.oracle<(K-1n)*a.D||a.selected<(K-2n)*a.D)throw Error("profile");pair++;}}
for(let p=4;p<=500;p++){let a=calc(2*p,p);if(a.co<=a.threshold||a.ordinary>=a.threshold)throw Error("coarse");coarseFail++;}
for(let p=4;p<=100;p++){let first=null,old=null;for(let k=2;k<=1000;k++){let a=calc(k,p);scan++;if(a.ordinary<a.threshold&&first===null)first=k;if(a.co<a.threshold&&old===null)old=k;}if([4,10,20,50,100].includes(p))rows.push({p,first,old});}
console.log(JSON.stringify({pair,coarseFail,scan,rows},null,2));
