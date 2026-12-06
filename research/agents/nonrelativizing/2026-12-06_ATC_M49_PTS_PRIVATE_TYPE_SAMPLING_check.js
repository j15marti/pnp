// Finite controls for PTS. No asymptotic or SAT-solver simulation claim.
function run(){
let checks=0;
function ok(x){if(!x)throw Error("assertion "+checks);checks++}
const vec=[[0,0],[0,1],[1,0],[1,1]];
let seed=491;
function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
for(let test=0;test<128;test++){
 const F=Array.from({length:16},()=>Math.floor(rnd()*5)/4);
 const f=(u,v,a,b)=>F[8*u+4*v+2*a+b];
 for(const U of vec)for(const V of vec){
  const payoff=(A,B)=>{let s=0;for(let i=0;i<2;i++)for(let j=0;j<2;j++)s+=f(U[i],V[j],A[i],B[j]);return s/4};
  let maxmin=-Infinity,minmax=Infinity;
  for(const A of vec){
   const direct= Math.min(...vec.map(B=>payoff(A,B)));
   let local=0;for(let j=0;j<2;j++)local+=Math.min(...[0,1].map(b=>(f(U[0],V[j],A[0],b)+f(U[1],V[j],A[1],b))/2))/2;
   ok(Math.abs(direct-local)<1e-12);maxmin=Math.max(maxmin,direct);
  }
  for(const B of vec){
   const direct=Math.max(...vec.map(A=>payoff(A,B)));
   let local=0;for(let i=0;i<2;i++)local+=Math.max(...[0,1].map(a=>(f(U[i],V[0],a,B[0])+f(U[i],V[1],a,B[1]))/2))/2;
   ok(Math.abs(direct-local)<1e-12);minmax=Math.min(minmax,direct);
  }
  ok(maxmin<=minmax+1e-12);
 }
}
// Importance clipping and binary event KL inequality for rational distributions.
for(let a=1;a<20;a++)for(let b=1;b<20;b++)for(let l=2;l<=16;l++){
 const p=a/20,q=b/20;
 if(p/q>l){
 const kl=p*Math.log2(p/q)+(1-p)*Math.log2((1-p)/(1-q));
 ok(kl+1+1e-12>=p*Math.log2(l));
 ok(Math.max(0,p-l*q)<=p+1e-12);
 }
}
// Connected cycle correlated questions; count hits under independent draws.
for(let J=3;J<=64;J++){
 let hits=0;for(let u=0;u<J;u++)for(let v=0;v<J;v++)if(v===u||v===(u+1)%J)hits++;
 ok(hits===2*J);ok(Math.abs((J/2)*hits/(J*J)-1)<1e-12);
 for(let K=1;K<=8;K++)ok(Math.min(1,2*K*K/J)>=0);
}
return checks;
}

if(typeof console!=='undefined')console.log(run());
