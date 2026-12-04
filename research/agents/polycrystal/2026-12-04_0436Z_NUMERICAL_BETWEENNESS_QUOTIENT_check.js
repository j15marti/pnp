// NBT-1, exact finite checks, node >=18, no dependencies.
// Run: node this_file.js
const assert=(v,msg)=>{if(!v)throw Error(msg)};
const B=(a,q,b)=>Number(!(q>a||q>b))+Number(!(q<a||q<b));
let local=0,clauseTests=0,partialTests=0,fullTests=0;
for(let l=1;l<=5;l++)for(let r=1;r<=5;r++)for(let a=1;a<=5;a++)for(let b=1;b<=5;b++)for(let q=1;q<=5;q++){
 const e=B(l,q,r)+B(a,q,b)+B(l,q,b);
 assert(e!==0||((l<r&&a<b)||(l>r&&a>b)),"gadget soundness");
 if(e===0)assert(Math.abs(a-b)>=2&&Math.abs(l-r)>=2,"separation");
 local++;
}
const cost=(l,r,a,b)=>Math.min(...[1,2,3,4,5].map(q=>B(l,q,r)+B(a,q,b)+B(l,q,b)));
for(let mask=0;mask<8;mask++){
 let best=18;
 for(let a=1;a<=5;a++)for(let b=1;b<=5;b++)for(let c=1;c<=5;c++){
 const p=[a,b,c],e=p.reduce((s,v,i)=>s+cost(mask>>i&1?1:5,mask>>i&1?5:1,v,p[(i+1)%3]),0);
 best=Math.min(best,e);
 }
 assert(best===Number(mask===0||mask===7),"clause optimum");clauseTests++;
}
function graph(n,F,p){
 let V=2*n+6*F.length, E=[];
 const path=(u,q,v,t)=>{if(t)E.push([u,q],[q,v]);else E.push([v,q],[q,u]);};
 for(let j=0;j<F.length;j++)for(let i=0;i<3;i++){
  const lit=F[j][i],v=Math.abs(lit)-1;if(p[v]<0)continue;
  const t=Number(Boolean(p[v])===(lit>0)),l=2*v+Number(lit<0),r=2*v+Number(lit>0),a=2*n+6*j+i,b=2*n+6*j+(i+1)%3,q=2*n+6*j+3+i;
  path(l,q,r,t);path(a,q,b,t); // B(l,q,b) already implied by these directed paths
  // derived strict comparisons:
  if(t)E.push([l,r],[a,b],[l,b]);else E.push([r,l],[b,a],[b,l]);
 }
 return {V,E};
}
function height({V,E}){
 const adj=Array.from({length:V},()=>[]),d=Array(V).fill(0),h=Array(V).fill(1),Q=[];
 for(const [u,v] of E){adj[u].push(v);d[v]++;}
 for(let u=0;u<V;u++)if(!d[u])Q.push(u);
 for(let i=0;i<Q.length;i++){let u=Q[i];for(const v of adj[u]){h[v]=Math.max(h[v],h[u]+1);if(--d[v]===0)Q.push(v);}}
 return Q.length===V?Math.max(...h):Infinity;
}
const bad=(F,p)=>F.some(C=>C.every(l=>p[Math.abs(l)-1]>=0)&&new Set(C.map(l=>Number(Boolean(p[Math.abs(l)-1])===(l>0)))).size===1);
let seed=71232;const rnd=(n)=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;};
function check(n,F){
 let any=false;
 for(let k=0;k<3**n;k++){
 let z=k,p=[];for(let i=0;i<n;i++){p.push(z%3-1);z=Math.floor(z/3);}
 const h=height(graph(n,F,p)),b=bad(F,p);
 assert((h===Infinity)===b,"partial path/cycle equivalence");
 if(!b)assert(h<=5,"height five");
 if(p.every(v=>v>=0)){fullTests++;if(!b){any=true;if(F.length)assert(h===5,"height exact");}}
 partialTests++;
 }
 return any;
}
let sat=0,unsat=0;
for(let i=0;i<120;i++){
 const n=3+i%4,F=[];
 for(let j=0;j<1+rnd(15);j++){let v=[];while(v.length<3){const k=1+rnd(n);if(!v.some(x=>Math.abs(x)===k))v.push(rnd(2)?k:-k);}F.push(v);}
 if(check(n,F))sat++;else unsat++;
}
// Four sign patterns modulo global complement: no assignment satisfies all.
const U=[[1,2,3],[1,2,-3],[1,-2,3],[1,-2,-3]];
assert(!check(3,U),"explicit UNSAT");
console.log(JSON.stringify({local,clauseTests,partialTests,fullTests,sat,unsat,explicitUnsat:1,discrepancies:0}));
