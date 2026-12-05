function check(){
 let counts={fibers:0,decisionBounds:0,certificateBounds:0,shortMaskBounds:0,gameLabels:0,gameRoots:0,descentChecks:0};
 let seed=1234567;const rnd=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/2**32};
 const pop=x=>{let c=0;while(x){x&=x-1;c++}return c};
 const sign=(x,v)=>pop(x&v)%2;
 const binom=(n,k)=>{let z=1;for(let j=1;j<=k;j++)z=z*(n-j+1)/j;return Math.round(z)};
 const assert=(x,m)=>{if(!x)throw Error(m)};
 function checkFiber(F,m,w){
  const n=m*w,M=1<<n,base=1<<w;counts.fibers++;
  const masks=Array.from({length:1<<m},(_,j)=>j);
  for(let q=0;q<=m;q++){
   const D=Array.from({length:q+1},(_,j)=>binom(m,j)*(base-1)**j).reduce((a,b)=>a+b,0);
   const Dc=Array.from({length:q+1},(_,j)=>binom(m,j)*base**j).reduce((a,b)=>a+b,0);
   let total=0,cert=0,short=0;const Q=Array.from({length:M},(_,j)=>j).filter(j=>j%3===0);
   for(let v=0;v<M;v++){
    const memo=new Map();
    function best(G,r,used){
     if(!G.length)return 0;
     const x=sign(G[0],v);if(G.every(z=>sign(z,v)===x))return G.length;
     if(!r)return 0;
     const k=used+":"+r+":"+G.join(",");if(memo.has(k))return memo.get(k);
     let b=0;
     for(let i=0;i<m;i++)if(!(used>>i&1)){
      const parts=Array.from({length:base},()=>[]);for(const z of G)parts[z>>(i*w)&(base-1)].push(z);
      b=Math.max(b,parts.reduce((a,g)=>a+best(g,r-1,used|1<<i),0));
     }
     memo.set(k,b);return b;
    }
    const t=best(F,q,0);total+=t;if(v%3===0)short+=t;
    const good=new Set();
    for(const J of masks)if(pop(J)<=q){
     let bitmask=0;for(let i=0;i<m;i++)if(J>>i&1)bitmask|=(base-1)<<(i*w);
     const groups=new Map();for(const z of F){const k=z&bitmask;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(z)}
     for(const G of groups.values())if(G.every(z=>sign(z,v)===sign(G[0],v)))for(const z of G)good.add(z)
    }
    cert+=good.size;
   }
   assert(total<=M*D,"decision bound");counts.decisionBounds++;
   assert(short<=M*D,"short mask");counts.shortMaskBounds++;
   assert(cert<=M*Dc,"certificate bound");counts.certificateBounds++;
  }
 }
 for(let n=1;n<=3;n++)for(let f=1;f<1<<(1<<n);f++){const F=Array.from({length:1<<n},(_,i)=>i).filter(i=>f>>i&1);checkFiber(F,n,1)}
 for(let k=0;k<80;k++){const F=Array.from({length:16},(_,i)=>i).filter(()=>rnd()<.6);if(F.length)checkFiber(F,4,1)}
 for(let k=0;k<30;k++){const F=Array.from({length:64},(_,i)=>i).filter(()=>rnd()<.23);if(F.length)checkFiber(F,3,2)}
 for(const n of [1,2,4])for(let u=0;u<1<<n;u++)for(let v=0;v<1<<n;v++){
  const truth=Array(2*n).fill(0);for(let i=0;i<n;i++)truth[n+i]=(u>>i&1)&(v>>i&1);
  for(let j=n-1;j>=1;j--)truth[j]=truth[2*j]^truth[2*j+1];
  let yes=0;
  for(let label=0;label<1<<(2*n-1);label++){
   const a=Array.from({length:2*n},(_,i)=>i?label>>(i-1)&1:0);
   const local=j=>j>=n?a[j]===truth[j]:a[j]===(a[2*j]^a[2*j+1]);
   const valid=Array.from({length:2*n-1},(_,i)=>i+1).every(local);
   if(a[1]===1&&valid)yes++;
   if(valid)assert(a.slice(1).every((x,i)=>x===truth[i+1]),"uniqueness");counts.gameLabels++;
   if(a[1]!==truth[1]){
    let j=1,steps=0;
    while(j<n&&local(j)){j=a[2*j]!==truth[2*j]?2*j:2*j+1;steps++;assert(a[j]!==truth[j],"descent invariant")}
    assert(!local(j)&&steps<=Math.log2(n),"descent");counts.descentChecks++;
   }
  }
  assert(yes===sign(u,v),"root parity");counts.gameRoots++;
 }
 return counts;
}
console.log(JSON.stringify(check(),null,2));
