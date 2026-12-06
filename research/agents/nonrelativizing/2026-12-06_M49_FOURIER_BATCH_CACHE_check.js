"use strict";
function check(){
 const assert=(b)=>{if(!b)throw Error("assertion failed")};
 let seed=0x49f0a1;const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296},rand=n=>Math.floor(rng()*n);
 const pop=x=>{let s=0;for(;x;x&=x-1)s++;return s};
 const sign=x=>pop(x)&1?-1:1;
 const H=x=>x===0||x===1?0:-x*Math.log2(x)-(1-x)*Math.log2(1-x);
 const vol=(d,t)=>{let s=1,b=1;for(let i=1;i<=Math.min(d,t);i++){b=b*(d-i+1)/i;s+=b}return s};
 function fwht(a){a=a.slice();for(let h=1;h<a.length;h*=2)for(let i=0;i<a.length;i+=2*h)for(let j=i;j<i+h;j++){let x=a[j],y=a[j+h];a[j]=x+y;a[j+h]=x-y}return a.map(x=>x/a.length)}
 function tree(d,t){if(!t||rng()<.2){const a=rand(2)?1:-1;return ()=>a}let bit=rand(d),a=tree(d,t-1),b=tree(d,t-1);return x=>x&(1<<bit)?b(x):a(x)}
 let counts={fourierCoefficients:0,conditionalCorrelation:0,majority:0,ballCounts:0,vectorWalsh:0,constants:0,rankOne:0,escape:0};
 for(let trial=0;trial<50;trial++){
   let d=6+rand(3),N=1<<d,r=rand(3),R=1<<r,T=rand(3);
   let s=Array.from({length:N},()=>rand(R)),E=Array.from({length:N},()=>rng()<.6?1:0),e=E.reduce((a,b)=>a+b)/N;if(!e)continue;
   let queries=Array.from({length:N},(_,q)=>q).filter(()=>rng()<.7);if(!queries.length)continue;
   let beta=0;for(let a=0;a<N;a++)beta=Math.max(beta,queries.filter(q=>pop(q^a)<=T).length/queries.length);
   let correlation=0;
   for(let q of queries){
     let fs=Array.from({length:R},()=>tree(d,T));
     for(let f of fs){let F=fwht(Array.from({length:N},(_,m)=>f(m)));for(let a=0;a<N;a++)if(pop(a)>T){assert(Math.abs(F[a])<1e-12);counts.fourierCoefficients++}}
     let sum=0;for(let m=0;m<N;m++)if(E[m])sum+=sign(q&m)*fs[s[m]](m);
     correlation+=sum/(N*e*queries.length);
   }
   assert(Math.abs(correlation)<=Math.sqrt(R*beta/e)+1e-10);counts.conditionalCorrelation++;
 }
 // exhaustive small replication Hamming balls, including unused rows
 for(let n=2;n<=3;n++)for(let k=1;k<=n;k++){
   let g=Math.floor(n/k),L=k*n,N=1<<(n*n);
   function replicate(z){let q=0;for(let j=0;j<k;j++)for(let i=j*g;i<(j+1)*g;i++)for(let l=0;l<n;l++)if(z&(1<<(j*n+l)))q|=1<<(i*n+l);return q}
   for(let a=0;a<N;a++){
     let maj=0;for(let j=0;j<k;j++)for(let l=0;l<n;l++){let c=0;for(let i=j*g;i<(j+1)*g;i++)c+=(a>>(i*n+l))&1;if(2*c>=g)maj|=1<<(j*n+l)}
     let hist=Array(n*n+1).fill(0);
     for(let z=0;z<(1<<L);z++){let w=pop(replicate(z)^a);hist[w]++;assert(g*pop(z^maj)<=2*w);counts.majority++}
     let total=0;for(let t=0;t<=n*n;t++){total+=hist[t];assert(total<=vol(L,Math.floor(2*t/g))+1e-8);counts.ballCounts++}
   }
 }
 for(let k=1;k<=8;k++)for(let trial=0;trial<20;trial++){
   let N=1<<k,p=Array.from({length:N},()=>rng()),sum=p.reduce((a,b)=>a+b);p=p.map(x=>x/sum);
   let F=fwht(p).map(x=>x*N);
   for(let a=0;a<N;a++){let v=0;for(let s=0;s<N;s++)v+=sign(a&s)*F[s]/N;assert(Math.abs(v-p[a])<1e-10);counts.vectorWalsh++}
 }
 for(let i=0;i<10000;i++){
   let n=2048+rand(100000),r=rand(Math.floor(n*n/16)+1),k=Math.max(64,Math.ceil(8*(r+1)/n)),g=Math.floor(n/k),T=Math.floor(n*n/256),t=Math.floor(T/(2*k)),l=Math.ceil(k/4);
   assert(k<=n&&g>=n/(2*k)&&r<l*n/2&&2*T/g<=l*n/16+1e-8);
   assert(t>=n*n*n/(262144*(r+n)));
   assert(Math.pow(2,k*(H(.25)+H(1/64)-1))+Math.pow(2,k*H(1/64)-k*n/64)<.125);
   counts.constants++;
 }
 for(let i=0;i<10000;i++){let n=1+rand(8),a=rand(1<<n),w=rand(1<<n),v=rand(1<<n),m=Array.from({length:n},()=>rand(1<<n));let bil=u=>m.reduce((acc,row,j)=>acc^(((u>>j)&1)*(pop(row&v)&1)),0);assert(bil(a)===(bil(w)^bil(w^a)));counts.rankOne++}
 for(let m=0;m<256;m++)for(let q=0;q<256;q++){const zero=m===0;const b=zero?0:(pop(m&q)&1);assert(b===(pop(m&q)&1));counts.escape++}
 return counts;
}
console.log(JSON.stringify(check(),null,2));
