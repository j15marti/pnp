// Exact finite checker for the window checkpoint characterization.
let profiles=0,windows=0,subsets=0,strict=0,maxRatio=0;
for(let T=1;T<=8;T++){
 for(let mask=0;mask<3**(T-1);mask++){
  let e=[1],v=mask;for(let i=1;i<T;i++){e.push(v%3+1);v=Math.floor(v/3)}
  profiles++;
  let K=Infinity;for(let s=0;s<2**(T-1);s++){let g=0,c=0,last=0;for(let i=1;i<T;i++)if(s&(1<<(i-1))){c+=e[i];g=Math.max(g,i-last);last=i}g=Math.max(g,T-last);K=Math.min(K,Math.max(c,g));subsets++}
  let W=Infinity;for(let L=1;L<=T;L++){let m=0;for(let j=1;j+L<=T;j+=L)m+=Math.min(...e.slice(j,j+L));W=Math.min(W,Math.max(L,m));windows++}
  if(!(W<=K&&K<=2*W&&T<=K*(K+1)))throw Error("fail");
  if(K>W)strict++;maxRatio=Math.max(maxRatio,K/W);
 }
}
let growing=[];for(let m of [4,8,16,32,64,128,256]){let e=Array.from({length:m*m},(_,i)=>1+Math.min(i%m,m-i%m));let C=e.reduce((a,b)=>a+b,0);let g=m-1;growing.push({m,T:m*m,C,checkpointBits:g,maxGap:m,CMsqrt:Math.sqrt(C)})}
console.log(JSON.stringify({profiles,windows,subsets,strict,maxRatio,growing},null,2));
