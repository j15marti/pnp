// CLOCK-SOI-HCI Toeplitz collision and output uniformity controls.
let checks=0, trials=0;
for(let n=1;n<=6;n++)for(let h=0;h<=6;h++){
 const M=2**(n+h-1),V=2**h;
 for(let d=1;d<2**n;d++){
  const count=Array(V).fill(0);
  for(let a=0;a<M;a++){
   let out=0;
   for(let i=0;i<h;i++){
    let bit=0;for(let j=0;j<n;j++)bit^=((d>>j)&1)*((a>>(i-j+n-1))&1);
    out|=bit<<i;
   }
   count[out]++;trials++;
  }
  for(const c of count){if(c!==M/V)throw Error("nonuniform difference");checks++;}
 }
}
console.log(JSON.stringify({checks,trials}));
