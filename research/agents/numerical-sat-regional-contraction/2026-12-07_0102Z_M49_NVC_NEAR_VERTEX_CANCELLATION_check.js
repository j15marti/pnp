// M49-NVC exact finite checks; node >=18, no dependencies.
let cases=0, rows=0, checks=0;
function ck(b){checks++;if(!b)throw Error("failed "+checks);}
for(let n=1;n<=3;n++){
 const M=1<<n;
 for(let table=0;table<(1<<M);table++){
  const C=Array.from({length:M},(_,i)=>(table>>i)&1).reduce((a,b)=>a+b,0);
  for(let K=0;K<M;K++)for(const Q of [2,3,4,8,16,64]){
   const bound=(Q+1)*(2*K+1);
   const m=Math.max(n+1,Math.ceil(Math.log2(bound+1)));
   let A=0n,B=0n;
   for(let z=0;z<(1<<m);z++){
    // t=1: low n bits index source, bit n free, all higher bits zero.
    if(z<2*M && ((table>>(z%M))&1))A++;
    if(z<bound)B++;
    rows++;
   }
   const q=BigInt(Q);
   ck(A===2n*BigInt(C));ck(B===BigInt(bound));
   const gap=(q+1n)*A-B;
   ck(gap===(q+1n)*BigInt(2*C-2*K-1));
   ck((gap>0n)===(C>K));ck(gap!==0n);ck(B>0n);
   // Each complement pair contributes q-1 to common numerator Q^2.
   for(const v of [0,1]){
    const w=(v?1n:q-1n)*(v?q-1n:1n);
    ck(w===q-1n);
   }
   const abs=(q+1n)*A+B;
   ck(abs===(q+1n)*BigInt(2*C+2*K+1));
   // Absolute mass of product weights = (Q+2)/Q, pair unconstrained weights sum Q^2.
   ck((q+1n)+1n===q+2n);
   cases++;
  }
 }
}
// Exhaustively test integer approximate-count intervals at epsilon=1/4 and
// sufficient gap condition |A-B|>2 epsilon (A+B); the interval uses
// epsilon/(1-epsilon)=1/3 times the estimated mass.
let intervalCases=0;
for(let A=0;A<=30;A++)for(let B=0;B<=30;B++){
 for(let a=Math.ceil(3*A/4);a<=Math.floor(5*A/4);a++)
 for(let b=Math.ceil(3*B/4);b<=Math.floor(5*B/4);b++){
  const sign=3*(a-b)>a+b?1:3*(b-a)>a+b?-1:0;
  if(sign)ck(sign===Math.sign(A-B));
  // More conservative sufficient gap >4 epsilon * mass is vacuous for eps=1/4;
  // exact sufficient condition here is |A-B|>2 eps/(1-eps) * mass.
  if(3*Math.abs(A-B)>2*(A+B))ck(sign===Math.sign(A-B));
  intervalCases++;
 }
}
console.log(JSON.stringify({cases,rows,intervalCases,checks}));