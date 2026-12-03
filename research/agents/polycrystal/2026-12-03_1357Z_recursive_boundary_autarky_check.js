"use strict";
// Finite tests of a boundary-universal matching autarky (seeded).
function run(){
 const assert=(p,m)=>{if(!p)throw Error(m)},pop=x=>{let c=0;while(x){c+=x&1;x>>>=1}return c};
 function kernel(n,C,B){
   const adj=C.map(c=>[...new Set(c.lits.map(l=>Math.abs(l)-1))].filter(v=>!(B>>v&1)));
   const mate=Array(n).fill(-1),cm=Array(C.length).fill(-1);
   function augment(i,seen){for(const v of adj[i])if(!seen[v]){seen[v]=true;const j=mate[v];if(j<0||augment(j,seen)){mate[v]=i;cm[i]=v;return true;}}return false;}
   for(let i=0;i<C.length;i++)augment(i,Array(n).fill(false));
   const J=Array(C.length).fill(false),U=Array(n).fill(false),q=[];
   for(let i=0;i<C.length;i++)if(cm[i]<0){J[i]=true;q.push(i);}
   for(let k=0;k<q.length;k++)for(const v of adj[q[k]])if(!U[v]){U[v]=true;const j=mate[v];assert(j>=0,"augmenting path");if(!J[j]){J[j]=true;q.push(j);}}
   const jb=J.reduce((s,x,i)=>s|(x?1<<i:0),0),ub=U.reduce((s,x,i)=>s|(x?1<<i:0),0);
   assert(pop(jb)-pop(ub)===cm.filter(v=>v<0).length,"deficiency");
   return {J,jb,ub,cm,d:pop(jb)-pop(ub)};
 }
 const energy=(C,a)=>C.reduce((v,c)=>v+c.w*(+!c.lits.some(l=>Boolean(a>>(Math.abs(l)-1)&1)===(l>0))),0);
 let seed=152082;function rand(n){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n;}
 let fixtures=0,subsets=0,retainedAssignments=0,sourceEvaluations=0,reconstructions=0,nontrivial=0;
 for(let t=0;t<600;t++){
   const n=1+rand(8),m=rand(10),B=rand(1<<n),C=[];
   for(let i=0;i<m;i++){const vars=[];let w=rand(Math.min(n,3)+1);while(vars.length<w){const v=1+rand(n);if(!vars.includes(v))vars.push(v);}C.push({lits:vars.map(v=>rand(2)?v:-v),w:rand(11)});}
   const k=kernel(n,C,B);let max=-Infinity,inter=(1<<m)-1;
   for(let s=0;s<1<<m;s++){let V=0;for(let i=0;i<m;i++)if(s>>i&1)for(const l of C[i].lits)V|=1<<(Math.abs(l)-1);let d=pop(s)-pop(V&~B);if(d>max){max=d;inter=s}else if(d===max)inter&=s;subsets++}
   assert(max===k.d&&inter===k.jb,"canonical max deficiency");
   const R=B|k.ub,J=C.filter((_,i)=>k.J[i]),mins=new Map();
   for(let a=0;a<1<<n;a++){const r=a&R,e=energy(C,a);mins.set(r,Math.min(mins.get(r)??Infinity,e));sourceEvaluations++}
   for(const [r,e] of mins){assert(e===energy(J,r),"pointwise minimum");retainedAssignments++;let s=r;
      for(let i=0;i<m;i++)if(!k.J[i]){const v=k.cm[i];assert(v>=0&&!(R>>v&1),"outside matching");const l=C[i].lits.find(l=>Math.abs(l)===v+1);if(l>0)s|=1<<v;else s&=~(1<<v);}
      assert((s&R)===r&&energy(C,s)===e,"witness");reconstructions++;
   }
   if(k.jb!==((1<<m)-1))nontrivial++;fixtures++;
 }
 let balanced=0;
 for(const n of [3,6,9,12]){
  let C=[];for(let r=0;r<4;r++){const v=Array.from({length:n},(_,i)=>i+1);for(let j=n-1;j>0;j--){const k=rand(j+1);[v[k],v[j]]=[v[j],v[k]];}for(let i=0;i<n;i+=3)C.push({lits:v.slice(i,i+3).map(x=>r<2?x:-x),w:1});}
  for(let B=0;B<1<<n;B++){const k=kernel(n,C,B);assert(k.J.every(Boolean),"balanced full kernel");balanced++;}
 }
 return {fixtures,subsets,retainedAssignments,sourceEvaluations,reconstructions,nontrivial,balanced,discrepancies:0};
}
console.log(JSON.stringify(run(),null,2));
