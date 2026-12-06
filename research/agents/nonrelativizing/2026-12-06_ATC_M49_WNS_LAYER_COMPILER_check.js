const result = (function check(){
 let checks=0,cases=0;const assert=(v,m)=>{checks++;if(!v)throw Error(m)};
 const pop=x=>{let s=0;for(;x;x&=x-1)s++;return s};
 // Truth-table surrogate for monotone dual-rail lift: literal x_i is x_i,
 // literal not x_i is a threshold of the OTHER coordinates >= layer.
 // Evaluate DNF truth table via monotone gates, correct on designated layer.
 function lift(f,x,b,n){
   if(b<0||b>n)return false;
   for(let a=0;a<2**n;a++){
     if(!f[a])continue;
     let ok=true;
     for(let i=0;i<n;i++){
       let xi=(x>>i)&1,ai=(a>>i)&1;
       ok&&=ai?!!xi:pop(x)-xi>=b;
     }
     if(ok)return true;
   }
   return false;
 }
 function verify(f,n,j0){
   let r=Math.ceil(Math.log2(n+1))-1,M=2**r;
   let F=f.map((b,x)=>pop(x)===j0?pop(x)%2: b),G=F.map(x=>1-x);
   let ranks=F.map((b,x)=>{
     let w=pop(x);return j0>=0&&w>=j0?Math.floor((w+2-b)/2)-1:Math.floor((w+1-b)/2);
   });
   for(let x=0;x<2**n;x++){
     let w=pop(x),j=ranks[x];assert(j>=0&&j<M,"range");
     for(let i=0;i<n;i++)if(!((x>>i)&1)){
       let y=x|(1<<i);assert(ranks[y]>=j+Number(F[x]>F[y]),"rank order");
     }
     for(let t=1;t<M;t++){
       let b=j0<0||j0>=2*t?2*t-1:2*t;
       let v=w>=b+1||(w>=b&&lift(G,x,b,n));
       assert(v===(j>=t),"threshold");
     }
     let central=j0<0||j0>=2*j+1?2*j:2*j+1;
     let v=w>=central+1||(w>=central&&lift(F,x,central,n));
     assert(v===!!F[x],"output slice");
   }
   cases++;
 }
 for(let n=1;n<=3;n++){
   let exceptional=(n&(n+1))===0;
   for(let tt=0;tt<2**(2**n);tt++){
     let f=Array.from({length:2**n},(_,x)=>(tt>>x)&1);
     if(exceptional)for(let j=0;j<=n;j++)verify(f,n,j);else verify(f,n,-1);
   }
 }
 let seed=112358;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed>>>31};
 for(let n=4;n<=8;n++){
   let exceptional=(n&(n+1))===0;
   for(let t=0;t<16;t++){
     let f=Array.from({length:2**n},()=>rand());
     if(exceptional)for(let j=0;j<=n;j++)verify(f,n,j);else verify(f,n,-1);
   }
 }
 return {checks,cases};
})();
console.log(JSON.stringify(result));
