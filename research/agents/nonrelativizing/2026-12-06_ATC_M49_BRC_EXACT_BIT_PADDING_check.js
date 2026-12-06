function test(){
 let c=0;
 for(let n=1;n<=3;n++){
  const N=1<<n;
  for(let f=0;f<(1<<N);f++)for(let k=0;k<N;k++){
   const P=N-k;
   const out=(t,x)=>t===0?(x<P?x:0):((f>>x)&1?N+x:0);
   const img=new Set();for(let t=0;t<2;t++)for(let x=0;x<N;x++)img.add(out(t,x));
   let count=0;for(let x=0;x<N;x++)count+=(f>>x)&1;
   if(img.size!==P+count||(img.size<=N)!==(count<=k))throw Error("padding");
   c++;
  }
 }
 return c;
}
console.log(test());
