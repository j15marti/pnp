// Finite enumerative checker; not a production compiler.
function main(){
const assert=(b,msg)=>{if(!b)throw Error(msg)};
const span=bs=>{let s=[0];for(const b of bs)s=s.concat(s.map(x=>x^b));return [...new Set(s)].sort((a,b)=>a-b)};
const basis=xs=>{let b=[];for(const x of xs)if(!span(b).includes(x))b.push(x);return b};
const inter=(a,b)=>a.filter(x=>b.includes(x));
const sum=(...ss)=>span(basis(ss.flat()));
const complement=(s,b)=>{let out=[];for(const x of s)if(!span([...b,...out]).includes(x))out.push(x);return out};
const same=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
const parity=x=>{let p=0;while(x){p^=1;x&=x-1}return p};
const coord=(bs,x)=>bs.reduce((s,b,i)=>s+(parity(b&x)<<i),0);
const walsh=arr=>{let a=arr.slice();for(let j=1;j<a.length;j*=2)for(let i=0;i<a.length;i+=2*j)for(let k=0;k<j;k++){let x=a[i+k],y=a[i+k+j];a[i+k]=x+y;a[i+k+j]=x-y}return a};
let seed=17323;const rand=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0};
let triples=0,comparisons=0,normalChecks=0,triangleCases=0;
function test(A,B,C,n){
const T=basis(inter(inter(A,B),C)),AB=complement(inter(A,B),T),AC=complement(inter(A,C),T),BC=complement(inter(B,C),T);
const TA=[],TB=[],TC=[];
for(const c of inter(C,sum(A,B)))if(!span([...T,...AC,...BC,...TC]).includes(c)){
const a=A.find(a=>B.includes(a^c));assert(a!==undefined,"no triangle lift");TA.push(a);TB.push(a^c);TC.push(c);
}
const X=[...T,...AB,...AC,...TA],Y=[...T,...AB,...BC,...TB],Z=[...T,...AC,...BC,...TC];
for(const [s,actual] of [[X,inter(A,sum(B,C))],[Y,inter(B,sum(A,C))],[Z,inter(C,sum(A,B))]]){assert(span(s).length===2**s.length&&same(span(s),actual),"bad basis");normalChecks++;}
const [nt,na,nb,nc,nd]=[T,AB,AC,BC,TA].map(s=>2**s.length);
if(nd>1)triangleCases++;
const f=Array.from({length:2**X.length},()=>rand()>>>31),g=Array.from({length:2**Y.length},()=>rand()>>>31);
const ix=(t,a,b,d)=>t+nt*(a+na*(b+nb*d)),iy=(t,a,c,d)=>t+nt*(a+na*(c+nc*d)),iz=(t,b,c,d)=>t+nt*(b+nb*(c+nc*d));
const slow=Array(2**Z.length).fill(0);
for(let x=0;x<2**n;x++)if(f[coord(X,x)]&&g[coord(Y,x)])slow[coord(Z,x)]=1;
const fast=Array(slow.length).fill(0);
for(let t=0;t<nt;t++){
const F=Array.from({length:na},(_,a)=>Array.from({length:nb},(_,b)=>walsh(Array.from({length:nd},(_,d)=>f[ix(t,a,b,d)]))));
const G=Array.from({length:na},(_,a)=>Array.from({length:nc},(_,c)=>walsh(Array.from({length:nd},(_,d)=>g[iy(t,a,c,d)]))));
for(let b=0;b<nb;b++)for(let c=0;c<nc;c++){
const H=Array.from({length:nd},(_,j)=>F.reduce((s,row,a)=>s+row[b][j]*G[a][c][j],0));
const out=walsh(H);
for(let d=0;d<nd;d++){assert(out[d]>=0&&out[d]%nd===0,"bad count");fast[iz(t,b,c,d)]=+(out[d]>0);}
}
}
for(let i=0;i<slow.length;i++){assert(slow[i]===fast[i],"bad join");comparisons++}triples++;
}
const subs=new Map();for(let mask=0;mask<128;mask++){let s=span(Array.from({length:7},(_,i)=>i+1).filter((_,i)=>mask>>i&1));subs.set(s.join(","),s)}
for(const A of subs.values())for(const B of subs.values())for(const C of subs.values())test(A,B,C,3);
for(let j=0;j<5000;j++){let n=4+j%3;const mk=()=>span(Array.from({length:rand()%(n+1)},()=>rand()%(1<<n)));test(mk(),mk(),mk(),n)}
return {subspaces3:subs.size,triples,normalChecks,comparisons,triangleCases,discrepancies:0}
}
console.log(JSON.stringify(main(),null,2));
