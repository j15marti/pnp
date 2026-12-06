function run(){
 let checks={splice:0,interval:0,adaptive:0,weighted:0,cache:0};
 for(let B=1;B<=64;B++){
  for(let j=0;j<B;j++){
   let z=i=>+(i>j);
   let bad=[];for(let i=0;i<B;i++)if(z(i)!==z(i+1))bad.push(i);
   if(bad.length!==1||bad[0]!==j)throw Error("splice");checks.splice++;
   for(let l=0;l<B;l++)for(let r=l+1;r<=B;r++){if((z(l)!==z(r))!==(l<=j&&j<r))throw Error("interval");checks.interval++;}
   let l=0,r=B,q=0;while(r-l>1){let u=(l+r)>>1;q++;if(z(u))r=u;else l=u;}if(l!==j||q>Math.ceil(Math.log2(B)))throw Error("binary");checks.adaptive++;
  }
 }
 let seed=123456789;function rand(k){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed%k;}
 for(let trial=0;trial<1500;trial++){
  let B=2+rand(63), h=1+rand(8), group=Array.from({length:B},()=>rand(h)), lists=Array.from({length:h},()=>Array.from({length:rand(20)},()=>{let l=rand(B);return [l,l+1+rand(B-l)];}));
  let cost=0,success=0;
  for(let j=0;j<B;j++)for(let [l,r] of lists[group[j]]){cost+=r-l;if(l<=j&&j<r){success++;break;}}
  if(2*h*B*cost < success*success*B)throw Error("cache bound"); // Ecost >= (success/B)^2 * B/(2h)
  checks.cache++;
  let list=lists[0], union=new Set(), total=0;for(let [l,r] of list){total+=r-l;for(let i=l;i<r;i++)union.add(i);}
  if(total<union.size)throw Error("coverage");checks.weighted++;
 }
 return checks;
}
console.log(JSON.stringify(run()));
