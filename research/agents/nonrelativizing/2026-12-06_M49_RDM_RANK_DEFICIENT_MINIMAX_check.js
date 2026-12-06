function runChecks(){
 const pow=(x,n)=>BigInt(x)**BigInt(n);
 let A=[[1n]], C=[[1n]];
 function step(M,full){const d=M.length, B=Array.from({length:d+1},()=>Array(d+1).fill(0n)); for(let i=0;i<d;i++)for(let j=0;j<d;j++){const v=M[i][j];B[i][j]+=v;B[i+1][j]+=v;B[i][j+1]+=v;if(full)B[i+1][j+1]+=v;}return B;}
 let strict=0, overlap=0; const rows=[];
 for(let k=1;k<=41;k++){
  A=step(A,true); C=step(C,false);
  let O=0n,L=0n;
  for(let i=0;i<=k;i++)for(let j=0;j<=k;j++){let w=pow(9,Math.min(i,j));O+=A[i][j]*w;L+=(A[i][j]-C[i][j])*w;}
  if(k<=21){let a=L*10n*pow(4,k),b=2n*pow(20,k)*pow(3,k+1);if(a<b || (k>=3 && a===b))throw Error("loss "+k);if(a>b)strict++;if(k<=5)rows.push({k,V:Number(L)/Number(2n*pow(20,k))});}
  if(k>=21){if(O*pow(4,k)<=pow(3,k)*pow(20,k))throw Error("overlap "+k);overlap++;}
 }
 const w1=5/9,w2=10/27,w3=2/27;
 const L2=p=>p>=.5?.75*p-.625*p*p:.25*p+.375*p*p;
 let profileChecks=0;for(let i=0;i<=10000;i++){const p=i/10000;if(w1*p/4+w2*L2(p)>3/16+1e-13)throw Error("profile");profileChecks++;}
 if(Math.abs(w1*.125+w2*L2(.5)+w3*.5-3/16)>1e-13)throw Error("balance");
 // Exact combinatorial model for sampling two blocks; numerical probabilities for large subset.
 const finite=[];
 for(const m of [16,64,256,1024,4096,16384]){
  const k=Math.min(m-1,Math.floor(m**(2/3))), eps=m**(-1/4);
  const logs=[0];for(let i=1;i<=m;i++)logs.push(logs[i-1]+Math.log(i));
  const lc=(n,j)=>j<0||j>n?-Infinity:logs[n]-logs[j]-logs[n-j];
  let worst=0,worstT=0;
  // All t through 4096; at 16384 sample a grid plus endpoints.
  const stride=m<=4096?1:16;
  for(let t=0;t<=m;t+=stride){
   let p=t/m,Lsmall=0;
   for(let u=0;u<=2;u++){
    const pr=Math.exp(lc(t,u)+lc(m-t,2-u)-lc(m,2));if(!pr)continue;
    const r=(t-u)/(m-2),f=r>.5?1:r<.5?0:.5;
    const loss=u===0?0:u===1?1/8+f/4:1/8+(1-f)/2;
    Lsmall+=pr*loss;
   }
   let Llarge=0,tot=0;
   for(let u=Math.max(0,k-(m-t));u<=Math.min(k,t);u++){
    const pr=Math.exp(lc(t,u)+lc(m-t,k-u)-lc(m,k));
    const r=(t-u)/(m-k);
    const loss=Math.abs(r-.5)<=eps||2*u===k?.5:(r>.5)===(2*u>k)?0:1;
    Llarge+=pr*loss;tot+=pr;
   }
   if(Math.abs(tot-1)>1e-7)throw Error("probability "+m+" "+t+" "+tot);
   const loss=w1*p/4+w2*Lsmall+w3*Llarge/tot;
   if(loss>worst){worst=loss;worstT=t;}
  }
  finite.push({m,k,eps,grid:stride,worstFailure:worst,worstSingletonFraction:worstT/m});
 }
 return {finiteExactLossChecks:21,strict,exactOverlapChecks:overlap,profileChecks,rows,finite};
}
console.log(JSON.stringify(runChecks(), null, 2));
