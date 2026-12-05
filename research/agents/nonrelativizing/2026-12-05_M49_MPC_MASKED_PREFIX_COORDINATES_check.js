function check(){
 const assert=(b)=>{if(!b)throw Error("assertion failed")};
 const parity=n=>{let p=0;while(n){p^=1;n&=n-1}return p};
 let grids=0,rectangles=0,raw=0,rankChecks=0;
 for(const [a,b] of [[2,2],[2,3],[3,2]]){
  const m=a*b,mask=(1<<m)-1;
  for(let x=0;x<8;x++){
   const f=i=>((x>>(i%3))&1)&((x>>((i+1)%3))&1);
   for(let z=0;z<=mask;z++){
    let y=0;for(let i=0;i<m;i++)y|=(((z>>i)&1)^f(i))<<i;
    const P=(i,j)=>{let v=0;for(let r=0;r<i;r++)for(let c=0;c<j;c++)v^=(y>>(r*b+c))&1;return v};
    const box=(l,u,r,v)=>P(r,v)^P(l,v)^P(r,u)^P(l,u);
    for(let i=0;i<a;i++)for(let j=0;j<b;j++){assert((box(i,j,i+1,j+1)^f(i*b+j))===((z>>(i*b+j))&1));raw++}
    for(let l=0;l<a;l++)for(let r=l+1;r<=a;r++)for(let u=0;u<b;u++)for(let v=u+1;v<=b;v++){let t=0;for(let i=l;i<r;i++)for(let j=u;j<v;j++)t^=(y>>(i*b+j))&1;assert(t===box(l,u,r,v));rectangles++}
    grids++;
   }
  }
 }
 // Exact adaptive depth on affine fibers, compared to minimum static support.
 const n=4,N=1<<n;
 for(let A=0;A<N;A++)for(let v=0;v<N;v++)for(let w=0;w<N;w++){
  const target=z=>parity(z&v)+2*parity(z&w);
  let best=n;
  for(let S=0;S<N;S++){
   const seen=new Map();let ok=true;
   for(let z=0;z<N;z++){const k=(z&S)+N*parity(z&A),t=target(z);if(seen.has(k)&&seen.get(k)!==t){ok=false;break}seen.set(k,t)}
   if(ok){let c=0;for(let i=0;i<n;i++)c+=(S>>i)&1;best=Math.min(best,c)}
  }
  const memo=new Map();
  const depth=Z=>{const key=Z.join(",");if(memo.has(key))return memo.get(key);if(Z.every(z=>target(z)===target(Z[0])))return 0;let d=n;for(let i=0;i<n;i++){const lo=Z.filter(z=>!(z&(1<<i))),hi=Z.filter(z=>z&(1<<i));if(lo.length&&hi.length)d=Math.min(d,1+Math.max(depth(lo),depth(hi)))}memo.set(key,d);return d};
  const a0=Array.from({length:N},(_,i)=>i).filter(z=>!parity(z&A));const a1=Array.from({length:N},(_,i)=>i).filter(z=>parity(z&A));
  assert(best===Math.max(depth(a0),a1.length?depth(a1):0));rankChecks++;
 }
 return {grids,rectangles,raw,rankChecks,failures:0};
}
console.log(check());
