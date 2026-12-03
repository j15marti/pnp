"use strict";
// Small exact mask-based checker; not a physical low-space implementation.
console.log(JSON.stringify((function checker(){
const parity=x=>{let p=0;while(x){x&=x-1;p^=1;}return p;};
const bit=(x,i)=>(x>>>i)&1;
function add(basis,mask,rhs){
 for(let j=basis.length-1;j>=0;j--)if(bit(mask,j)){
  if(!basis[j]){basis[j]=[mask,rhs];return 1;}
  mask^=basis[j][0];rhs^=basis[j][1];
 }
 return rhs?-1:0;
}
function solve(H,B,c,Q,P){
 const n=Q.length,selected=[];
 function restrict(row){return selected.reduce((a,i,j)=>a|(bit(row,i)<<j),0);}
 for(let i=n-1;i>=0;i--){
  const system=Array(selected.length).fill(null);
  let dependent=true;
  for(const row of H.concat(B)){if(add(system,restrict(row),bit(row,i))===-1){dependent=false;break;}}
  if(!dependent)selected.push(i);
 }
 selected.reverse();
 const d=selected.length,aff=Array(d).fill(null);
 for(let i=0;i<H.length;i++)if(add(aff,restrict(H[i]),bit(c,i))===-1)return {value:false,d,q:0,leaves:0};
 const q=d-aff.filter(Boolean).length;
 for(let j=0;j<d;j++)if(aff[j]&&!Q[selected[j]])return {value:false,d,q,leaves:0};
 let leaves=0;
 function rec(j,x){
  if(j===d){leaves++;let z=0;for(let i=0;i<B.length;i++)z|=parity(restrict(B[i])&x)<<i;return Boolean(P[z]);}
  if(aff[j]){const [row,rhs]=aff[j];return rec(j+1,x|((rhs^parity(row&x))<<j));}
  const a=rec(j+1,x),b=rec(j+1,x|(1<<j));
  return Q[selected[j]]?(a||b):(a&&b);
 }
 return {value:rec(0,0),d,q,leaves};
}
function brute(H,B,c,Q,P){
 function rec(i,x){
  if(i===Q.length){for(let j=0;j<H.length;j++)if(parity(H[j]&x)!==bit(c,j))return false;
   let z=0;for(let j=0;j<B.length;j++)z|=parity(B[j]&x)<<j;return Boolean(P[z]);}
  const a=rec(i+1,x),b=rec(i+1,x|(1<<i));return Q[i]?(a||b):(a&&b);
 }
 return rec(0,0);
}
function rank(rows,n){const a=Array(n).fill(null);for(const row of rows)add(a,row,0);return a.filter(Boolean).length;}
let exhaustive=0,random=0,rankChecks=0,leafChecks=0,maxD=0,maxQ=0,early=0;
function check(H,B,c,Q,P,kind){
 const r=solve(H,B,c,Q,P),v=brute(H,B,c,Q,P);
 if(r.value!==v||r.d!==rank(H.concat(B),Q.length))throw Error(JSON.stringify({H,B,c,Q,P,r,v}));
 rankChecks++;if(r.leaves){if(r.q!==r.d-rank(H,Q.length)||r.leaves!==2**r.q)throw Error("rank/leaf");leafChecks++;}else early++;
 maxD=Math.max(maxD,r.d);maxQ=Math.max(maxQ,r.q);if(kind===0)exhaustive++;else random++;
}
for(const [n,r,b] of [[3,1,1],[3,0,2],[2,2,2],[2,1,0]]){
 const rowCount=r+b;
 for(let mask=0;mask<2**(n*rowCount);mask++){
  const rows=Array.from({length:rowCount},(_,i)=>(mask>>>(i*n))&((1<<n)-1));
  for(let c=0;c<2**r;c++)for(let qm=0;qm<2**n;qm++)for(let pm=0;pm<2**(2**b);pm++){
   check(rows.slice(0,r),rows.slice(r),c,Array.from({length:n},(_,i)=>bit(qm,i)),Array.from({length:2**b},(_,i)=>bit(pm,i)),0);
  }
 }
}
let seed=0xc612030a;function rng(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0;}
for(let i=0;i<5000;i++){
 const n=1+rng()%9,r=rng()%6,b=rng()%6;
 const H=Array.from({length:r},()=>rng()%(1<<n)),B=Array.from({length:b},()=>rng()%(1<<n));
 check(H,B,rng()%(1<<r),Array.from({length:n},()=>rng()%2),Array.from({length:2**b},()=>rng()%2),1);
}
return {exhaustive,random,rankChecks,leafChecks,early,maxD,maxQ,discrepancies:0};
})(),null,2));
