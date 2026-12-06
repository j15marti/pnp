// M49-MPVG finite controls; no hypothetical SAT implementation.
const assert=(v,m)=>{if(!v)throw Error(m);};
const choose=(n,k)=>{let a=1;for(let i=1;i<=k;i++)a=a*(n-i+1)/i;return a;};
const pc=x=>{let a=0;while(x){x&=x-1;a++;}return a;};
const ip=(x,y)=>pc(x&y)%2;
let checks={fiber:0,positive_cylinders:0,spectral:0,rank_code:0,sampling:0};
for(let n=1;n<=3;n++){
 const N=1<<n;
 for(let sm=1;sm<(1<<N);sm++){
  const S=Array.from({length:N},(_,x)=>x).filter(x=>sm>>x&1);
  for(let q=0;q<=n;q++){
   const masks=Array.from({length:N},(_,b)=>b).filter(b=>pc(b)===q);
   const covered=new Set();
   for(const b of masks){
    const classes=new Map();
    for(const x of S){const k=x&b;if(!classes.has(k))classes.set(k,[]);classes.get(k).push(x);}
    for(const C of classes.values()){
     let count=0;
     for(let y=0;y<N;y++)if(C.every(x=>ip(x,y)===1)){
      count++;for(const x of C)covered.add(x*N+y);
     }
     assert(C.length*count<=N/2,"positive cylinder");checks.positive_cylinders++;
    }
   }
   assert(covered.size<=choose(n,q)*2**q*N/2,"one-sided coverage");
   if(covered.size===(S.length-(S.includes(0)?1:0))*N/2)
    assert(S.length-(S.includes(0)?1:0)<=choose(n,q)*2**q,"full coverage");
   checks.fiber++;
  }
 }
}
let seed=20261206; const rnd=k=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%k;};
for(let n=2;n<=5;n++){
 const N=1<<n;
 for(let rep=0;rep<100;rep++){
  const K=rnd(3),a=rnd(3),q=rnd(3),G=1<<K,A=1<<a,R=3;
  const cache=Array.from({length:N},()=>rnd(G)),mask=Array.from({length:N},()=>rnd(2));
  let C=0,P=0;
  const tree=d=>d===0?[rnd(2)]:[rnd(n),tree(d-1),tree(d-1)];
  const run=(t,x)=>t.length===1?t[0]:run(t[1+(x>>t[0]&1)],x);
  for(let r=0;r<R;r++)for(let w=0;w<A;w++)for(let y=0;y<N;y++){
   const trees=Array.from({length:G},()=>tree(q));
   for(let x=0;x<N;x++)if(mask[x]){
    const v=run(trees[cache[x]],x);P+=v;C+=v*(2*ip(x,y)-1);
   }
  }
  let V=0;for(let i=0;i<=Math.min(q,n);i++)V+=choose(n,i);
  assert(C*C<=A*G*V*N*P*R,"aggregate spectral inequality");checks.spectral++;
 }
}
// GF(4) with t^2+t+1=0: two Vandermonde parity-check rows.
const mul=(x,y)=>{let z=0;while(y){if(y&1)z^=x;y>>=1;x<<=1;if(x&4)x^=7;}return z;};
let minbits=8,minwords=4,kernel=0;
for(let x=1;x<256;x++){
 let a=0,b=0,w=0;
 for(let j=0;j<4;j++){const v=x>>(2*j)&3;a^=v;b^=mul(v,j);if(v)w++;}
 if(a===0&&b===0){kernel++;minbits=Math.min(minbits,pc(x));minwords=Math.min(minwords,w);assert(w>=3&&pc(x)>=3,"distance");checks.rank_code++;}
}
assert(kernel===15&&minwords===3,"kernel rank");
for(let d=minbits;d<=8;d++){assert((1-d/8)**Math.ceil(8*Math.log(3)/3)<=1/3,"sampling");checks.sampling++;}
console.log(JSON.stringify({checks,kernel,minbits,minwords,total:Object.values(checks).reduce((a,b)=>a+b,0)}));