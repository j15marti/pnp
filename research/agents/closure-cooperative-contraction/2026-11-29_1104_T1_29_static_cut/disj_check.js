/* T1-29 independent antichain and energy controls. */
function run(){
  const assert=(b,m)=>{if(!b)throw Error(m)};
  const pop=x=>{let c=0;while(x){x&=x-1;c++}return c};
  let antichainCases=0,energyCases=0,paired=[];
  for(let n of [2,4,6,8,10]){
    const all=(1<<n)-1, xs=Array.from({length:1<<n},(_,x)=>x).filter(x=>pop(x)===n/2);
    for(let x of xs)for(let z of xs){assert(((x&(all^z))===0)===(x===z),"antichain cross");antichainCases++}
    for(let x=0;x<=all;x++)for(let y=0;y<=all;y++){let e=0;for(let i=0;i<n;i++){let a=(x>>i)&1,b=(y>>i)&1;let best=3;for(let u=0;u<2;u++)for(let v=0;v<2;v++)best=Math.min(best,Number(u!==a)+Number(v!==b)+u*v);e+=best;}assert(e===pop(x&y),"exact logical energy");energyCases++}
  }
  for(let n of [4,8,16,32,64,128,256,512]){
    const x=Array.from({length:n},(_,i)=>i%2), y=x.map(v=>1-v), ell=Math.ceil(Math.log2(2*n+1)), N=2*Math.floor(Math.log2(n))+1+4*n*(ell+1);
    for(let flip of [false,true]){
      const z=y.slice();if(flip)z[1]=1;
      const e=x.reduce((s,v,i)=>s+v*z[i],0);
      assert(e===Number(flip),"paired truth");
      if(!flip)assert(x.every((v,i)=>!(v&&z[i])),"witness");
      paired.push({n,N,SAT:e===0,minViolatedClauses:e});
    }
  }
  return {antichainCases,energyCases,paired};
}
console.log(JSON.stringify(run(),null,2));
