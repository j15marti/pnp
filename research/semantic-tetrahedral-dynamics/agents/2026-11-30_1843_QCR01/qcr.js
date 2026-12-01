// QCR-1: exact GF(2) quadratic constraint rank / signed-sum audit.
"use strict";
const crypto=require("crypto");
const range=n=>Array.from({length:n},(_,i)=>i);
const bit=i=>1n<<BigInt(i);
const high=x=>x.toString(2).length-1;
function parity(x){let p=0;while(x){p^=1;x&=x-1n}return p}
function rref(rows){
 const p=new Map();
 for(let x of rows){while(x){let k=high(x);if(p.has(k))x^=p.get(k);else{p.set(k,x);break}}}
 const ks=[...p.keys()].sort((a,b)=>a-b);
 for(let i=0;i<ks.length;i++)for(let j=i+1;j<ks.length;j++)if(p.get(ks[j])&bit(ks[i]))p.set(ks[j],p.get(ks[j])^p.get(ks[i]));
 return p;
}
// Affine form bit 0 constant, bit i+1 coordinate i.
function affine(n,rows){
 const p=rref(rows);if(p.has(0))return null;
 const free=range(n).filter(i=>!p.has(i+1)),pos=new Map(free.map((i,j)=>[i,j]));
 const forms=range(n).map(i=>{if(pos.has(i))return bit(pos.get(i)+1);const a=p.get(i+1);let f=a&1n;for(const j of free)if(a&bit(j+1))f|=bit(pos.get(j)+1);return f});
 return {r:free.length,forms};
}
function model(r){
 const pairs=[],idx=Array.from({length:r},()=>Array(r).fill(-1));
 for(let i=0;i<r;i++)for(let j=i+1;j<r;j++){idx[i][j]=idx[j][i]=r+1+pairs.length;pairs.push([i,j])}
 const linear=(bit(r+1)-1n);
 function prod(a,b){let q=0n;for(let i=0;i<=r;i++)if(a&bit(i))for(let j=0;j<=r;j++)if(b&bit(j)){
   let k=i===0?j:j===0||i===j?i:idx[i-1][j-1];q^=bit(k)
 }return q}
 function evalQ(q,x){let v=parity(q&linear&x);for(let k=0;k<pairs.length;k++)if(q&bit(r+1+k)){const [i,j]=pairs[k];if((x&bit(i+1))&&(x&bit(j+1)))v^=1}return v}
 function sum(q){
   // Sum over all r variables; eliminate paired variables, retaining inactive zero coefficients.
   let n=r,factor=1n;
   while(q&~linear){
     const k=high(q)-r-1,[i,j]=pairs[k];let L=0n,M=0n,R=q;
     if(q&bit(i+1)){L^=1n;R^=bit(i+1)}if(q&bit(j+1)){M^=1n;R^=bit(j+1)}
     for(let t=0;t<pairs.length;t++)if(q&bit(r+1+t)){
       const [a,b]=pairs[t];if(a===i||b===i||a===j||b===j){
         R^=bit(r+1+t);if(t===k)continue;
         if(a===i||b===i)L^=bit((a===i?b:a)+1);else M^=bit((a===j?b:a)+1);
       }
     }
     q=R^prod(L,M);n-=2;factor*=2n;
   }
   if(q&~1n)return 0n;
   return (q&1n?-1n:1n)*factor*bit(n)
 }
 return {r,pairs,idx,linear,prod,evalQ,sum};
}
function native(C){
 const n=C.length,clauses=range(n).map(()=>[]);
 C.forEach((cs,i)=>cs.forEach(c=>clauses[c].push(i)));
 if(C.some(cs=>cs.length!==3||new Set(cs).size!==3)||clauses.some(cs=>cs.length!==3))throw Error("not simple cubic incidence");
 const rows=clauses.map(cs=>cs.reduce((a,i)=>a^bit(i+1),1n));
 let X=affine(n,rows);if(!X)throw Error("parity inconsistent");
 const initial=X.r;let rounds=0,derived=0;
 while(true){
   const M=model(X.r);
   const eq=clauses.map(cs=>M.prod(X.forms[cs[0]],X.forms[cs[1]])); // parity fixes third; first two both 1 iff all 1.
   const B=rref(eq),L=[...B].filter(([k])=>k<=X.r).map(([,v])=>v);
   if(!L.length)return {initial,rounds,derived,X,M,Q:[...B.values()]};
   const Y=affine(X.r,L);if(!Y)return {initial,rounds,derived,contradiction:true};
   if(Y.r>=X.r)throw Error("no progress");
   derived+=X.r-Y.r;rounds++;
   X={r:Y.r,forms:X.forms.map(f=>{let a=f&1n;for(let i=0;i<Y.forms.length;i++)if(f&bit(i+1))a^=Y.forms[i];return a})};
 }
}
function countFourier(M,Q){
 let total=0n;
 // Gray order, streaming with one current quadratic.
 let q=0n;
 for(let t=0;t<2**Q.length;t++){if(t){let k=0,z=t;while(z%2===0){k++;z/=2}q^=Q[k]}total+=M.sum(q)}
 if(total%bit(Q.length)!==0n||total<0n)throw Error("bad Fourier count");
 return total/bit(Q.length)
}
function brute(M,Q){let c=0n;for(let t=0;t<2**M.r;t++)if(Q.every(q=>!M.evalQ(q,2n*BigInt(t)+1n)))c++;return c}
function reference(C){
 const n=C.length,by=range(n).map(()=>[]);C.forEach((cs,v)=>cs.forEach(c=>by[c].push(v)));
 let calls=0;
 function go(U){calls++;if(!U)return 1n;
   let best=null;
   for(let c=0;c<n;c++)if(U&bit(c)){
     let list=by[c].filter(v=>C[v].every(d=>U&bit(d)));if(best===null||list.length<best.length)best=list;if(!list.length)return 0n;
   }
   let ans=0n;for(let v of best)ans+=go(U^C[v].reduce((m,c)=>m|bit(c),0n));return ans;
 }
 const count=go(bit(n)-1n);return {count:String(count),calls};
}
function prism(n){return range(n).map(i=>[(i+n-1)%n,i,(i+1)%n].sort((a,b)=>a-b))}
function grid(r){const C=range(24*r*r).map(i=>prism(24)[i%24].map(j=>j+24*Math.floor(i/24)));function swap(a,i,b,j){const x=24*a+i,y=24*b+j,u=24*a+(i+1)%24,v=24*b+(j+1)%24;C[x]=C[x].map(c=>c===u?v:c).sort((a,b)=>a-b);C[y]=C[y].map(c=>c===v?u:c).sort((a,b)=>a-b)}for(let i=0;i<r;i++)for(let j=0;j<r;j++){const k=i*r+j;if(i+1<r)swap(k,14,k+r,2);if(j+1<r)swap(k,8,k+1,20)}return C}
function audit(peer){
 let seed=20261130;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed}
 let checked=0, systems=0;
 for(let r=0;r<=9;r++){let M=model(r);for(let t=0;t<100;t++){
   let q=0n;for(let i=0;i<r+1+M.pairs.length;i++)if((rand()>>>16)&1)q^=bit(i);
   let b=0n;for(let j=0;j<2**r;j++)b+=M.evalQ(q,2n*BigInt(j)+1n)?-1n:1n;
   if(b!==M.sum(q))throw Error("Gauss mismatch");checked++;
   const Q=rref(range(1+t%5).map(()=>{let a=0n;for(let i=0;i<r+1+M.pairs.length;i++)if((rand()>>>16)&1)a^=bit(i);return a}));
   const qs=[...Q.values()];if(countFourier(M,qs)!==brute(M,qs))throw Error("system mismatch");systems++;
 }}
 const families=[...[6,12,18,24,48,96].map(n=>({id:"prism-"+n,C:prism(n)})),...[2,3,4,5].map(r=>({id:"grid-"+r,C:grid(r)})),...peer.map(x=>({id:"peer-UNSAT-"+x.n,C:x.C}))],out=[];
 for(const {id,C} of families){
   const B=native(C),raw=JSON.stringify({n:C.length,C}),row={id,n:C.length,N:8*Buffer.byteLength(raw),sha256:crypto.createHash("sha256").update(raw).digest("hex"),initial:B.initial,rounds:B.rounds,derived:B.derived};
   if(B.contradiction){row.count="0";row.method="linear contradiction"}
   else{row.r=B.X.r;row.q=B.Q.length;
     if(row.q<=14){row.count=String(countFourier(B.M,B.Q));row.method="Fourier";row.terms=2**row.q}
     if(row.r<=16){let v=String(brute(B.M,B.Q));if(row.count!==undefined&&v!==row.count)throw Error("native mismatch");row.brute=v;if(row.count===undefined){row.count=v;row.method="primal"}}
   }
   if(C.length<=30){row.ref=reference(C);if(row.count!==row.ref.count)throw Error("exact cover mismatch")}
   out.push(row)
 }
 return {seed:20261130,quadraticChecks:checked,systemChecks:systems,out}
}
module.exports={audit,native,model,countFourier,brute,reference};
if(require.main===module){
 const peer=require("./qcr_peer.json");
 console.log(JSON.stringify(audit(peer),null,2))
}