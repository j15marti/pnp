function cmControls(){
 let checks=0;const check=b=>{checks++;if(!b)throw Error("CM check "+checks)};
 const h=-.25*Math.log2(.25)-.75*Math.log2(.75),g=1-h-1/8;
 for(let T=1;T<=1000;T++){
  const n=512+T,L=19,M=Math.ceil(128*Math.log2(T+n+2));
  const tail=2**(2-g*(M+1))/(1-2**(-g));
  check(16*(T+L)*tail<1);
 }
 for(let T=1;T<=80;T++)for(let L=1;L<=40;L++){
  let hist=Array(T).fill(0),errors=Array(T).fill(0);
  for(let t=-L+1;t<T;t++)for(let j=Math.max(0,t);j<Math.min(T,t+L);j++){hist[j]++;if(j%7===0)errors[j]++}
  for(let j=0;j<T;j++){check(hist[j]===L);check(errors[j]===((j%7===0)?L:0))}
 }
 // Chunkwise tail-counting inequalities for all small state/error counts.
 for(let m0=1;m0<=48;m0++)for(let r=0;r<=20;r++)for(let e=0;e<=20;e++){
  let a=0,b=0;for(let m=1;m<=m0;m++){a+=r>m/8?1:0;b+=e>m/4?1:0}
  check(a<=8*r&&b<=4*e);
 }
 return checks;
}
console.log('Finite CM assertions passed:', cmControls());
