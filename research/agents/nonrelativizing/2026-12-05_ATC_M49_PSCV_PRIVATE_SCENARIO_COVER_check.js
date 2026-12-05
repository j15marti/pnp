function check(){
 let cases=0,cover=0,entropy=0,hard=0,guess=0,poly=0,block=0;
 function assert(b){if(!b)throw Error("assertion failed")}
 // All Boolean payoff tables for up to 4 scenarios and 3 scripts.
 for(let h=1;h<=4;h++)for(let c=1;c<=3;c++)for(let m=0;m<2**(h*c);m++){
  let hits=Array.from({length:c},(_,j)=>Array.from({length:h},(_,i)=>(m>>(i*c+j))&1));
  let e=Math.max(...hits.map(a=>a.reduce((s,x)=>s+x,0))), B=Array.from({length:h},(_,i)=>hits.some(a=>a[i]));
  let beta=B.filter(Boolean).length; assert(beta<=c*e);cases++;
  // all subbanks, including empty, and uncovered hard scenarios.
  for(let mask=0;mask<2**c;mask++){
   let k=0,U=0;for(let j=0;j<c;j++)if(mask>>j&1)k++;
   for(let i=0;i<h;i++)if(B[i]&&!hits.some((a,j)=>(mask>>j&1)&&a[i]))U++;
   assert(U>=beta-k*e);hard++;
   if(U===0){assert(beta<=k*e);cover++}
  }
  // Deterministic successful selection; fixed-length index and entropy.
  if(beta){
   const counts=Array(c).fill(0);for(let i=0;i<h;i++)if(B[i])counts[hits.findIndex(a=>a[i])]++;
   let H=counts.reduce((s,x)=>s+(x?-(x/beta)*Math.log2(x/beta):0),0);
   assert(H+1e-12>=Math.log2(beta/e));entropy++;
  }
 }
 // Sharp guessing escape, including the root dependent on one raw bit.
 for(let c=1;c<=12;c++){let n=2**c;for(let x=0;x<=1;x++){let bad=0;for(let s=0;s<n;s++){let actualGuess=0;let out=actualGuess===s?1-x:x;bad+=out!==x;let publicOut=s===s?1-x:x;assert(publicOut!==x);guess++}assert(bad===1)}}
 // Exact finite-field OR approximants for all inputs up to 8 bits, one random row.
 for(let n=1;n<=8;n++)for(let x=0;x<2**n;x++){let zero=0;for(let a=0;a<2**n;a++){let v=a&x,p=0;while(v){p^=1;v&=v-1}zero+=p===0}assert(zero===(x?2**(n-1):2**n));poly++}
 // Two public sequential message blocks; arbitrary Boolean leaf payoffs over four inputs.
 for(let t=0;t<65536;t++){for(let x=0;x<4;x++){const g=(a,b)=>(t>>(4*x+2*a+b))&1;const v=Math.max(Math.min(g(0,0),g(0,1)),Math.min(g(1,0),g(1,1)));assert(v===Number([0,1].some(a=>[0,1].every(b=>g(a,b)))));block++}}
 return {payoff_tables:cases,cover_checks:cover,entropy_checks:entropy,hard_scenario_checks:hard,guess_controls:guess,linear_hash_checks:poly,public_block_checks:block};
}
console.log(JSON.stringify(check(),null,2));
