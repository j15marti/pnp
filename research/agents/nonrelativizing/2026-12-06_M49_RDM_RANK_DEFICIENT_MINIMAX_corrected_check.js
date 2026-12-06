function runChecks(){
 const pow=(x,n)=>BigInt(x)**BigInt(n);
 let A=[[1n]], C=[[1n]];
 function step(M,full){const d=M.length, B=Array.from({length:d+1},()=>Array(d+1).fill(0n));for(let i=0;i<d;i++)for(let j=0;j<d;j++){const v=M[i][j];B[i][j]+=v;B[i+1][j]+=v;B[i][j+1]+=v;if(full)B[i+1][j+1]+=v;}return B;}
 let strict=0,overlap=0;for(let k=1;k<=41;k++){A=step(A,true);C=step(C,false);let O=0n,L=0n;for(let i=0;i<=k;i++)for(let j=0;j<=k;j++){let w=pow(9,Math.min(i,j));O+=A[i][j]*w;L+=(A[i][j]-C[i][j])*w;}
 if(k<=21){let a=L*10n*pow(4,k),b=2n*pow(20,k)*pow(3,k+1);if(a<b||(k>=3&&a===b))throw Error("loss "+k);if(a>b)strict++;}
 if(k>=21){if(O*pow(4,k)<=pow(3,k)*pow(20,k))throw Error("overlap "+k);overlap++;}
 }
 const odds=[1,2,4,8,7,11,13,14], dirs=[3,5,6,9,10,12];
 const pc=x=>x.toString(2).replaceAll("0","").length;
 let localCases=0;for(const x of odds)for(const y of odds){let loss=0;
  for(const e of dirs)for(const f of dirs){const u=x^e,v=y^f;let incompatible=!(x&u)||!(y&v);if(incompatible){const t=(pc(x)===1)+(pc(y)===1),t2=(pc(u)===1)+(pc(v)===1);loss+=t<t2?1:t===t2?.5:0;}localCases++;}
  const t=(pc(x)===1)+(pc(y)===1),expected=[0,3/8,1/8][t];if(Math.abs(loss/36-expected)>1e-12)throw Error("local formula");
 }
 const w1=5/9,w2=10/27,w3=2/27;
 const L2=p=>.75*p-.625*p*p;
 let profileChecks=0;for(let i=0;i<=10000;i++){let p=i/10000;if(w1*p/4+w2*L2(p)>3/16+1e-13)throw Error("profile");profileChecks++;}
 if(Math.abs(w1*.125+w2*L2(.5)+w3*.5-3/16)>1e-13)throw Error("balance");
 const finite=[];
 for(const m of [16,64,256,1024,4096,16384]){
  const k=Math.min(m-1,Math.floor(m**(2/3)+1e-10)),eps=m**(-1/4),logs=[0];for(let i=1;i<=m;i++)logs.push(logs[i-1]+Math.log(i));
  const lc=(n,j)=>j<0||j>n?-Infinity:logs[n]-logs[j]-logs[n-j];
  let worst=0,worstT=0,count=0;const stride=m<=4096?1:16;
  for(let t=0;t<=m;t+=stride){let p=t/m,Lsmall=(t*(t-1)/8+2*t*(m-t)*3/8)/(m*(m-1));let Llarge=0,tot=0;
   for(let u=Math.max(0,k-(m-t));u<=Math.min(k,t);u++){const pr=Math.exp(lc(t,u)+lc(m-t,k-u)-lc(m,k));const r=(t-u)/(m-k);const loss=Math.abs(r-.5)<=eps||2*u===k?.5:(r>.5)===(2*u>k)?0:1;Llarge+=pr*loss;tot+=pr;}
   if(Math.abs(tot-1)>1e-7)throw Error("probability");
   const loss=w1*p/4+w2*Lsmall+w3*Llarge/tot;if(loss>worst){worst=loss;worstT=t;}count++;
  }
  finite.push({m,k,eps,grid:stride,count,worstFailure:worst,worstSingletonFraction:worstT/m});
 }
 return {exactLossChecks:21,strict,exactOverlapChecks:overlap,localCases,profileChecks,finite};
}
console.log(JSON.stringify(runChecks(), null, 2));
