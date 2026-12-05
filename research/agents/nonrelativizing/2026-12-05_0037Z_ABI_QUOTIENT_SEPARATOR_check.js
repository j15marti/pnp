// ABI-QSR-1/2 finite controls; exhaustive spans and kernel enumeration are TEST ONLY.
const run = function run(){
let seed=0x9e3779b9;function rand(n){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n}
const assert=(v,msg)=>{if(!v)throw Error(msg)};
function pop(x){let k=0;while(x){x&=x-1;k++}return k}
const dot=(a,b)=>pop(a&b)&1;
function basis(xs){const piv=[];for(let x of xs){for(let i=30;i>=0;i--)if((x>>>i)&1){if(piv[i])x^=piv[i];else{piv[i]=x;break}}}return piv.filter(Boolean)}
function span(bs){let a=[0];for(const b of bs)a=a.concat(a.map(x=>x^b));return a}
function inter(a,b){const t=new Set(span(b));return basis(span(a).filter(x=>t.has(x)))}
function label(bs,z){return bs.reduce((v,b,i)=>v|(dot(b,z)<<i),0)}
function coords(bs){let d=new Map([[0,0]]);bs.forEach((b,i)=>{for(const [x,y] of Array.from(d))d.set(x^b,y|(1<<i))});return d}
let cases=0,cutChecks=0,tableChecks=0,joinChecks=0,sat=0,strict=0,maxGap=0,prismChecks=0;
function check(n,clauses,allCuts,tag){
 const m=clauses.length,full=(1<<n)-1,all=(1<<m)-1;
 const rows=clauses.map(c=>c.reduce((a,v)=>a|(1<<v),0)),r=basis(rows).length;
 const ker=basis(Array.from({length:1<<n},(_,i)=>i).filter(x=>rows.every(a=>!dot(a,x))));
 assert(ker.length===n-r,"kernel rank");
 const normals=Array.from({length:n},(_,j)=>label(ker,1<<j));
 const zN=1<<ker.length;
 const U=mask=>basis(clauses.flatMap((c,i)=>mask&(1<<i)?c.map(j=>normals[j]):[]));
 const vars=mask=>rows.reduce((s,x,i)=>mask&(1<<i)?s|x:s,0);
 const B=mask=>inter(U(mask),U(all^mask));
 const good=(z,mask)=>clauses.every((c,i)=>!(mask&(1<<i))||c.reduce((s,j)=>s+1-dot(normals[j],z),0)===1);
 function cut(mask){const shared=vars(mask)&vars(all^mask);const k=B(mask).length;const formula=pop(shared)-r+basis(rows.map(a=>a&(full^shared))).length;const direct=basis(normals.filter((_,j)=>shared&(1<<j))).length;assert(k===formula&&k===direct,"cut rank");cutChecks++;if(k<pop(shared)){strict++;maxGap=Math.max(maxGap,pop(shared)-k)}}
 if(allCuts)for(let a=0;a<=all;a++)cut(a);else for(let a=0;a<64;a++)cut(rand(all+1));
 function node(ids){
  const mask=ids.reduce((s,i)=>s|(1<<i),0),bs=B(mask),expected=new Set();
  for(let z=0;z<zN;z++)if(good(z,mask))expected.add(label(bs,z));
  let got=new Set();
  if(ids.length===1){
   const ub=U(mask),dic=coords(ub);
   for(let y=0;y<(1<<ub.length);y++){
    if(clauses[ids[0]].reduce((s,j)=>s+1-dot(dic.get(normals[j]),y),0)===1)got.add(bs.reduce((s,v,i)=>s|(dot(dic.get(v),y)<<i),0))
   }
  }else{
   const shuffled=ids.slice();for(let i=shuffled.length-1;i>0;i--){const j=rand(i+1);[shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]]}
   const k=1+rand(ids.length-1),L=node(shuffled.slice(0,k)),R=node(shuffled.slice(k));
   const I=inter(U(L.mask),U(R.mask)),LD=coords(L.bs),RD=coords(R.bs),SUM=new Map();
   for(const [a,ia] of LD)for(const [b,ib] of RD)SUM.set(a^b,[ia,ib]);
   for(const v of bs)assert(SUM.has(v),"parent boundary inclusion");
   for(const v of I)assert(LD.has(v)&&RD.has(v),"child common boundary");
   for(const a of L.got)for(const b of R.got){joinChecks++;if(I.some(v=>dot(LD.get(v),a)!==dot(RD.get(v),b)))continue;
    let p=0;bs.forEach((v,i)=>{const [x,y]=SUM.get(v);p|=(dot(x,a)^dot(y,b))<<i});got.add(p)
   }
  }
  assert(got.size===expected.size&&[...got].every(x=>expected.has(x)),"table mismatch");tableChecks++;return {mask,bs,got}
 }
 const root=node(Array.from({length:m},(_,i)=>i));const brute=Array.from({length:1<<n},(_,x)=>x).some(x=>rows.every(a=>pop(a&x)===1));
 assert(root.got.has(0)===brute,"root SAT");cases++;sat+=+brute;
 if(tag==="prism"){let mask=0;for(let i=0;i<m;i+=2)mask|=1<<i;assert(pop(vars(mask)&vars(all^mask))===n,"prism full physical frontier");assert(B(mask).length===(n%3===0?2:0),"prism quotient rank");prismChecks++}
}
for(let i=0;i<600;i++){const n=3+rand(6),m=1+rand(8);let c=[];for(let j=0;j<m;j++){let a=new Set();while(a.size<3)a.add(rand(n));c.push([...a])}check(n,c,true,"random")}
for(const n of [4,6,8,10,12]){const c=Array.from({length:n},(_,i)=>[(i+n-1)%n,i,(i+1)%n]);check(n,c,n<=8,"prism")}
return {cases,cutChecks,tableChecks,joinChecks,sat,strict,maxGap,prismChecks,discrepancies:0}
};
console.log(JSON.stringify(run(),null,2));
