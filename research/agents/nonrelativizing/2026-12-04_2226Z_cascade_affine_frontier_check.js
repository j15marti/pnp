// AFR-1 finite checks; bit masks only for small instances, not production cost.
"use strict";
function bits(m){const out=[];for(let j=0;j<30;j++)if(m&(1<<j))out.push(1<<j);return out}
function subsets(m){let a=[0];for(const b of bits(m))a=a.concat(a.map(x=>x|b));return a}
function hull(S){if(!S.size)return new Set();const a=[...S], o=a[0], basis=[];for(const x of a){let z=x^o;for(const b of basis)z=Math.min(z,z^b);if(z){basis.push(z);basis.sort((a,b)=>b-a)}}let h=[o];for(const b of basis)h=h.concat(h.map(x=>x^b));return new Set(h)}
function equal(a,b){return a.size===b.size&&[...a].every(x=>b.has(x))}
function check(g,n){
 const U=g.length,P=Array(U).fill(0),F=Array(U).fill(0),reach=Array(U).fill(false);reach[0]=true;
 for(let v=0;v<U;v++)if(reach[v]&&g[v])for(const u of g[v].to){reach[u]=true;P[u]|=P[v]|(1<<g[v].x)}
 for(let v=U-1;v>=0;v--)if(g[v])F[v]=(1<<g[v].x)|F[g[v].to[0]]|F[g[v].to[1]];
 const L=P.map((p,i)=>p&F[i]),truth=g.map(()=>new Set()),R=g.map(()=>new Set()),A=g.map(()=>new Set());
 for(let x=0;x<1<<n;x++){let v=0;while(true){truth[v].add(x&L[v]);if(!g[v])break;v=g[v].to[(x>>g[v].x)&1]}}
 R[0].add(0);A[0].add(0);let assertions=0,refinements=0;
 function ok(t){assertions++;if(!t)throw Error("mismatch")}
 const costs=[];
 for(let v=0;v<U;v++){
   A[v]=hull(A[v]);
   ok(equal(R[v],truth[v]));ok([...R[v]].every(x=>A[v].has(x)));
   if(!g[v])continue;const x=1<<g[v].x;
   for(let b=0;b<2;b++){
     const u=g[v].to[b],K=(L[v]|x)&L[u],J=L[u]&~K;
     function transfer(S,T){const keys=new Set();for(const a of S){if((L[v]&x)&&Boolean(a&x)!==Boolean(b))continue;keys.add(((a&~x)|(b?x:0))&K)}
       let cnt=0;for(const k of keys)for(const j of subsets(J)){T.add(k|j);cnt++}return cnt;}
     const cnt=transfer(R[v],R[u]);transfer(A[v],A[u]);costs.push([u,cnt]);refinements+=cnt;
   }
 }
 for(const [u,c] of costs)ok(c<=truth[u].size);
 ok(refinements<=costs.reduce((s,[u])=>s+truth[u].size,0));
 return {assertions,refinements,R,A,L};
}
let seed=20261204;
function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
let totals={programs:0,assertions:0,refinements:0};
for(let j=0;j<2500;j++){const n=1+rnd(7),U=3+rnd(23),g=Array.from({length:U},(_,v)=>v===U-1||rnd(7)===0?null:{x:rnd(n),to:[v+1+rnd(U-v-1),v+1+rnd(U-v-1)]});const a=check(g,n);totals.programs++;totals.assertions+=a.assertions;totals.refinements+=a.refinements}
// Prefix rejects 11; suffix reaches node 6 only on 11. Node 6 is spurious.
const g=[{x:0,to:[2,1]},{x:1,to:[2,7]},{x:0,to:[7,3]},{x:1,to:[7,6]},null,null,null,null];
const a=check(g,2);if(a.R[2].size!==3||a.A[2].size!==4||a.R[6].size!==0||a.A[6].size!==1)throw Error("nonaffine control");
totals.programs++;totals.assertions+=a.assertions+4;totals.refinements+=a.refinements;

console.log(JSON.stringify(totals));
