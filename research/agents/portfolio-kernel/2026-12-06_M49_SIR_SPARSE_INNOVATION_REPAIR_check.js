"use strict";
function checkSIR(){
 const stat={repair_coordinates:0,filter_coordinates:0,kernel_checks:0,injectivity_controls:0,explicit_count_coordinates:0,adversarial_filter_controls:0,general_filter_escape:0};
 function assert(x,msg){if(!x)throw Error(msg)}
 function mod(x,M){return ((x%M)+M)%M}
 function choose(n,k){let b=1n;for(let j=1n;j<=BigInt(k);j++)b=b*(n-j+1n)/j;return b}
 function prefix(F,M){let s=0n;return F.map(x=>s=mod(s+x,M))}
 function err(F,C,M){return C.map((x,i)=>mod(x-(i?C[i-1]:0n)-F[i],M))}
 function diff(A,l,M){return A.map((x,i)=>mod(x-(i>=l?A[i-l]:0n),M))}
 function filt(A,a,l,M){return A.map((_,i)=>mod(a.reduce((s,b,j)=>s+(i>=j*l?b*A[i-j*l]:0n),0n),M))}
 function matMul(A,B,M){return A.map(row=>B[0].map((_,j)=>mod(row.reduce((s,x,k)=>s+x*B[k][j],0n),M)))}
 function kernel(a,t,M){const d=a.length-1;if(!d)return 1n;let A=Array.from({length:d+1},()=>Array(d+1).fill(0n));for(let j=0;j<d;j++){A[0][j]=mod(-a[j+1],M);A[d][j]=A[0][j]}for(let i=1;i<d;i++)A[i][i-1]=1n;A[d][d]=1n;let v=Array.from({length:d+1},(_,i)=>[i===0||i===d?1n:0n]);let k=t;while(k){if(k%2)v=matMul(A,v,M);k=Math.floor(k/2);if(k)A=matMul(A,A,M)}return v[d][0]}
 let rng=0x9e3779b9;function rnd(n){rng^=rng<<13;rng^=rng>>>17;rng^=rng<<5;return (rng>>>0)%n}
 function trial(F,C,l,d,M){let e=err(F,C,M),h=e;for(let j=0;j<d;j++)h=diff(h,l,M);let a=Array.from({length:d+1},(_,j)=>(j%2?-1n:1n)*choose(BigInt(d),j));let h2=filt(e,a,l,M);let P=prefix(F,M);let list=h.map((v,i)=>[i,v]).filter(([i,v])=>v!==0n);for(let x=0;x<F.length;x++){assert(h[x]===h2[x],"binomial stencil");stat.filter_coordinates++;let correction=list.reduce((s,[i,v])=>s+(i<=x?v*choose(BigInt(Math.floor((x-i)/l)+d),d):0n),0n);assert(mod(C[x]-correction,M)===P[x],"difference repair");stat.repair_coordinates++}}
 for(let f=0;f<16;f++)for(let c=0;c<16;c++)for(let l=1;l<=4;l++)for(let d=0;d<=4;d++){trial(Array.from({length:4},(_,i)=>BigInt((f>>i)&1)),Array.from({length:4},(_,i)=>BigInt((c>>i)&1)),l,d,8n)}
 for(let z=0;z<250;z++){let N=2**(2+rnd(4)),M=BigInt(2*N);let F=Array.from({length:N},()=>BigInt(rnd(2))),C=Array.from({length:N},()=>BigInt(rnd(2*N)));let l=1+rnd(N),d=rnd(7);trial(F,C,l,d,M);let a=[1n,...Array.from({length:d},()=>BigInt(rnd(2*N)))],h=filt(err(F,C,M),a,l,M),P=prefix(F,M);let g=[];for(let t=0;t<N;t++){g[t]=t===0?1n:mod(-a.slice(1).reduce((s,v,j)=>s+(t>j?v*g[t-j-1]:0n),0n),M);let H=mod(g.reduce((s,v)=>s+v,0n),M);assert(kernel(a,t,M)===H,"matrix kernel");stat.kernel_checks++}for(let x=0;x<N;x++){let u=0n;for(let i=0;i<=x;i++)u+=h[i]*kernel(a,Math.floor((x-i)/l),M);assert(mod(C[x]-u,M)===P[x],"general repair");stat.repair_coordinates++}}
 for(let d=0;d<=4;d++)for(let l=1;l<=8;l++){let seen=new Set();for(let f=0;f<256;f++){let F=Array.from({length:8},(_,i)=>BigInt((f>>i)&1)),C=Array.from({length:8},(_,i)=>BigInt((i+1)%2)),h=err(F,C,2n);for(let j=0;j<d;j++)h=diff(h,l,2n);seen.add(h.join(""));stat.injectivity_controls++}assert(seen.size===256,"injectivity")}
 function mul(a,b,p,m){let out=0;while(b){if(b&1)out^=a;b>>=1;a<<=1;if(a&(1<<m))a^=p}return out}
 function powers(m){const L=1<<m;for(let p=L+1;p<2*L;p+=2){let a=1,arr=[];let seen=new Set();while(!seen.has(a)&&a){seen.add(a);arr.push(a);a=mul(a,2,p,m)}if(a===1&&arr.length===L-1)return {p,arr}}throw Error("primitive polynomial absent")}
 for(let m=2;m<=8;m++){const L=1<<m,N=2*L,M=BigInt(2*N),{p,arr}=powers(m);let F=Array.from({length:N},(_,x)=>BigInt((arr[Math.floor(x/2)%(L-1)]&1)^(x%2))),P=prefix(F,M);let first=F.findIndex(x=>x===1n),C=F.map((_,i)=>i>=first?1n:0n);for(let x=0;x<N;x++){assert(P[x]===BigInt(Math.floor(x/2))+(x%2?1n:F[x]),"paired exact count");stat.explicit_count_coordinates++}for(let l=1;l<=N;l++){let h=err(F,C,2n);for(let d=0;d<=Math.min(m+2,10);d++){let K=h.filter(x=>x!==0n).length,bound=Math.floor(N/(4*(m+1)*(d+1)))-(d+1);assert(K>=bound,"m-sequence filter lower bound");stat.adversarial_filter_controls++;h=diff(h,l,2n)}}
 let coeff=null;let inv=arr[L-2];for(let v=1;v<L;v+=2){let val=0,a=1;for(let j=0;j<=m;j++){if(((v+(1<<m))>>j)&1)val^=a;a=mul(a,inv,p,m)}if(!val){coeff=v+(1<<m);break}}assert(coeff!==null,"inverse minimal polynomial");let a=Array(2*m+3).fill(0n);for(let j=0;j<=m;j++)if((coeff>>j)&1){a[2*j]^=1n;a[2*j+2]^=1n}let h=filt(err(F,C,2n),a,1,2n);assert(h.filter(x=>x!==0n).length<=4*m+5,"general parity filter escape");stat.general_filter_escape++}
 const f=Array(64).fill(1n),c=Array(64).fill(0n);assert(err(f,c,128n).filter(x=>x).length===64,"dense defects");assert(diff(err(f,c,128n),1,128n).filter(x=>x).length===1,"one innovation");
 return stat
}
console.log(JSON.stringify(checkSIR(),null,2));
