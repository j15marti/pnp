function check(){
const lits=(n)=>Array.from({length:2*n},(_,i)=>i<n?i+1:-(i-n+1));
const lit=(l,a)=>Boolean(a&(1<<(Math.abs(l)-1)))===(l>0);
const sat=(cs,n)=>Array.from({length:1<<n},(_,i)=>i).filter(a=>cs.every(c=>c.some(l=>lit(l,a))));
const flip=(c,m)=>c.map(l=>(m&(1<<(Math.abs(l)-1)))?-l:l);
const horn=c=>c.filter(l=>l>0).length<=1;
const canon=c=>[...new Set(c)].sort((a,b)=>a-b);
const consistent=c=>c.every(l=>!c.includes(-l));
function pairs(cs){const p=[];for(const c of cs)for(let i=0;i<c.length;i++)for(let j=i+1;j<c.length;j++)p.push([c[i],c[j]]);return p;}
function refute(cs,n,m){let a=0; const hc=cs.map(c=>flip(c,m)).filter(horn);for(let k=0;k<=n;k++){let change=false;for(const c of hc){const neg=c.filter(l=>l<0);if(neg.every(l=>!lit(l,a))){const h=c.find(l=>l>0);if(!h)return true;if(!lit(h,a)){a|=1<<(h-1);change=true;}}}if(!change)return false;}throw Error("rank");}
function assert(x){if(!x)throw Error("discrepancy");}
let formulas=0,guarded=0,boundaries=0,admitted=0,cores=0,nonadmitted=0;
function audit(cs,b){const p=pairs(cs);const masks=sat(p,b);const brute=Array.from({length:1<<b},(_,i)=>i).filter(m=>cs.every(c=>horn(flip(c,m))));assert(JSON.stringify(masks)===JSON.stringify(brute));const truth=sat(cs,b).length>0;const cert=Array.from({length:1<<b},(_,i)=>i).some(m=>refute(cs,b,m));assert(!cert||!truth);if(masks.length){admitted++;assert(cert===!truth);}else nonadmitted++;}
const cs2=[[],...lits(2).map(x=>[x]),...[1,-1].flatMap(x=>[2,-2].map(y=>[x,y]))];
for(let m=0;m<1<<cs2.length;m++){audit(cs2.filter((_,i)=>m&(1<<i)),2);formulas++;}
let seed=0x12345678;function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n);}
for(let trial=0;trial<1200;trial++){const b=3,v=2,groups=[];const blockers=[];for(let c=0;c<2;c++){const rec=Array.from({length:1+rand(7)},()=>{let g=canon(Array.from({length:rand(4)},()=>lits(b)[rand(2*b)]));if(!consistent(g))g=[];return {g,c:cs2[rand(cs2.length)]};});groups.push(rec);for(let m=1;m<1<<rec.length;m++){const s=rec.filter((_,i)=>m&(1<<i));if(sat(s.map(r=>r.c),v).length)continue;if(s.some((_,i)=>!sat(s.filter((_,j)=>i!==j).map(r=>r.c),v).length))continue;assert(s.length<=2*v);const g=canon(s.flatMap(r=>r.g));if(!consistent(g))continue;blockers.push(g.map(l=>-l));cores++;}}
for(let a=0;a<1<<b;a++){const t=groups.every(rec=>sat(rec.filter(r=>r.g.every(l=>lit(l,a))).map(r=>r.c),v).length>0);assert(t===blockers.every(c=>c.some(l=>lit(l,a))));boundaries++;}audit(blockers,b);guarded++;}
return {formulas,guarded,boundaries,admitted,nonadmitted,cores,discrepancies:0};
}
console.log(JSON.stringify(check()));
