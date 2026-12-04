"use strict";
function check(){
const assert=(b,m)=>{if(!b)throw Error(m||"assert")};
const norm=c=>[...new Set(c)].sort((a,b)=>a-b);
const eq=(a,b)=>JSON.stringify(norm(a))===JSON.stringify(norm(b));
const lit=(l,A)=>l>0?A.get(l):!A.get(-l);
function run(vs,edges,charge){
 const E=edges.length, F=[], rows=[];
 for(let i=0;i<vs;i++){
  const row=edges.map((e,j)=>e.includes(i)?j+1:0).filter(Boolean);assert(row.length===3,"cubic");
  rows.push(row);
  for(let a=0;a<8;a++){let par=0;const C=row.map((x,k)=>{const b=(a>>k)&1;par^=b;return b?-x:x});if(par!==charge[i])F.push(C)}
 }
 let next=E;const fresh=()=>++next;
 const u=fresh(), gates=F.map(()=>fresh()), K=[];
 for(let j=0;j<F.length;j++){K.push([-gates[j],...F[j]]);for(const l of F[j])K.push([gates[j],-l])}
 let root=u;const andInputs=[];
 for(const g of gates){const z=fresh();K.push([-z,root],[-z,g],[z,-root,-g]);andInputs.push({z,a:root,b:g});root=z}
 K.push([root]);const inputMax=next;
 const rho=new Map();for(let i=E+1;i<=inputMax;i++)rho.set(i,true);
 const restrict=C=>C.some(l=>rho.has(Math.abs(l))&&lit(l,rho))?null:norm(C.filter(l=>!rho.has(Math.abs(l))));
 assert(JSON.stringify(K.map(restrict).filter(x=>x!==null))===JSON.stringify(F.map(norm)),"restriction");
 const P=[];const add=(C,t,a,b,p)=>{P.push({C:norm(C),t,a,b,p});return P.length-1};
 const idx=K.map(C=>add(C,"input"));const lookup=C=>{const j=K.findIndex(D=>eq(C,D));assert(j>=0);return idx[j]};
 const res=(i,j,p)=>{const a=P[i].C,b=P[j].C;assert(a.includes(p)&&b.includes(-p),"pivot");return add([...a.filter(x=>x!==p),...b.filter(x=>x!==-p)],"res",i,j,p)};
 const weaken=(i,C)=>{assert(P[i].C.every(l=>C.includes(l)));return eq(P[i].C,C)?i:add(C,"weak",i)};
 const baseIds=[];let unit=lookup([root]);
 for(let k=andInputs.length-1;k>=0;k--){const {z,a,b}=andInputs[k];assert(eq(P[unit].C,[z]));baseIds[k]=res(unit,lookup([-z,b]),z);unit=res(unit,lookup([-z,a]),z)}
 const Fids=F.map((C,j)=>res(baseIds[j],lookup([-gates[j],...C]),gates[j]));
 function entail(prem,T){
  T=norm(T);const vars=[...new Set([...T,...prem.flatMap(i=>P[i].C)].map(Math.abs))].sort((a,b)=>a-b);
  const A=new Map();for(const l of T){assert(!A.has(Math.abs(l)),"taut target");A.set(Math.abs(l),l<0)}
  const free=vars.filter(v=>!A.has(v));assert(free.length<=8,"local bound");
  function rec(k,extra){
   if(k===free.length){const id=prem.find(i=>P[i].C.every(l=>!lit(l,A)));assert(id!==undefined,"not entailed");return weaken(id,[...T,...extra]);}
   const v=free[k];A.set(v,false);const i=rec(k+1,[...extra,v]);A.set(v,true);const j=rec(k+1,[...extra,-v]);A.delete(v);return res(i,j,v)
  }return rec(0,[]);
 }
 let ext=0;
 function AND(a,b){const z=fresh();ext++;return {z,ids:[add([-z,a],"def",z,a,b),add([-z,b],"def",z,a,b),add([z,-a,-b],"def",z,a,b)]}}
 function xorClauses(z,a,b){const R=[];for(let A=0;A<2;A++)for(let B=0;B<2;B++)R.push([A?-a:a,B?-b:b,(A^B)?z:-z]);return R}
 function XOR(a,b){const t=AND(a,-b),u=AND(-a,b),v=AND(-t.z,-u.z);const z=-v.z;const prem=[...t.ids,...u.ids,...v.ids];return {z,ids:xorClauses(z,a,b).map(C=>entail(prem,C))}}
 const zero=AND(1,-1);let p=[zero.z], chain=[], seq=rows.flat();let init=entail(zero.ids,[-zero.z]);
 for(const x of seq){const z=XOR(p.at(-1),x);p.push(z.z);chain.push(z.ids)}
 let bit=0,prev=init,offset=0;
 for(let i=0;i<vs;i++){const end=offset+3;bit^=charge[i];prev=entail([prev,...Fids.slice(4*i,4*i+4),...chain.slice(offset,end).flat()], [bit?p[end]:-p[end]]);offset=end}
 assert(bit===1,"odd only");const odd=prev;
 let swaps=0;
 for(let i=1;i<seq.length;i++){let j=i;while(j>0&&seq[j-1]>seq[j]){
   const a=seq[j-1],b=seq[j], t=XOR(p[j-1],b);
   const rhs=xorClauses(p[j+1],t.z,a).map(C=>entail([...chain[j-1],...chain[j],...t.ids],C));
   p[j]=t.z;chain[j-1]=t.ids;chain[j]=rhs;seq[j-1]=b;seq[j]=a;swaps++;j--;
 }}
 prev=init;
 for(let i=0;i<seq.length;i+=2){assert(seq[i]===seq[i+1]);prev=entail([prev,...chain[i],...chain[i+1]],[-p[i+2]])}
 assert(eq(P[odd].C,[p.at(-1)]));const end=res(odd,prev,p.at(-1));assert(P[end].C.length===0);
 // Independent line-by-line replay; definition triple verified in sequence, fresh outputs checked.
 let max=inputMax, replay=0, defPending=null;
 for(let i=0;i<P.length;i++){
   const r=P[i];if(r.t==="def"){const [z,a,b]=[r.a,r.b,r.p];const clauses=[[-z,a],[-z,b],[z,-a,-b]];if(!defPending){assert(z===max+1&&Math.abs(a)<=max&&Math.abs(b)<=max,"fresh");max=z;defPending={z,a,b,k:0}}
    assert(defPending.z===z&&defPending.a===a&&defPending.b===b&&eq(r.C,clauses[defPending.k]),"def");if(++defPending.k===3)defPending=null;
   }else{assert(!defPending);if(r.t==="input")assert(K.some(C=>eq(C,r.C)));else if(r.t==="weak"){assert(r.a<i&&P[r.a].C.every(l=>r.C.includes(l)))}else{assert(r.t==="res"&&r.a<i&&r.b<i);const a=P[r.a].C,b=P[r.b].C;assert(a.includes(r.p)&&b.includes(-r.p)&&eq(r.C,[...a.filter(x=>x!==r.p),...b.filter(x=>x!==-r.p)]),"res replay")}}
   replay++;
 }
 assert(!defPending&&P.at(-1).C.length===0);
 return {vertices:vs,edges:E,clauses:F.length,miter:K.length,swaps,extensions:ext,proof_records:P.length,replayed:replay,exact_restriction:true};
}
const out=[];
const K4=[];for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)K4.push([i,j]);
out.push(run(4,K4,[1,0,0,0]));
for(const k of [3,4,6,10]){const E=[];for(let i=0;i<k;i++){E.push([i,(i+1)%k],[i+k,(i+1)%k+k],[i,i+k])}const q=Array(2*k).fill(0);q[0]=1;q[1]=1;q[2]=1;out.push(run(2*k,E,q))}
return out;
}
console.log(JSON.stringify(check(),null,2));
