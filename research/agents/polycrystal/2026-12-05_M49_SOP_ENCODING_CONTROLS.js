function controls(){
 let n=0;const ok=x=>{if(!x)throw Error("assertion "+n);n++};
 // Prefix-retention strategy: read remaining block in order, infer last position without a read.
 for(let D=1;D<=14;D++)for(let s=0;s<=D;s++){
  const m=2**(D-s);let e=0,l=0;
  for(let j=0;j<m;j++){let q=Math.min(j+1,m-1);e+=q/m;l+=Math.log2(1+q)/m}
  ok(Math.abs(e-((m+1)/2-1/m))<1e-8);
  ok(s+l>=D-1/Math.LN2-1e-8);
  ok(e+1e-8>=2**(D-s-1/Math.LN2)-1);
 }
 // All injective 4-target encodings into 3 bits; all default strings.
 for(let a=0;a<8;a++)for(let b=0;b<8;b++)if(b!==a)for(let c=0;c<8;c++)if(c!==a&&c!==b)for(let d=0;d<8;d++)if(![a,b,c].includes(d))for(let base=0;base<8;base++){
   let sum=0,max=0;for(let i=0;i<3;i++){let v=[a,b,c,d].filter(x=>((x^base)>>i)&1).length;sum+=v;max=Math.max(max,v)}
   ok(sum>=3);ok(3*max>=3);
 }
 return n
}
console.log('passed',controls());
