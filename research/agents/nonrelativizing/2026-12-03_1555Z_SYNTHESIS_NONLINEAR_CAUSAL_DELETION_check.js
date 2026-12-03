// NCD-1: exhaustive truth tables, independent QBF recursion, seeded controls.
"use strict";
let models=0,contexts=0,safe=0,unsafe=0,anfChecks=0,seed=0x23ad531;
function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n;}
const bit=(a,i)=>(a>>i)&1;
function check(types,r,cols,table){
 const m=types.length, full=1<<m, Y=[],X=[],V=[],rho=[],coreA=[];
 for(let i=0;i<m;i++){let t=types[i];if(t===2)Y.push(i);else V.push(i);if(t<2)X.push(i);if(t===1||t===3)rho[i]=i+1;else if(t===0)rho[i]=coreA.length?coreA[coreA.length-1]+1:0;if(t===1)coreA.push(i);}
 function f(a){let j=0;for(let i=0;i<V.length;i++)j|=bit(a,V[i])<<i;return table[j];}
 function span(t){let s=new Set([0]);for(let y of Y)if(y+1>t)for(let a of [...s])s.add(a^cols[y]);return s;}
 let S=Array.from({length:m+1},(_,i)=>span(i));
 let pred=true;
 for(let a=0;a<full;a++){if(!S[0].has(f(a)))pred=false;for(let v of V)if(!S[rho[v]].has(f(a)^f(a^(1<<v))))pred=false;}
 let coeff=table.slice();
 for(let i=0;i<V.length;i++)for(let j=0;j<coeff.length;j++)if(bit(j,i))coeff[j]^=coeff[j^(1<<i)];
 let poly=true;
 for(let j=0;j<coeff.length;j++){let t=0;for(let i=0;i<V.length;i++)if(bit(j,i))t=Math.max(t,rho[V[i]]);if(!S[t].has(coeff[j]))poly=false;anfChecks++;}
 if(poly!==pred)throw Error("ANF discrepancy");
 function coreIndex(a){let j=0;for(let i=0;i<X.length;i++)j|=bit(a,X[i])<<i;return j;}
 function qbf(i,a,H,withModule){
  if(i===m){if(!bit(H,coreIndex(a)))return false;if(!withModule)return true;let lhs=0;for(let y of Y)if(bit(a,y))lhs^=cols[y];return lhs===f(a);}
  const u=types[i]===1||types[i]===3;
  const z=qbf(i+1,a,H,withModule),o=qbf(i+1,a|(1<<i),H,withModule);
  return u?(z&&o):(z||o);
 }
 let actual=true;
 const total=1<<(1<<X.length);
 for(let H=0;H<total;H++){contexts++;if(qbf(0,0,H,true)!==qbf(0,0,H,false))actual=false;}
 if(pred!==actual)throw Error(JSON.stringify({types,cols,table,pred,actual}));models++;if(pred)safe++;else unsafe++;
}
for(let m=1;m<=3;m++)for(let t=0;t<4**m;t++){
 let types=Array.from({length:m},(_,i)=>(t>>(2*i))&3),Y=types.filter(t=>t===2).length,V=m-Y;
 for(let col=0;col<(1<<Y);col++){let j=0,cols=types.map(t=>t===2?bit(col,j++):0);
 for(let f=0;f<(1<<(1<<V));f++)check(types,1,cols,Array.from({length:1<<V},(_,i)=>bit(f,i)));}
}
for(let i=0;i<500;i++){
 let types=Array.from({length:4},()=>rnd(4));if(!types.includes(2))types[rnd(4)]=2;
 let V=types.filter(t=>t!==2).length;
 check(types,2,types.map(t=>t===2?rnd(4):0),Array.from({length:1<<V},()=>rnd(4)));
}
console.log(JSON.stringify({models,contexts,safe,unsafe,anfChecks,discrepancies:0}));
