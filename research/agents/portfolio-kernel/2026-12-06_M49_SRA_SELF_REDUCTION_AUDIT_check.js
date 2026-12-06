// Node.js, no dependencies. Finite controls, not mechanized proof.
const f=(F,m,i)=>((F>>>(i-(1<<m)))&1);
const v=(C,i)=>((C>>>(i-1))&1);
const bad=(F,C,m,i)=>i<(1<<m)?v(C,i)!==(v(C,2*i)|v(C,2*i+1)):v(C,i)!==f(F,m,i);
function refute(F,C,m,w){if(v(C,1))return 0;let l=0,r=m;const node=d=>(1<<d)+(w>>>(m-d));if(!v(C,node(r)))return node(r);while(r-l>1){let k=(r+l)>>1;if(v(C,node(k)))r=k;else l=k}return node(l)}
function pair(F,A,B,m){let i=1;while(i<(1<<m)){if(bad(F,A,m,i))return [0,i];if(bad(F,B,m,i))return [1,i];i=v(A,2*i)!==v(B,2*i)?2*i:2*i+1}return [bad(F,A,m,i)?0:1,i]}
let c1=0,c2=0,c3=0,c4=0;const assert=(x)=>{if(!x)throw Error("assertion")};
for(let m=1;m<=2;m++){const M=1<<m,N=(1<<(2*M-1));for(let F=0;F<(1<<M);F++){let valid=0;for(let C=0;C<N;C++){let b=false;for(let i=1;i<2*M;i++)b||=bad(F,C,m,i);if(!b&&!v(C,1))valid++;for(let w=0;w<M;w++)if((F>>w)&1){let i=refute(F,C,m,w);assert(i===0?v(C,1):bad(F,C,m,i));c1++}}assert(valid===(F===0?1:0));c2++;for(let A=0;A<N;A+=2)for(let B=1;B<N;B+=2){let [z,i]=pair(F,A,B,m);assert(bad(F,z?B:A,m,i));c3++}}}
for(let m=1;m<=12;m++){let M=1<<m;for(let j=0;j<M;j++){let i=1;for(let d=1;d<=m;d++){let left=2*i;i=(j>>>(m-d))===(left-(1<<d))?left:left+1}assert(i-M===j);c4++}}
let c5=0;for(let m=1;m<=10;m++){let M=1<<m;for(let s=0;s<=m;s++){let K=1<<s,N=M/K;for(let q=0;q<=N;q++){let count=K*Math.min(N,q+1);assert(count<=Math.min(M,K*(q+1)));let mean=(N-1)*(N+2)/(2*N);let probs=Array.from({length:N},()=>1/N);let H=-probs.reduce((a,p)=>a+p*Math.log2(p),0);assert(s+H>=m-1e-8);assert(s+Math.log2(Math.E*(mean+1))>=m-1e-8);c5++}}}
console.log({refutations:c1,admissions:c2,paired:c3,hidden_prefix:c4,balanced_cache_bounds:c5,failures:0});
