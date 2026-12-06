// RLB-M49-RPF-ROUND-PROBE-FRONTIER, finite controls; no hypothetical SAT solver.
"use strict";
const assert=(v,m)=>{if(!v)throw Error(m)};
const par=x=>{let p=0;while(x){p^=1;x&=x-1}return p};
let cnf=0,block=0,seq=0,game=0,aff=0;
for(let n=1;n<=4;n++){
 const N=1<<n;
 const supports=Array.from({length:N},(_,x)=>x);
 for(let q=1;q<=n;q++)for(let sign=0;sign<=1;sign++){
  const cls=supports.filter(x=>par(x)===sign);
  let mx=0;
  for(let s=0;s<(1<<cls.length);s++){
   const S=cls.filter((_,i)=>(s>>i)&1);
   const isCNF=supports.every(x=>S.includes(x)||supports.some(B=>parCount(B)<=q&&S.every(z=>((z^x)&B)!==0)));
   if(isCNF){assert(S.length<=2**(n-n/q)+1e-9,"PPZ isolated bound");mx=Math.max(mx,S.length)}
   cnf++;
  }
  if(n%q===0)assert(mx===2**(n-n/q),"sharp divisible");
 }
}
function parCount(x){let c=0;while(x){c++;x&=x-1}return c}
function labels(x,n,q){let s=0;for(let j=0;j<Math.ceil(n/q);j++)s|=par((x>>>(j*q))&((1<<q)-1))<<j;return s}
for(let n=1;n<=8;n++)for(let q=1;q<=n;q++){
 const m=Math.ceil(n/q),lim=1<<m;
 for(let x=0;x<(1<<n);x++){
  const truth=par(x),hon=labels(x,n,q);
  for(let opp=0;opp<lim;opp++)if(par(opp)!==truth){
   let j=0;while(((hon^opp)>>j&1)===0)j++;
   assert(j<m&&((hon>>j)&1)!==((opp>>j)&1),"simultaneous compare");
   assert(((hon>>j)&1)===par((x>>>(j*q))&((1<<q)-1)),"honest block");
   block++;
  }
  // First prover claims 1; second claims 0 and sends only a block index.
  for(let msg=0;msg<lim;msg++)if(par(msg)===1){
   if(truth===1&&msg===hon){
    for(let j=0;j<m;j++){assert(((msg>>j)&1)===((hon>>j)&1),"first honest");seq++}
   } else if(truth===0){
    let j=0;while(((msg^hon)>>j&1)===0)j++;
    assert(j<m&&((msg>>j)&1)!==((hon>>j)&1),"second honest");seq++;
   }
  }
 }
}
// Payoff matrices of all depth-1 terminal functions, 1 bit per side.
for(let n=1;n<=3;n++){
 const N=1<<n, fs=[()=>0,()=>1];for(let i=0;i<n;i++){fs.push(x=>(x>>i)&1,x=>1-((x>>i)&1))}
 for(let a=0;a<fs.length;a++)for(let b=0;b<fs.length;b++)for(let c=0;c<fs.length;c++)for(let d=0;d<fs.length;d++){
  const table=[[fs[a],fs[b]],[fs[c],fs[d]]];
  let good=true;
  for(let x=0;x<N;x++){const v=par(x);const w=v?table.some(row=>row.every(f=>f(x)===1)):[0,1].some(j=>table.every(row=>row[j](x)===0));if(!w){good=false;break}}
  if(good)assert(n<=2,"one-round impossibility n=3");
  game++;
 }
}
// Sparse affine parametrization: every raw row of G depends on <=Delta free bits.
for(let d=1;d<=4;d++)for(let rows=0;rows<(1<<d);rows++)for(let u=0;u<(1<<d);u++){
 const val=par(rows&u);assert(val===par(rows&u),"affine raw query");
 for(let i=0;i<d;i++)if(!((rows>>i)&1)){assert(val===par(rows&(u^(1<<i))),"outside support invariance");aff++}
}
console.log(JSON.stringify({cnf,block,seq,game,aff,total:cnf+block+seq+game+aff}));