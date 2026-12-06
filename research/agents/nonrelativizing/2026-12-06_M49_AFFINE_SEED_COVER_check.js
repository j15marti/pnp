function check(){
 let checks={distance:0,informationSet:0,projection:0,pairwise:0,greedy:0,residual:0};
 const ok=(x,k)=>{if(!x)throw Error(k);checks[k]++};
 const pop=x=>{let c=0;while(x){x&=x-1;c++}return c};
 const rank=(rows,n)=>{let r=0, a=rows.slice();for(let i=0;i<n;i++){let j=a.findIndex((v,k)=>k>=r&&((v>>i)&1));if(j<0)continue;[a[r],a[j]]=[a[j],a[r]];for(let k=r+1;k<a.length;k++)if((a[k]>>i)&1)a[k]^=a[r];r++}return r};
 for(let k=1;k<=4;k++){
 const N=1<<k;
 for(let coeff=1;coeff<(1<<N);coeff++){
  let d=0,table=0;
  for(let j=0;j<N;j++)if((coeff>>j)&1)d=Math.max(d,pop(j));
  for(let b=0;b<N;b++){let val=0;for(let j=0;j<N;j++)if((j&b)===j)val^=(coeff>>j)&1;table|=val<<b}
  ok(pop(table)>=1<<(k-d),"distance");
  ok(Array.from({length:N},(_,b)=>b).some(b=>pop(b)<=d&&((table>>b)&1)),"informationSet");
  for(let n=1;n<=k;n++){const image=new Set();for(let b=0;b<N;b++)if((table>>b)&1)image.add(b&((1<<n)-1));ok(image.size*2**d>=2**n,"projection")}
 }
 }
 for(let k=1;k<=3;k++)for(let s=1;s<=2;s++){
 const N=1<<k,J=1<<s;for(let u=0;u<J;u++)for(let v=u+1;v<J;v++){
 const counts=Array(N*N).fill(0);
 for(let a=0;a<(1<<(k*s));a++)for(let c=0;c<N;c++){
 const out=j=>{let b=c;for(let i=0;i<k;i++)b^=(pop(((a>>(i*s))&(J-1))&j)%2)<<i;return b};
 counts[out(u)*N+out(v)]++;
 }
 ok(counts.every(x=>x===2**(k*(s-1))),"pairwise");
 }}
 let state=1771;const rnd=()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return state};
 for(let it=0;it<4096;it++){
 const n=8, family=Array.from({length:1+rnd()%12},()=>rnd()&255);
 let hit=0,steps=0;
 while(true){const f=family.find(x=>x!==0&&(x&hit)===0);if(f===undefined)break;hit|=f&-f;steps++}
 ok(steps<=rank(family,n)&&family.every(f=>f===0||(hit&f)!==0),"greedy");
 const target=rnd()&255,cover=rnd()&255;let res=[],out=0;
 for(let i=0;i<n;i++)if(!((cover>>i)&1))res.push((target>>i)&1);
 for(let i=0;i<n;i++)out|=(((cover>>i)&1)?(target>>i)&1:res.shift())<<i;
 ok(out===target&&res.length===0,"residual");
 }
 return checks;
}
console.log(JSON.stringify(check()));
