// SPC-1 exact finite checker, Node.js, no dependencies.
"use strict";
let games=0,falseGames=0,bankChecks=0,expChecks=0,controls=0;
const bit=(x,n,i)=>(x>>(n-1-i))&1;
function solve(F,Q,allowed=null){
 const E=Q.filter(x=>x==="E").length,U=Q.length-E;
 function go(j,e,u){
  if(j===Q.length)return allowed!==null&&!((allowed>>u)&1)?true:!!F[u][e];
  if(Q[j]==="E")return go(j+1,e*2,u)||go(j+1,e*2+1,u);
  return go(j+1,e,u*2)&&go(j+1,e,u*2+1);
 }
 return go(0,0,0);
}
function leaves(F,m){
 let out=[];
 function visit(a,l){
  const step=2**(m-l), start=a*step;
  if(F.every(row=>row.slice(start,start+step).every(x=>x===row[start])))out.push([start,l]);
  else {visit(a*2,l+1);visit(a*2+1,l+1);}
 }
 visit(0,0);return out;
}
function bankOK(F,Q,P,H){
 const m=Q.filter(q=>q==="E").length,U=Q.length-m;
 if(P.some(([e],i)=>F[H[i]][e]))return false;
 let ne=0,nu=0;
 for(const q of Q){
  if(q==="E"){ne++;continue;}
  for(let i=1;i<P.length;i++){
   if((P[i-1][0]>>(m-ne))===(P[i][0]>>(m-ne))&&bit(H[i-1],U,nu)!==bit(H[i],U,nu))return false;
  }
  nu++;
 }
 return true;
}
function check(F,Q,exhaust=true){
 const m=Q.filter(q=>q==="E").length,U=Q.length-m,P=leaves(F,m),truth=solve(F,Q);
 games++;if(!truth)falseGames++;
 // Construct a universal winning response by recursion, for each representative.
 if(!truth){
  const suffix=(j,e,u)=>{
   if(j===Q.length)return !!F[u][e];
   return Q[j]==="E"?(suffix(j+1,e*2,u)||suffix(j+1,e*2+1,u)):(suffix(j+1,e,u*2)&&suffix(j+1,e,u*2+1));
  };
  const H=P.map(([rep])=>{
   let e=0,u=0,ne=0;
   for(let j=0;j<Q.length;j++){
    if(Q[j]==="E"){e=2*e+bit(rep,m,ne++);}
    else u=2*u+(suffix(j+1,e,u*2)?1:0);
   }
   return u;
  });
  if(!bankOK(F,Q,P,H))throw Error("bad constructed bank");
  const mask=H.reduce((a,u)=>a|(1<<u),0);
  if(U<=4&&solve(F,Q,mask))throw Error("bank fails expansion");
  expChecks++;
 }
 if(exhaust){
  let found=false;
  function enumH(H){
   if(H.length===P.length){bankChecks++;if(bankOK(F,Q,P,H))found=true;return;}
   for(let u=0;u<2**U;u++)enumH([...H,u]);
  }
  enumH([]);
  if(found===truth)throw Error("bank equivalence");
 }
}
for(let n=0;n<=3;n++)for(let qs=0;qs<2**n;qs++){
 const Q=Array.from({length:n},(_,i)=>(qs>>i)&1?"E":"A"),m=Q.filter(q=>q==="E").length,U=n-m;
 for(let f=0;f<2**(2**n);f++){
  const F=Array.from({length:2**U},(_,u)=>Array.from({length:2**m},(_,e)=>(f>>(u*2**m+e))&1));
  check(F,Q);
 }
}
let seed=918273;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed;}
for(let t=0;t<500;t++){
 const n=4+(t%3),Q=Array.from({length:n},()=>((rand()>>>16)&1)?"E":"A"),m=Q.filter(q=>q==="E").length,U=n-m;
 const F=Array.from({length:2**U},()=>Array.from({length:2**m},()=> (rand()>>>16)&1));
 check(F,Q,false);
}
for(let m=1;m<=8;m++){
 const eq=Array.from({length:2**m},(_,u)=>Array.from({length:2**m},(_,e)=>+(e===u)));
 if(leaves(eq,m).length!==2**m)throw Error("equality partition");
 const sparse=[Array.from({length:2**m},(_,e)=>+(e!==0)),Array.from({length:2**m},(_,e)=>+(e===0))];
 if(leaves(sparse,m).length!==m+1)throw Error("sparse partition");
 controls+=2;
}
console.log(JSON.stringify({games,falseGames,bankChecks,expChecks,controls,discrepancies:0}));