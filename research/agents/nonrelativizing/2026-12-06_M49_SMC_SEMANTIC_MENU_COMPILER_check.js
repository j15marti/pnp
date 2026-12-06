function check(){
 let counts={orthogonality:0,regularity:0,subset:0,subcube:0,menu:0};const assert=(x,k)=>{if(!x)throw Error(k);counts[k]++};
 const pop=x=>{let n=0;for(;x;x&=x-1)n++;return n};
 for(const h of [2,4,6,8]){
  const n=1<<h,half=h/2,mask=(1<<half)-1;
  const H=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>{let z=i^j;return pop((z&mask)&(z>>half))%2?-1:1}));
  for(let i=0;i<n;i++){assert(H[i].reduce((a,b)=>a+b,0)==Math.sqrt(n),"regularity");for(let j=0;j<n;j++){let t=0;for(let k=0;k<n;k++)t+=H[i][k]*H[j][k];assert(t==(i==j?n:0),"orthogonality")}}
 }
 for(const n of [4,8,12]){
  const k=n/4,all=(1<<n)-1,cols=Array.from({length:1<<n},(_,i)=>i).filter(i=>pop(i)==k);
  for(let u=1;u<=all;u++){
   let worst=0;for(const c of cols)worst=Math.max(worst,pop(c&u));
   assert(worst===Math.min(k,pop(u)),"subset");
  }
  for(let i=0;i<n;i++)assert(cols.filter(c=>c>>i&1).length*n===cols.length*k,"subset");
 }
 for(let d=1;d<=8;d++){
  let n=1<<d,all=n-1;
  for(let fixed=0;fixed<n;fixed++)for(let val=fixed;;val=(val-1)&fixed){
    let sum=0,num=0,free=all^fixed;
    for(let x=free;;x=(x-1)&free){sum+=pop(x|val)%2?-1:1;num++;if(x==0)break}
    assert(num===1<<pop(free),"subcube");
    assert(free===0?Math.abs(sum)===1:sum===0,"subcube");
    if(val===0)break;
  }
 }
 // Exact simultaneous group-parity verification with honest and every opposing message.
 for(let d=1;d<=8;d++)for(let s=1;s<=d;s++){
  let g=Math.ceil(d/s),k=1<<(g-1);
  for(let y=0;y<(1<<d);y++){
   const b=pop(y)%2;let truth=0;for(let j=0;j<g;j++)truth|=(pop((y>>(j*s))&((1<<s)-1))%2)<<j;
   for(let m=0;m<k;m++){
    const falsevec=m|(((1-b)^(pop(m)%2))<<(g-1));
    const diff=truth^falsevec;assert(diff!==0,"menu");
    const j=31-Math.clz32(diff&-diff);const bit=pop((y>>(j*s))&((1<<s)-1))%2;
    assert(bit===(truth>>j&1)&&bit!==(falsevec>>j&1),"menu");
   }
  }
 }
 return counts;
}
console.log(JSON.stringify(check()));
