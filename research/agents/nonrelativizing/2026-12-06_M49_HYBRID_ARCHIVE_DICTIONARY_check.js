// M49-HAD: finite controls, not an asymptotic proof.
"use strict";
let seed=20261206, counts={expansion:0,degree:0,correlation:0,parameters:0,escape:0};
function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n);}
function wt(x){let c=0;while(x){x&=x-1;c++;}return c;}
function fwht(a){a=a.slice();for(let h=1;h<a.length;h*=2)for(let i=0;i<a.length;i+=2*h)for(let j=i;j<i+h;j++){let x=a[j],y=a[j+h];a[j]=x+y;a[j+h]=x-y;}return a;}
function ck(x,k){counts[k]++;if(!x)throw Error("failed "+k+" "+JSON.stringify(counts));}
const D=6,N=1<<D,H=3,w=2,r=1,T=2,h=2,Q=8;
const subsets=Array.from({length:1<<H},(_,j)=>j).filter(j=>wt(j)<=h);
for(let trial=0;trial<12;trial++){
 const cells=Array.from({length:H},()=>Array.from({length:N},()=>rnd(1<<w)));
 const cache=Array.from({length:N},()=>rnd(1<<r)), E=Array.from({length:N},()=>rnd(4)!==0);E[0]=true;
 const freqs=Array.from({length:Q},()=>rnd(N));
 const table=Array.from({length:Q},()=>Array.from({length:2},()=>Array.from({length:1024},()=>[rnd(3),rnd(D),rnd(H),rnd(2)])));
 function run(m,s,q,J=-1,z=0){
  let used=0,low=0,state=1,ans=1;
  for(let step=0;step<5;step++){
   const [type,i,j,b]=table[q][s][state%1024];ans=b?1:-1;
   if(type===2)break;
   let v=0;
   if(type===0){if(low===T)break;low++;v=(m>>i)&1;}
   else{
    if(!(used>>j&1)&&wt(used)===h)break;
    if(J>=0&&!(J>>j&1))return 0;
    used|=1<<j;v=J<0?cells[j][m]:(z>>(w*j))&((1<<w)-1);
   }
   state=(state*5+v+1)%1024;
  }
  return J<0||used===J?ans:0;
 }
 let corr=0,e=E.filter(Boolean).length/N;
 for(let q=0;q<Q;q++){
  for(let s=0;s<2;s++)for(const J of subsets)for(let z=0;z<(1<<(w*H));z++){
   // Values outside J are irrelevant; fix to zero.
   if(Array.from({length:H},(_,j)=>j).some(j=>!(J>>j&1)&&((z>>(w*j))&3)))continue;
   let F=fwht(Array.from({length:N},(_,m)=>run(m,s,q,J,z)));
   for(let a=0;a<N;a++)if(wt(a)>T)ck(F[a]===0,"degree");
  }
  for(let m=0;m<N;m++){
   let sum=0;for(const J of subsets){let z=0;for(let j=0;j<H;j++)if(J>>j&1)z|=cells[j][m]<<(w*j);sum+=run(m,cache[m],q,J,z);}
   const actual=run(m,cache[m],q);ck(sum===actual,"expansion");
   if(E[m])corr+=(wt(freqs[q]&m)%2?-1:1)*actual;
  }
 }
 corr/=Q*E.filter(Boolean).length;
 let beta=0;for(let a=0;a<N;a++)beta=Math.max(beta,freqs.filter(q=>wt(a^q)<=T).length/Q);
 let A=subsets.reduce((v,J)=>v+2**(w*wt(J)/2),0);
 ck(Math.abs(corr)<=Math.sqrt(2**r*beta/e)*Math.min(A,2**(w*H/2))+1e-10,"correlation");
}
for(let trial=0;trial<100;trial++){
 let E=Array.from({length:N},()=>rnd(2));E[0]=1;
 let ans=Array.from({length:N},()=>rnd(2)?1:-1),e=E.reduce((a,b)=>a+b,0)/N;
 let corr=0;for(let q=0;q<N;q++)for(let m=0;m<N;m++)corr+=E[m]*ans[q]*(wt(q&m)%2?-1:1);
 corr/=N*N*e;ck(Math.abs(corr)<=Math.sqrt(1/(N*e))+1e-12,"correlation");
}
for(let i=0;i<10000;i++){
 let n=2048+rnd(100000),r=rnd(Math.floor(n*n/32)+1),H=1+rnd(1000000),w=1+rnd(128);
 let ell=w+Math.ceil(Math.log2(H+1)),k=Math.max(64,Math.ceil(16*(r+1)/n)),g=Math.floor(n/k),T=Math.floor(n*n/256),t=Math.floor(T/(2*k)),h0=Math.floor(n/(64*ell));
 ck(k<=n&&g>=n/(2*k)&&r+4*k*h0*ell<=k*n/8&&2*T/g<=k*n/64&&t+1>=n**3/(41984*(r+n))&&h0+1>=n/(64*ell),"parameters");
}
for(let m=0;m<16;m++)for(let q=0;q<16;q++){let reply=wt(m&q)%2;ck(reply===(wt(m&q)&1),"escape");}
if(typeof console!=="undefined")console.log(JSON.stringify(counts));
