/* ATC-M49-ABR finite checks; run node <file>. */
console.log((function check(){
 let count=0,flatCases=0,randomCases=0,partitionCases=0;
 const ok=(b)=>{if(!b)throw Error("assertion "+count);count++};
 const pc=x=>{let r=0;while(x){x&=x-1;r++}return r};
 const par=x=>pc(x)&1;
 const span=rows=>{let z=new Set([0]);for(let r of rows){for(let u of Array.from(z))z.add(u^r)}return [...z].sort((a,b)=>a-b)};
 const choose=(n,q)=>{let t=1;for(let i=1;i<=q;i++)t=t*(n-i+1)/i;return t};
 for(let n=1;n<=3;n++){
  const N=1<<n;const cube=[...Array(N).keys()];let flats=new Map();
  for(let b=0;b<(1<<N);b++){let V=span(cube.filter(i=>(b>>i)&1));flats.set(V.join(","),V)}
  for(let V of flats.values())for(let J=1;J<=3;J++){
   let good=Array(n+1).fill(0),total=N**J,d=Math.log2(V.length);
   for(let m=0;m<total;m++){
    let z=m,rows=[];for(let j=0;j<J;j++){rows.push(z%N);z=Math.floor(z/N)}
    const out=x=>rows.reduce((a,r,j)=>a+(par(x&r)<<j),0);
    for(let q=0;q<=n;q++){
     let rank=Infinity;
     for(let I of cube)if(pc(I)<=q){
      let images=new Set(V.filter(x=>(x&I)===0).map(out));rank=Math.min(rank,Math.log2(images.size));
     }
     const memo=new Map();
     function dp(F,k){let key=F.join(",")+":"+k;if(memo.has(key))return memo.get(key);let hist={};for(let x of F)hist[out(x)]=(hist[out(x)]||0)+1;let best=Math.max(0,...Object.values(hist));if(k)for(let i=0;i<n;i++){let l=F.filter(x=>!(x&(1<<i))),r=F.filter(x=>x&(1<<i));if(l.length&&r.length)best=Math.max(best,dp(l,k-1)+dp(r,k-1));}memo.set(key,best);return best}
     ok(dp(V,q)===V.length/2**rank);if(rank===0)good[q]++;flatCases++;
    }
   }
   for(let q=0;q<=n;q++){ok(good[q]/total<=Math.min(1,choose(n,q)*2**(-J*Math.max(0,d-q)))+1e-12);}
  }
  for(let s=1;s<=n;s++)for(let q=0;q<=n;q++)for(let a of cube){
   let hits=0,all=N**s,vol=cube.filter(e=>pc(e)<=q).length,lambda=2**(s-1)*vol/N;
   for(let m=0;m<all;m++){let z=m,rows=[];for(let j=0;j<s;j++){rows.push(z%N);z=Math.floor(z/N)}let offset=rows.pop();if(span(rows).some(u=>pc(a^offset^u)<=q))hits++}
   ok(hits/all+1e-12>=lambda/(1+lambda));randomCases++;
  }
 }
 // All two-operand affine AND gates on 3 bits, every affine output from original bits and that AND.
 const n=3,N=8,cube=[...Array(N).keys()];
 const affine=(f,x)=>par((f&7)&x)^((f>>3)&1);
 for(let u=0;u<16;u++)for(let v=0;v<16;v++)for(let e=0;e<32;e++){
  let cells=new Map();
  for(let x of cube){let t=affine(u,x),w=t&affine(v,x),p=affine(e&15,x)^(((e>>4)&1)*w),key=t+2*p;if(!cells.has(key))cells.set(key,[]);cells.get(key).push(x)}
  for(let F of cells.values()){let V=F.map(x=>x^F[0]);ok(V.length>=2);ok(span(V).length===V.length);partitionCases++;}
 }
 return {count,flatCases,randomCases,partitionCases};
})());
