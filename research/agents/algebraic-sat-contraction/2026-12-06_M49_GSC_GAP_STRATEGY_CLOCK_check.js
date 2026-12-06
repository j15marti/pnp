/* ASC-M49-GSC finite controls: not a proof of asymptotic hierarchy theorem. */
console.log(JSON.stringify((function check(){
 let coverCases=0, denseCases=0, sparseCases=0, gapControls=0, amplificationCases=0, anfCases=0, seedControls=0;
 function pop(x){let n=0;while(x){x&=x-1;n++;}return n;}
 function shift(mask,a,N){let z=0;for(let x=0;x<N;x++)if(mask&(1<<x))z|=1<<(x^a);return z;}
 for(let m=1;m<=3;m++){
  let N=1<<m, full=(1<<N)-1, M=m+1;
  for(let A=0;A<=full;A++){
   let S=Array.from({length:N},(_,a)=>shift(A,a,N));
   let found=false;
   function rec(depth,mask){if(depth===M){coverCases++; if(mask===full)found=true;return;}for(let a=0;a<N;a++)rec(depth+1,mask|S[a]);}
   rec(0,0);
   if(4*M*pop(A)<=N){if(found)throw Error("sparse cover");sparseCases++;}
   if(4*pop(A)>=3*N){if(!found)throw Error("dense noncover");denseCases++;}
   // Möbius transform and inverse over GF(2)
   let a=Array.from({length:N},(_,x)=>(A>>x)&1);
   for(let i=0;i<m;i++)for(let x=0;x<N;x++)if(x&(1<<i))a[x]^=a[x^(1<<i)];
   for(let x=0;x<N;x++){let v=0;for(let u=0;u<N;u++)if((u&x)===u)v^=a[u];if(v!==((A>>x)&1))throw Error("ANF");anfCases++;}
  }
 }
 for(let R=1;R<=256;R++){
  let l=1,den,tail;
  while(true){den=3n**BigInt(l);tail=0n;let c=1n;for(let j=0;j<=l;j++){if(j>l/2)tail+=c*2n**BigInt(l-j);if(j<l)c=c*BigInt(l-j)/BigInt(j+1);}
   if(4n*BigInt(l*R+1)*tail<=den)break;l+=2;if(l>1001)throw Error("amplification cap");
  }
  // exact complement symmetry at p=2/3
  let failure=0n,c=1n;for(let j=0;j<=l;j++){if(j<l/2)failure+=c*2n**BigInt(j);if(j<l)c=c*BigInt(l-j)/BigInt(j+1);}
  if(failure!==tail)throw Error("symmetry");amplificationCases++;
 }
 // acceptance 1/2 can cover by shifts: no middle-gap promise
 if((shift(1,0,2)|shift(1,1,2))!==3)throw Error("midgap");gapControls++;
 // If verifier sends no information, hidden 2-bit target, any fixed answer succeeds 1/4,
 // but a seed-dependent choice succeeds 1.  Test after repetition too.
 for(let b=0;b<4;b++){let successes=0;for(let r=0;r<4;r++){successes+= +(b===r);seedControls++;}if(successes!==1)throw Error("fixed profile");}
 return {coverCases,denseCases,sparseCases,gapControls,amplificationCases,anfCases,seedControls};
})(),null,2));
