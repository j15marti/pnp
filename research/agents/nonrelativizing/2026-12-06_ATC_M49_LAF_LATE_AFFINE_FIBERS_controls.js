// ATC-M49-LAF additional controls: nonlinear fibers, late challenge, isolation bank
"use strict";
let checks=0;
function ck(x,msg){checks++;if(!x)throw Error(msg);}
function parity(x){let v=0;while(x){v^=1;x&=x-1;}return v;}
const F=[...new Set([...Array.from({length:8},(_,i)=>i),...Array.from({length:8},(_,i)=>i<<3),9,10])];
ck(F.length===17,"fiber size");
let differences=new Set();for(const a of F)for(const b of F)differences.add(a^b);
ck(differences.size===64,"difference cover");
for(let d=1;d<64;d++){
 let pairs=new Set(F.map(x=>Math.min(x,x^d)));
 ck(pairs.size<=16,"every rank-five quotient");
}
let frontierCases=0;
for(let m=1;m<=20;m++)for(let k=1;k<=m;k++)for(let r=0;r<k;r++){
 let c=(2**(m-k)-1)/(2**m-1);
 let upper=(1-c)/(2**(-r)-c);
 ck(upper<2**(r+1),"strict fiber bound");
 for(let s=0;s<=m;s++)for(let q=0;q<=m;q++)if(s+q+r<m){ck(2**(s+q)*upper<2**m,"global exact integer threshold");frontierCases++;}
}
let seed=20261205;
function rng(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
let isolationCases=0;
for(let trial=0;trial<100;trial++){
 let m=5,N=1<<m,r=2,t=r+2;let perm=Array.from({length:N},(_,i)=>i);
 for(let i=N-1;i>0;i--){let j=Math.floor(rng()*(i+1));[perm[i],perm[j]]=[perm[j],perm[i]];}
 let cells=[];for(let i=0;i<N;){let size=1+Math.floor(rng()*7);cells.push(perm.slice(i,i+size));i+=size;}
 let bank=[];
 for(let attempt=0;attempt<200;attempt++){
 let rows=Array.from({length:t},()=>Math.floor(rng()*N));
 bank.push(rows);
 let hash=x=>rows.reduce((v,a,j)=>v|(parity(x&a)<<j),0);
 if(cells.every(F=>F.every(x=>bank.some(rows=>{let h=y=>rows.reduce((v,a,j)=>v|(parity(y&a)<<j),0);return F.filter(y=>h(x)===h(y)).length===1;}))))break;
 }
 for(const F of cells)for(const x of F){ck(bank.some(rows=>{let h=y=>rows.reduce((v,a,j)=>v|(parity(y&a)<<j),0);return F.filter(y=>h(x)===h(y)).length===1;}),"isolated");isolationCases++;}
}
console.log(JSON.stringify({checks,frontierCases,isolationCases,example:F}));
