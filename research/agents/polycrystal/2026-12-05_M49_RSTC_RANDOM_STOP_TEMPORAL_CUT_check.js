// M49-RSTC: finite controls for random-stop temporal cuts.
"use strict";
const assert = (v,msg) => {if(!v) throw Error(msg)};
let seed=123456789;
function rnd(n){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return (seed>>>8)%n}
function parity(x){let a=0;while(x){a^=x&1;x>>>=1}return a}
function mul(a,b){let c=0;while(b){if(b&1)c^=a;b>>>=1;a<<=1;if(a&16)a^=19}return c}
function f(y,q,D,field){if(!field)return parity(y&q);let u=q&15,v=q>>>4,p=0;for(let j=D-1;j>=0;j--)p=mul(p,v)^((y>>>j)&1);return parity(u&p)}
function choose(n,k){if(k<0||k>n)return 0;let x=1;for(let i=1;i<=k;i++)x=x*(n-i+1)/i;return x}
let cases=0,groups=0,paths=0,gramPairs=0,weights=0,capTests=0;
for(let field of [false,true])for(let trial=0;trial<32;trial++){
 const D=field?4:5, N=1<<D,Q=field?256:N,M=4,w=1,s=1,t=2,r=2+(trial%2);
 const history=Array.from({length:trial%4},()=>rnd(Q));
 const sign=Array.from({length:N},(_,y)=>history.reduce((a,q)=>a^f(y,q,D,field),0));
 const code=Array.from({length:N},(_,y)=>Array.from({length:Q},(_,q)=>1-2*(sign[y]^f(y,q,D,field))));
 let epsnum=0;
 for(let y=0;y<N;y++)for(let z=0;z<y;z++){
  let a=0;for(let q=0;q<Q;q++)a+=code[y][q]*code[z][q];
  epsnum=Math.max(epsnum,Math.abs(a));gramPairs++;
 }
 assert(epsnum<= (field?(D-1)*16:0),"twisted Gram");
 const states=Array.from({length:N},()=>rnd(1<<s));
 const dict=Array.from({length:N},()=>Array.from({length:M},()=>rnd(1<<w)));
 const pathsBy=Array.from({length:N},(_,y)=>Array.from({length:Q},(_,q)=>{
   const st=states[y], a=(q+st+trial)%M, x=dict[y][a], changed=x^parity(q);
   // first cell is read and then written; second address is adaptive, and distinct.
   const b=(a+1+(x+parity(q))%(M-1))%M,z=dict[y][b];
   return [(1<<a)|(1<<b),1-2*(changed^z^st^parity(q>>>1))];
 }));
 let full=0,totalH=0,totalMargin=0;
 for(let y=0;y<N;y++)for(let q=0;q<Q;q++)full+=pathsBy[y][q][1]*code[y][q];
 for(let J=0;J<(1<<M);J++){
  let k=0;for(let a=0;a<M;a++)k+=(J>>>a)&1;if(k!==r)continue;
  const map=new Map();
  for(let y=0;y<N;y++){
   const label=states[y]+":"+dict[y].filter((_,a)=>(J>>>a)&1).join("");
   const g=pathsBy[y].map(([mask,o])=>((mask&J)===mask)?o:0);
   paths+=Q;const old=map.get(label);
   if(old){assert(g.every((v,i)=>v===old.g[i]),"sample replay mismatch");old.ys.push(y)}
   else map.set(label,{g,ys:[y]});
  }
  for(let {g,ys} of map.values()){
   let h=g.reduce((a,v)=>a+v*v,0),m2=0;groups++;
   for(let y of ys){let m=g.reduce((a,v,q)=>a+v*code[y][q],0);m2+=m*m;totalH+=h;totalMargin+=m}
   assert(m2<=h*(Q+(ys.length-1)*epsnum),"group Gram");
  }
 }
 const nS=choose(M,r), cov=choose(M-t,r-t);
 assert(totalH===cov*N*Q,"coverage mass");
 assert(totalMargin===cov*full,"signed coverage");
 // rho * bias^2 <= 2^(s+rw-D) + epsilon.
 assert(BigInt(cov)*BigInt(full)**2n<=BigInt(nS)*BigInt(N)*BigInt(Q)*(BigInt(1<<(s+r*w))*BigInt(Q)+BigInt(epsnum)*BigInt(N)),"sampled Gram");
 cases++;
}
for(let K=1;K<=7;K++){
 let a=Array(K).fill(0);
 function rec(i){if(i===K){let z=a.reduce((s,x)=>s+x,0),v=a.reduce((s,x,j)=>s+(K-j)*x,0);
  // e_i=a_i/4; sum survival-weighted e_i >= (sum e_i)^2/(2K)
  assert(8*v>=z*z,"weighted stopping");weights++;return}
  for(let x=0;x<=4;x++){a[i]=x;rec(i+1)}
 }rec(0);
}
for(let i=0;i<10000;i++){
 const goodCheap=rnd(100),badCheap=rnd(100),goodExp=rnd(100),badExp=rnd(100);
 const all=goodCheap+badCheap+goodExp+badExp;if(!all)continue;
 const correct=goodCheap+goodExp,capped2=2*goodCheap+goodExp+badExp;
 assert(2*correct-capped2===goodExp-badExp,"fair cap");capTests++;
}
console.log({cases,groups,paths,gramPairs,weights,capTests,failures:0});
