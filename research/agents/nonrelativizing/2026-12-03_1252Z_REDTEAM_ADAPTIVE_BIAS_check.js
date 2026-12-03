function check(){
 const parity=n=>{let p=0;while(n){p^=1;n&=n-1;}return p};
 const mul=(a,b,e)=>{let r=0,mod=(1<<e)|(1<<(e/2))|1;while(b){if(b&1)r^=a;b>>>=1;a<<=1;if(a&(1<<e))a^=mod;}return r};
 const packed=(a,b,e)=>{const k=BigInt(Math.ceil(Math.log2(e+1)));let A=0n,B=0n;for(let i=0;i<e;i++){A|=BigInt((a>>i)&1)<<(BigInt(i)*k);B|=BigInt((b>>i)&1)<<(BigInt(i)*k);}let z=A*B,r=0;for(let i=0;i<2*e-1;i++)r|=Number((z>>(BigInt(i)*k))&1n)<<i;for(let i=2*e-2;i>=e;i--)if((r>>i)&1)r^=(1<<i)|(1<<(i-e/2))|(1<<(i-e));return r};
 let state=0x918f21ab;const rnd=()=>{state^=state<<13;state^=state>>>17;state^=state<<5;return state>>>0};
 let mulChecks=0;for(let a=0;a<64;a++)for(let b=0;b<64;b++){if(mul(a,b,6)!==packed(a,b,6))throw Error("product");mulChecks++;}
 const L=8,Q=64,M=1<<L,den=Q*Q,ct=Array(M).fill(0);
 for(let a=0;a<Q;a++)for(let b=0;b<Q;b++){let t=0,p=1;for(let i=0;i<L;i++){t|=parity(a&p)<<i;p=mul(p,b,6);}ct[t]++;}
 let maxBias=0;for(let v=1;v<M;v++){let val=ct.reduce((s,c,t)=>s+c*(1-2*parity(v&t)),0);maxBias=Math.max(maxBias,Math.abs(val));if(Math.abs(val)>den*(L-1)/Q)throw Error("bias");}
 const ct2=Array(M).fill(0);for(let a=0;a<M;a++)for(let b=0;b<M;b++)ct2[a^b]+=ct[a]*ct[b];
 let polyChecks=0,leafChecks=0,maxTV=[0,0],maxPhase=[0,0];
 for(let d=1;d<=2;d++)for(let run=0;run<60;run++){
   const depth=3+run%3,nodes=Array.from({length:(1<<depth)-1},()=>({a:rnd()&255,terms:Array.from({length:d===2?5:0},()=>[rnd()%L,rnd()%L])}));
   const ev=(q,t)=>{let v=parity(q.a&t);for(const [i,j] of q.terms)v^=((t>>i)&1)&((t>>j)&1);return v};
   const hist=[Array(1<<depth).fill(0),Array(1<<depth).fill(0)],weights=d===1?ct:ct2,total=d===1?den:den*den;
   for(let t=0;t<M;t++){let j=0;for(let l=0;l<depth;l++)j=2*j+1+ev(nodes[j],t);let z=j-((1<<depth)-1);hist[0][z]++;hist[1][z]+=weights[t];}
   let tv=0;
   for(let z=0;z<(1<<depth);z++){let j=0,path=[];for(let l=depth-1;l>=0;l--){let bit=(z>>l)&1;path.push([nodes[j],bit]);j=2*j+1+bit;}
     let accU=0,accW=0;
     for(let mask=0;mask<(1<<depth);mask++){let su=0,sw=0;for(let t=0;t<M;t++){let v=0;for(let l=0;l<depth;l++)if((mask>>l)&1)v^=ev(path[l][0],t)^path[l][1];let sign=1-2*v;su+=sign;sw+=sign*weights[t];}accU+=su;accW+=sw;maxPhase[d-1]=Math.max(maxPhase[d-1],Math.abs(su/M-sw/total));polyChecks++;}
     if(accU!==(1<<depth)*hist[0][z]||accW!==(1<<depth)*hist[1][z])throw Error("leaf Fourier");leafChecks++;
     tv+=Math.abs(hist[0][z]/M-hist[1][z]/total)/2;
   }
   if(tv>(1<<depth)*maxPhase[d-1]/2+1e-12)throw Error("TV bound");
   maxTV[d-1]=Math.max(maxTV[d-1],tv);
 }
 return {mulChecks,seedPairs:den,linearBiasChecks:M-1,maxBias:maxBias/den,rootBound:(L-1)/Q,adaptiveTrees:120,leafChecks,polyChecks,maxTV,maxPhase,discrepancies:0};
}
console.log(JSON.stringify(check(),null,2));
