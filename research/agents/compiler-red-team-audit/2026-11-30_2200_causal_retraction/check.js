"use strict";
function audit(){
const parity=x=>{let p=0;while(x){p^=1;x&=x-1}return p};
const assert=(x,m)=>{if(!x)throw Error(m||"audit")};
let seed=126712;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
function basis(rows,b,n){let a=rows.map((r,i)=>[r,b[i]]),k=0;for(let p=n-1;p>=0;p--){let j=a.findIndex((v,i)=>i>=k&&(v[0]>>p&1));if(j<0)continue;[a[k],a[j]]=[a[j],a[k]];for(let i=0;i<a.length;i++)if(i!==k&&(a[i][0]>>p&1)){a[i][0]^=a[k][0];a[i][1]^=a[k][1]}k++}if(a.some(v=>!v[0]&&v[1]))return null;return a.slice(0,k)}
const sat=(A,x)=>A.every(([r,b])=>parity(r&x)===b);
function truth(Q,f,skip=0){function rec(i,x){if(i===Q.length)return f(x);if(skip>>i&1)return rec(i+1,x);return Q[i]==="E"?(rec(i+1,x)||rec(i+1,x|1<<i)):(rec(i+1,x)&&rec(i+1,x|1<<i))}return rec(0,0)}
function findMap(n,Q,F,E,W,b){const A=basis(W,b,n);if(!A||A.length!==W.length||!A.length)return null;let killed=[],surv=[];for(const H of F){let hit=false;for(let x=0;x<1<<n;x++)if(sat(A,x)&&sat(H,x)){hit=true;break}(hit?surv:killed).push(H)}if(!killed.length)return null;const S=E.concat(surv.flat().map(v=>v[0]));const piv=A.map(([r])=>31-Math.clz32(r));let block=[0];for(let i=1;i<n;i++)block[i]=block[i-1]+(Q[i]!==Q[i-1]?1:0);const V=[];for(let j=0;j<A.length;j++){let v;for(let x=0;x<1<<n;x++){if(A.some(([r],i)=>parity(r&x)!==+(i===j)))continue;if(S.some(r=>parity(r&x)))continue;if(Q.some((q,i)=>(x>>i&1)&&(q==="A"||block[i]<block[piv[j]])))continue;v=x;break}if(v===undefined)return null;V.push(v)}return {A,V,piv,killed:killed.length}}
function spaces(pool,n){const out=new Map();for(let i=0;i<pool.length;i++)for(let j=i;j<pool.length;j++){let W=i===j?[pool[i]]:[pool[i],pool[j]];const B=basis(W,W.map(()=>0),n);if(B.length!==W.length)continue;W=B.map(v=>v[0]);out.set(W.join(","),W)}return [...out.values()]}
let trials=0,maps=0,truthChecks=0,pointChecks=0,discovery=0,radicalChecks=0,rankOne=0,rankTwoOnly=0,causalDecline=0,noncausalCounterexamples=0;
for(let test=0;test<180;test++){const n=2+rnd(4),Q=Array.from({length:n},()=>rnd(2)?"E":"A");const F=[];for(let k=0;k<1+rnd(7);k++){let a=1+rnd((1<<n)-1),b=1+rnd((1<<n)-1),x=rnd(1<<n);let rows=rnd(2)&&a!==b?[a,b]:[a];F.push(rows.map(r=>[r,parity(r&x)]))}const E=rnd(3)===0?[1+rnd((1<<n)-1)]:[];
const full=spaces(Array.from({length:(1<<n)-1},(_,i)=>i+1),n);
let observed=new Set();for(const H of F){for(let t=1;t<1<<H.length;t++){let r=0;for(let i=0;i<H.length;i++)if(t>>i&1)r^=H[i][0];if(r)observed.add(r)}}
const obs=spaces([...observed],n);
const orig=x=>F.every(H=>!sat(H,x)),T=truth(Q,orig);
let best=3,bestObs=3;
for(const [idx,list] of [[0,full],[1,obs]])for(const W of list){if(W.length>=(idx?bestObs:best))continue;for(let b=0;b<1<<W.length;b++){trials++;const m=findMap(n,Q,F,E,W,W.map((_,i)=>b>>i&1));if(!m)continue;if(idx)bestObs=W.length;else best=W.length;maps++;
const {A,V,piv}=m;const R=x=>{let y=x;A.forEach(([r,b],i)=>{if(parity(r&x)!==b)y^=V[i]});return y};const expand=x=>{let y=x;A.forEach(([r,b],i)=>{if(parity(r&x)!==b)y^=1<<piv[i]});return y};let skip=piv.reduce((s,p)=>s|1<<p,0);
for(let x=0;x<1<<n;x++){let y=R(x);assert(sat(A,y),"slice");assert(!sat(A,x)||x===y,"retraction");assert(E.every(r=>parity(r&x)===parity(r&y)),"protected");assert(F.every(H=>sat(H,x)||!sat(H,y)),"factor");pointChecks++}
assert(T===truth(Q,x=>orig(x)&&sat(A,x)),"restricted truth");assert(T===truth(Q,x=>orig(expand(x)),skip),"eliminated truth");truthChecks+=2;break}}
assert(best===bestObs,"discovery");discovery++;if(best===1)rankOne++;else if(best===2)rankTwoOnly++;else causalDecline++;
const pairs=F.filter(H=>H.length===2);for(let v=0;v<1<<n;v++){const annih=pairs.every(H=>H.every(([r])=>!parity(r&v)));const rad=pairs.every(H=>{let q=x=>+sat(H,x);for(let w=0;w<1<<n;w++)if(q(v^w)^q(v)^q(w)^q(0))return false;return true});assert(rad===annih,"radical");radicalChecks++}
}
// direct exact-one causal counterexample, x,u,y in order
const Q=["E","A","E"],f=z=>((z&1)+((z>>1)&1)+((z>>2)&1))===1;
const R=z=>((z>>1&1)^1)|(z&2);
assert(truth(Q,f));assert(!truth(Q,z=>f(z)&&z===R(z)));for(let z=0;z<8;z++)assert(f(R(z))&&(R(z)&2)===(z&2));noncausalCounterexamples++;
return {games:180,trials,maps,truthChecks,pointChecks,discovery,rankOne,rankTwoOnly,causalDecline,radicalChecks,noncausalCounterexamples,discrepancies:0}
}
console.log(JSON.stringify(audit(),null,2));
