// M49-SOI-GHB finite controls, not asymptotic proof.
const assert = (x) => {if(!x) throw Error("assertion failed");};
function h(seed,m,r,x) {
 let out=0;
 for(let i=0;i<r;i++){
  let b=0;
  for(let j=0;j<m;j++) b^=((seed>>(m-1+i-j))&1)*((x>>j)&1);
  out|=b<<i;
 }
 return out;
}
let counts={difference:0,pairwise:0,cover:0,isolate:0,commonPair:0};
for(let m=1;m<=4;m++)for(let r=1;r<=m;r++){
 let N=1<<m,Q=1<<r,H=1<<(m+r-1);
 for(let x=1;x<N;x++){
  let a=Array(Q).fill(0);
  for(let k=0;k<H;k++)a[h(k,m,r,x)]++;
  for(let z of a){assert(z===H/Q);counts.difference++;}
 }
 if(m<=3){
  for(let x=0;x<N;x++)for(let y=x+1;y<N;y++){
   let a=Array(Q*Q).fill(0);
   for(let k=0;k<H;k++)for(let b=0;b<Q;b++)a[(h(k,m,r,x)^b)*Q+(h(k,m,r,y)^b)]++;
   for(let z of a){assert(z===H/Q);counts.pairwise++;}
  }
  for(let mask=1;mask<(1<<N);mask++){
   let S=Array.from({length:N},(_,i)=>i).filter(i=>(mask>>i)&1);
   if(S.length>=Q){
    for(let b=0;b<Q;b++){
     let n=0;
     for(let k=0;k<H;k++)for(let off=0;off<Q;off++)if(S.some(x=>(h(k,m,r,x)^off)===b))n++;
     assert(2*n>=H*Q);counts.cover++;
    }
   }
   if(S.length<=Q/2){
    for(let x of S){
     let n=0;
     for(let k=0;k<H;k++)if(S.every(y=>y===x||h(k,m,r,y)!==h(k,m,r,x)))n++;
     assert(2*n>=H);counts.isolate++;
    }
   }
  }
 }
}
for(let m=1;m<=7;m++)for(let r=1;r<=m;r++){
 let seeds=[];
 for(let offset=0;offset<m;offset+=r)seeds.push(1<<(m-1-offset));
 assert(seeds.length===Math.ceil(m/r));
 for(let x=0;x<(1<<m);x++)for(let y=x+1;y<(1<<m);y++){
  assert(seeds.some(k=>h(k,m,r,x)!==h(k,m,r,y)));counts.commonPair++;
 }
}
console.log(counts);
