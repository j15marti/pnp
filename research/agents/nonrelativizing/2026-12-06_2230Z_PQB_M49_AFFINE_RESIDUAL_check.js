"use strict";
function affineCheck(){
 const assert=(x,m)=>{if(!x)throw Error(m)};
 const parity=x=>{let p=0;while(x){p^=1;x&=x-1}return p};
 const b=(x,n)=>n?x.toString(2).padStart(n,"0"):"";
 let subspaces=0,cosets=0,counts=0,positive=0;
 for(let m=1;m<=3;m++){
   const N=2**(2*m), D=2**m, q=x=>parity((x>>m)&(x&(D-1)));
   const seen=new Set(["0"]), todo=[[0]];
   for(let i=0;i<todo.length;i++){
     const S=todo[i];subspaces++;
     for(let a=0;a<N;a++)if(!S.includes(a)){
       const T=[...S,...S.map(x=>x^a)].sort((a,b)=>a-b),key=T.join(",");
       if(!seen.has(key)){seen.add(key);todo.push(T)}
     }
     const used=new Set();
     for(let a=0;a<N;a++)if(!used.has(a)){
       const A=S.map(x=>x^a);for(const x of A)used.add(x);
       const corr=A.reduce((s,x)=>s+(q(x)?-1:1),0);
       assert(Math.abs(corr)<=D,"bent affine correlation");cosets++;
       if(A.every(x=>q(x)===1)){assert(A.length<=D,"positive affine mask size");positive++}
     }
   }
   for(let d=0;d<=2*m;d++)for(let j=0;j<2**d;j++){
     const v=b(j,d);let formula;
     if(d<=m)formula=(2**(m-d)-(v.includes("1")?0:1))*2**(m-1);
     else {const x=v.slice(0,m), y=v.slice(m), k=y.length;let s=0;for(let h=0;h<k;h++)s^=Number(x[h])*Number(y[h]);formula=x.slice(k).includes("1")?2**(m-k-1):s*2**(m-k)}
     let brute=0;for(let t=0;t<N;t++)if(b(t,2*m).startsWith(v))brute+=q(t);
     assert(formula===brute,"prefix count inner product");counts++;
   }
 }
 return {subspaces,cosets,counts,positive,failed:0}
}
console.log(JSON.stringify(affineCheck()));
