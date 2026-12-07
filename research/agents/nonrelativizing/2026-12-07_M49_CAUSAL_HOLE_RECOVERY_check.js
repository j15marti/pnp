'use strict';
function check(){
 const assert=(b,msg)=>{if(!b)throw Error(msg)}, pop=x=>{let n=0;while(x){x&=x-1;n++}return n}, rank=rows=>{let B=[];for(let x of rows){while(x){let j=31-Math.clz32(x);if(B[j])x^=B[j];else{B[j]=x;break}}}return B.filter(Boolean).length}, V=(n,k)=>{let z=1,b=1;for(let i=1;i<=Math.min(n,k);i++){b=b*(n-i+1)/i;z+=b}return z};
 let counts={rangeTables:0,oracleTrees:0,causalPolicies:0,noisyFibers:0,occupancy:0};
 // a,b are each 2 bits. Five input bits including guard; six output bits.
 for(let R=0;R<65536;R++){
   let image=new Set(),winner=[];
   for(let a=0;a<4;a++){let all=true;for(let b=0;b<4;b++){let good=(R>>(4*a+b))&1;all&&=!!good;image.add(good?32:a);image.add(32)}if(all)winner.push(a)}
   let z=0;while(image.has(z))z++;
   assert(z===(winner.length?winner[0]:4)&&!image.has(4),"range encoding");counts.rangeTables++;
 }
 for(let tree=0;tree<8;tree++)for(let leaf=0;leaf<16;leaf++){
   let yes1=tree&1,yes2=(tree>>(yes1?2:1))&1,actual=2*(1-yes1)+(1-yes2);
   let admissible=[];for(let s=0;s<4;s++){let a=1-(s>>1),b=1-(s&1);if((!a||yes1)&&(!b||((tree>>(a?2:1))&1)))admissible.push(2*s+((leaf>>s)&1))}
   assert(Math.min(...admissible)===(2*actual+((leaf>>actual)&1)),"lex transcript");counts.oracleTrees++;
 }
 const row=(x,flag)=>x===0?0:flag?(7^(1<<(x-1))):(1<<(x-1));
 // All 8^5 deterministic depth-two causal policies on r=2, k=2.
 for(let policy=0;policy<32768;policy++){
   let moment=0;
   for(let a=0;a<4;a++)for(let b=0;b<4;b++){
     let u=row(a,(policy>>Math.max(0,a-1))&1),v=row(b,(policy>>(3+3*a+Math.max(0,b-1)))&1),R=rank([u,v]);
     moment+=2**(-R)/16;
     if(policy%137===0){
       for(let h=1;h<=2;h++){
         let q=1<<h, hist=[0,0,0],tot=1<<(3*h);
         for(let Y=0;Y<tot;Y++){
           let parity=w=>{let s=0;for(let i=0;i<3;i++)if((w>>i)&1)s^=(Y>>(h*i))&(q-1);return s};
           let err=Number(parity(u)!==0)+Number(parity(v)!==0);hist[err]++;
         }
         assert(hist[0]/tot===2**(-h*R),"exact fiber");
         assert((hist[0]+hist[1])/tot<=Math.min(1,(1+2*(q-1))*2**(-h*R))+1e-12,"noisy fiber");counts.noisyFibers+=2;
       }
     }
   }
   assert(moment<=((1+1/4)/2)*((1+2/4)/2)+1e-12,"rank moment");counts.causalPolicies++;
 }
 // k=1 rank process is exactly nonzero coupon occupancy.
 for(let N of [2,4,8])for(let T=1;T<=5;T++){
   let dist=Array(N).fill(0);dist[0]=1;for(let j=0;j<T;j++){let d=Array(N).fill(0);for(let R=0;R<N;R++){let q=(1+R)/N;d[R]+=q*dist[R];if(R+1<N)d[R+1]+=(1-q)*dist[R]}dist=d}
   let brute=Array(N).fill(0);for(let z=0;z<N**T;z++){let w=z,S=new Set();for(let j=0;j<T;j++){let x=w%N;w=Math.floor(w/N);if(x)S.add(x)}brute[S.size]++}
   for(let R=0;R<N;R++){assert(Math.abs(dist[R]-brute[R]/N**T)<1e-12,"occupancy");counts.occupancy++}
 }
 return counts;
}
console.log(JSON.stringify(check(), null, 2));
