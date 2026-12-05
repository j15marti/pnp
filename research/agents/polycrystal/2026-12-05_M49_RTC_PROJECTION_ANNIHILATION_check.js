const result=(function projectionCheck(){
 let counts={monomialRestrictions:0,weightedMonomials:0,projectionZeroChecks:0};
 function parity(x){let p=0;while(x){p^=1;x&=x-1}return p}
 function pop(x){let p=0;while(x){p++;x&=x-1}return p}
 for(let k=1;k<=7;k++){
  const lim=1<<k;
  for(let m=0;m<lim;m++)for(let h=0;h<lim;h++){
   if(pop(m)+pop(h)>=k)continue;
   let acc=0;for(let y=0;y<lim;y++)acc^=Number((y&(m|h))===(m|h));
   if(acc)throw Error("weighted coefficient bound");
   counts.weightedMonomials++;
  }
  for(let mask=0;mask<lim;mask++)for(let m=0;m<lim;m++){
   const free=k-pop(mask);
   if(pop(m)>=free)continue;
   let acc=0;for(let y=0;y<lim;y++)if((y&mask)===mask)acc^=Number((y&m)===m);
   if(acc)throw Error("restricted sum");
   counts.monomialRestrictions++;
  }
 }
 // Explicit polynomial hash over GF4, acceptance * output.
 function mul(a,b){let z=0;while(b){if(b&1)z^=a;b>>=1;a<<=1;if(a&4)a^=7}return z}
 for(let k=4;k<=8;k++)for(let a=0;a<(1<<k);a++)for(let rho=0;rho<4;rho++){
  let acc=0;for(let y=0;y<(1<<k);y++){let e=a^y,z=0;for(let j=k-1;j>=0;j--)z=mul(z,rho)^((e>>j)&1);acc^=Number(z===0)*(y&1)}
  if(acc!==0)throw Error("low degree projection not zero");
  counts.projectionZeroChecks++;
 }
 return counts;
})();
console.log(JSON.stringify(result));
