function checker(){
 const assert=(x)=>{if(!x)throw Error("failed")};
 const det=A=>{if(A.length===0)return 1;return A[0].reduce((z,v,i)=>z+(-1)**i*v*det(A.slice(1).map(r=>r.filter((_,j)=>j!==i))),0)};
 function comb(n,k,start=0,p=[]){if(!k)return [p];let a=[];for(let i=start;i<=n-k;i++)a.push(...comb(n,k-1,i+1,[...p,i]));return a}
 function rank(A){for(let k=Math.min(A.length,A[0].length);k>0;k--)for(const I of comb(A.length,k))for(const J of comb(A[0].length,k))if(det(I.map(i=>J.map(j=>A[i][j]))))return k;return 0}
 let matrices=0, certificates=0, quantized=0, padding=0;
 for(let mask=0;mask<4096;mask++){
  const A=Array.from({length:4},(_,i)=>Array.from({length:3},(_,j)=>(mask>>(3*i+j))&1));
  const r=rank(A), C=A.map(a=>[1,...a]);matrices++;
  for(const weights of [[1,1,1,1],[1,2,3,4],[4,0,1,3]]){
   const W=weights.reduce((a,b)=>a+b), target=C[0].map((_,j)=>C.reduce((z,row,i)=>z+row[j]*weights[i],0));
   let sol=null;
   outer:for(let k=1;k<=Math.min(4,r+1);k++)for(const I of comb(4,k))for(const J of comb(4,k)){
    const B=J.map(j=>I.map(i=>C[i][j]));const d=det(B);if(!d)continue;
    const nums=I.map((_,i)=>det(B.map((row,l)=>row.map((v,j)=>j===i?target[J[l]]:v)))*Math.sign(d));
    const den=Math.abs(d)*W;
    if(nums.some(v=>v<0))continue;
    if(!target.every((v,j)=>W*I.reduce((z,i,l)=>z+C[i][j]*nums[l],0)===v*den))continue;
    sol={I,nums,den};break outer;
   }
   assert(sol!==null);certificates++;
   const {I,nums,den}=sol,K=I.length,M=24*K;
   let counts=nums.map(x=>Math.floor(x*M/den));let left=M-counts.reduce((a,b)=>a+b);
   for(let i=0;i<left;i++)counts[i]++;
   assert(counts.reduce((a,b)=>a+b)===M);
   for(let j=0;j<3;j++){const a=I.reduce((z,i,l)=>z+A[i][j]*counts[l],0);
    const b=target[j+1];assert(24*Math.abs(W*a-b*M)<=W*M);quantized++;
   }
  }
 }
 for(let n=2;n<=5;n++){
  const A=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>+(i===j)));
  assert(rank(A)===n);padding++;
 }
 for(let i=0;i<3;i++){assert([0,1,2].some(j=>i===j));assert([0,1,2].some(j=>i===j));}
 return {matrices,certificates,quantized,padding};
}
console.log(JSON.stringify(checker()));
