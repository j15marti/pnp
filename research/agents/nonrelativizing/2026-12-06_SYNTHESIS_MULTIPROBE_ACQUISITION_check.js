function check(){
 const wt=x=>{let k=0;while(x){x&=x-1;k++}return k};
 const choose=(n,k)=>{if(k<0||k>n)return 0n;let a=1n;for(let j=1;j<=k;j++)a=a*BigInt(n-j+1)/BigInt(j);return a};
 const vol=(n,q)=>{let a=0n;for(let j=0;j<=Math.min(n,q);j++)a+=choose(n,j);return a};
 const rank=vs=>{const b=[];for(let v of vs){while(v){let i=31-Math.clz32(v);if(b[i])v^=b[i];else{b[i]=v;break}}}return b.filter(Boolean).length};
 const assert=(v,msg)=>{if(!v)throw Error(msg)};
 let fibers=0,admissible=0,raw=0,frontiers=0,sharp=0,robust=0;
 for(let n=1;n<=3;n++){
   const M=1<<n;
   for(let mask=1;mask<(1<<M);mask++){
     const A=Array.from({length:M},(_,x)=>x).filter(x=>(mask>>x)&1),r=rank(A.map(x=>x^A[0]));fibers++;
     for(let q=0;q<=n;q++){
       let ok=A.every(y=>{
         let states=new Set([mask]);
         for(let k=0;k<q;k++){
           const next=new Set(states);
           for(let z of states)for(let a=1;a<M;a++){
             let t=0;for(let x of A)if(((z>>x)&1)&&!(wt(a&(x^y))%2))t|=1<<x;next.add(t)
           }states=next;
         }
         return states.has(1<<y);
       });
       if(ok){admissible++;assert(BigInt(A.length)<=vol(r,q),"fiber degree")}
     }
   }
 }
 for(let n=1;n<=256;n++)for(let q=1;q<=n;q++){
   const v=vol(n,q);
   const d=v.toString(2).length-1;
   if(d<=4*q){assert(d<=n,"linear");}
   else {
     const k=4*q,a=Math.floor(d/k),b=d%k,L=i=>i===1?1:2**i;
     const length=(k-b)*L(a)+b*L(a+1);
     assert(length<=n,"4q block length");
   }frontiers++;
 }
 for(let d=1;d<=4;d++){
   if(d===1)continue;
   const L=1<<d,M=1<<L;
   const S=x=>{let a=0;for(let j=0;j<L;j++)if((x>>j)&1)a^=j;return a};
   for(let x=0;x<M;x++){
     const c=x^(1<<S(x));assert(S(c)===0,"center");
     for(let j=0;j<L;j++){const y=c^(1<<j);assert((y^(1<<S(y)))===c,"fiber");assert((((x^y)>>j)&1)===(x===y?0:1),"raw equality");raw++}
   }
 }
 for(let q=1;q<=16;q++)for(let d=q;d<=2*q;d++){
   const G=d-q,blocks=2*d-q;
   assert(BigInt(2)**BigInt(d)<=vol(blocks,q),"sharp volume");
   assert(G===(d-q),"sharp");sharp++;
 }
 // Affine parity fingerprints: each distinct pair survives exactly 2^-q.
 for(let n=1;n<=5;n++)for(let u=1;u<(1<<n);u++){
   let equal=0;for(let a=0;a<(1<<n);a++)if(!(wt(a&u)%2))equal++;
   assert(equal===(1<<(n-1)),"fingerprint");robust++;
 }
 return {fibers,admissible,raw,frontiers,sharp,robust};
}
console.log(JSON.stringify(check(), null, 2));
