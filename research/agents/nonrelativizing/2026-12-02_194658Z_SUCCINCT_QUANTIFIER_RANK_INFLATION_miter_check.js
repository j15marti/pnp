/* QRI-1 joint projection miter checker. */
function checkMiter(){
 const assert=(x)=>{if(!x)throw Error("assertion failed")};
 function rank(vs){const b=new Map();for(let x of vs){while(x){const k=x.toString(2).length-1;if(b.has(k))x^=b.get(k);else{b.set(k,x);break}}}return b.size}
 let cases=0,primary=0,adds=0,checks=0;
 function check(A){
   const n=A.length,m=A[0].length,cols=Array.from({length:m},(_,j)=>A.reduce((s,r,i)=>s|(BigInt(r[j])<<BigInt(i)),0n));
   const d=rank(cols.map(v=>v^cols[0])), B=[0];let calls=0;
   while(true){
      calls++;let candidate=-1;
      for(let j=0;j<m&&candidate===-1;j++)for(let i=0;i<n;i++){
         if(B.every(b=>A[i][b]!==A[i][j])){candidate=j;break}
      }
      if(candidate===-1)break;
      const old=rank(B.map(j=>cols[j]^cols[0]));
      B.push(candidate);assert(rank(B.map(j=>cols[j]^cols[0]))===old+1);adds++;
   }
   assert(B.length<=d+1);assert(calls===B.length);
   for(let i=0;i<n;i++){
     assert(A[i].some(Boolean)===B.some(j=>A[i][j]===1));
     assert(A[i].every(Boolean)===B.every(j=>A[i][j]===1));checks+=2;
   }
   primary+=calls;cases++;
 }
 for(let mask=0;mask<4096;mask++)check(Array.from({length:3},(_,i)=>Array.from({length:4},(_,j)=>(mask>>(i*4+j))&1)));
 let seed=171987321;
 const rnd=n=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n};
 for(let i=0;i<4000;i++)check(Array.from({length:1+rnd(12)},()=>Array.from({length:9},()=>rnd(2))));
 return {cases,primary,adds,checks,discrepancies:0};
}
console.log(JSON.stringify(checkMiter(),null,2));
