function check(){
 const c={occupancy:0,waiting:0,oneBlock:0,subset:0};
 const ok=(x,k)=>{if(!x)throw Error(k);c[k]++};
 for(const p of [5,7,11,17,31,101])for(let r=1;r<=Math.floor(p/2);r++)for(let K=2*r;K<=p;K++){
  const d=K/p,h=Math.ceil(8*r/d);let wait=0;for(let i=0;i<r;i++)wait+=p/(K-i);
  ok(wait<=2*r/d+1e-9,"waiting");
  let a=Array(r+1).fill(0);a[0]=1;
  for(let j=0;j<h;j++){let b=Array(r+1).fill(0);b[r]=a[r];for(let i=0;i<r;i++){let s=(K-i)/p;b[i]+=a[i]*(1-s);b[i+1]+=a[i]*s}a=b}
  ok(a[r]>=.75-1e-9&&Math.abs(a.reduce((x,y)=>x+y,0)-1)<1e-8,"occupancy");
 }
 for(let M=2;M<=14;M++)for(let t=0;t<M;t++){
  let covers=Array(M).fill(0),num=0;
  for(let mask=0;mask<(1<<M);mask++){
   let n=0;for(let i=0;i<M;i++)n+=(mask>>i)&1;if(n!==t)continue;
   num++;for(let i=0;i<M;i++)if(t===M-1||(mask>>i&1))covers[i]++;
  }
  let expected=t===M-1?1:t/M;
  for(let i=0;i<M;i++)ok(Math.abs(covers[i]/num-expected)<1e-12,"subset");
  for(let j=1;j<=M;j++){
   let threshold=j/M, optimum=Math.min(M-1,j);
   ok((expected>=threshold-1e-12)===(t>=optimum),"oneBlock");
  }
 }
 return {counters:c,total:Object.values(c).reduce((a,b)=>a+b,0)}
}
console.log(JSON.stringify(check(),null,2));
