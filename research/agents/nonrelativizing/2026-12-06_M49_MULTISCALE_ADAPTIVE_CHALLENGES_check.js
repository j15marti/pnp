// M49-MAC finite controls; run with node. Not an asymptotic proof.
function check(){
  const result={rankImages:0,rankOneLists:0,parameterChecks:0,cutProductChecks:0,binomialTailChecks:0,indexedCacheChecks:0};
  function assert(x,m){if(!x)throw Error(m)}
  function parity(x){let p=0;while(x){x&=x-1;p^=1}return p}
  function rank(rows){let b=[];for(let x of rows){while(x){let i=31-Math.clz32(x);if(b[i])x^=b[i];else{b[i]=x;break}}}return b.filter(Boolean).length}
  for(let a=0;a<16;a++)for(let b=0;b<16;b++)for(let c=0;c<16;c++){
    let rows=[a,b,c],img=new Set();
    for(let m=0;m<16;m++)img.add(rows.reduce((acc,q,i)=>acc|(parity(q&m)<<i),0));
    assert(img.size===2**rank(rows),"rank-image");result.rankImages++;
  }
  const q=[];
  for(let u=0;u<4;u++)for(let v=0;v<4;v++){let z=0;for(let i=0;i<2;i++)for(let j=0;j<2;j++)if((u>>i&1)&&(v>>j&1))z|=1<<(2*i+j);q.push(z)}
  for(let a of q)for(let b of q)for(let c of q){let rows=[a,b,c],im=new Set();for(let m=0;m<16;m++)im.add(rows.map(x=>parity(x&m)).join(""));assert(im.size===2**rank(rows),"rank-one list");result.rankOneLists++}
  for(let m=11;m<=20;m++){let n=2**m,R=n*n/32,L=Math.floor(n/4);for(let r=1;r<=R;r*=2){let k=Math.max(64,Math.ceil(16*(r+1)/n)),g=Math.floor(n/k),t=Math.floor(n*n/(512*k));assert(k<=n&&g>=n/(2*k),"groups");assert(k<=82*(r+n)/n,"k bound");assert(t+1>=n*n/(512*k),"floor");assert(r<=k*n/16,"cache");assert(L+1-k*n/64<=1-3*n/4,"union");result.parameterChecks+=5;for(let s of [0,Math.floor(r/2)+1,r]){if(s<=r&&r<=2*Math.max(1,s)){assert(k<=164*(s+n)/n,"state rounding");result.parameterChecks++}}}}
  let seed=1234567;function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
  for(let trial=0;trial<10000;trial++){let d=1+Math.floor(rand()*30),n=2048,total=0,V=0,c=0;for(let j=0;j<d;j++){let s=Math.floor(rand()*n*n/32);total+=s;if(rand()<.4){c++;let r=2**Math.ceil(Math.log2(Math.max(1,s))),k=Math.max(64,Math.ceil(16*(r+1)/n));V+=Math.floor(n*n/(512*k))+1}}assert((total+n*d)*V+1e-4>=n**3*c*c/(512*164),"cut product");result.cutProductChecks++}
  for(let p of [1/4,1/8,1/16,1/256]){let dist=[1];for(let d=1;d<=1000;d++){let z=Array(d+1).fill(0);for(let i=0;i<dist.length;i++){z[i]+=dist[i]*(1-p);z[i+1]+=dist[i]*p}dist=z;let tail=dist.slice(0,Math.floor(p*d/2)+1).reduce((a,b)=>a+b,0);assert(tail<=Math.exp(-p*d/8)+1e-12,"binomial tail");result.binomialTailChecks++}}
  for(let K=1;K<=256;K++)for(let r=0;r<=K;r++){let err=(K-r)/(2*K);assert(err>=0&&err<=.5,"indexed cache");if(r===K)assert(err===0,"full cache");result.indexedCacheChecks++}
  return result;
}
console.log(JSON.stringify(check()));
