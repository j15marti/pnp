// node 2026-12-03_1623Z_strategy_causal_rref_check.js
"use strict";
function reduce(rows,r) {
  const a=rows.slice(), pivot=Array(r).fill(-1);
  let k=0;
  for(let j=0;j<r;j++) {
    let i=k;
    while(i<a.length && !(a[i]&(1<<j))) i++;
    if(i===a.length) continue;
    [a[k],a[i]]=[a[i],a[k]];
    for(let l=0;l<a.length;l++) if(l!==k && (a[l]&(1<<j))) a[l]^=a[k];
    pivot[j]=k++;
  }
  const mask=(1<<r)-1;
  return {bad:a.some(v=>v===(1<<r)), coeff:pivot.map(i=>i<0?0:a[i]&mask), rhs:pivot.map(i=>i<0?0:(a[i]>>r)&1)};
}
function expanded(rows,r,d,m) {
  // Independent elimination with one variable for every (output, legal history).
  const start=[]; let n=0;
  for(const di of d){start.push(n);n+=1<<di;}
  const basis=new Map();
  for(let u=0;u<(1<<m);u++) for(const a of rows[u]) {
    let v=BigInt(a>>r)<<BigInt(n);
    for(let j=0;j<r;j++) if(a&(1<<j)) v ^= 1n<<BigInt(start[j]+(u&((1<<d[j])-1)));
    while(v) {
      let k=0, t=v;
      while((t&1n)===0n){k++;t>>=1n;}
      if(k===n) return false;
      if(basis.has(k)) v^=basis.get(k);
      else {basis.set(k,v);break;}
    }
  }
  return true;
}
const count={systems:0,admitted:0,trueAdmitted:0,falseAdmitted:0,outside:0,pointwiseInconsistent:0,causalStrategyChecks:0,outsideTrue:0};
function check(rows,r,d,m) {
  count.systems++;
  const rr=rows.map(a=>reduce(a,r));
  const truth=expanded(rows,r,d,m);
  const consistent=!rr.some(z=>z.bad);
  if(!consistent){count.pointwiseInconsistent++;if(truth)throw Error("pointwise false");return;}
  let shape=true, rhs=true;
  for(let u=0;u<rr.length;u++) for(let j=0;j<r;j++){
    const base=u&((1<<d[j])-1);
    if(rr[u].coeff[j]!==rr[base].coeff[j])shape=false;
    if(rr[u].rhs[j]!==rr[base].rhs[j])rhs=false;
    if(rr[u].coeff[j] & ((1<<j)-1)) throw Error("nontriangular");
  }
  if(!shape){count.outside++;if(truth)count.outsideTrue++;return;}
  count.admitted++;
  if(truth!==rhs)throw Error("theorem discrepancy");
  if(!truth){count.falseAdmitted++;return;}
  count.trueAdmitted++;
  for(let u=0;u<rr.length;u++){
    let x=0;for(let j=0;j<r;j++)x|=rr[u].rhs[j]<<j;
    for(const a of rows[u]){
      let t=a&x,p=0;while(t){p^=t&1;t>>=1;}
      if(p!==((a>>r)&1))throw Error("bad canonical strategy");
      count.causalStrategyChecks++;
    }
  }
}
for(let code=0;code<4096;code++){
  const rows=Array.from({length:4},(_,u)=>[(code>>(3*u))&7]);
  for(let a=0;a<=2;a++)for(let b=0;b<=a;b++)check(rows,2,[a,b],2);
}
let seed=1720391;function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n;}
for(let t=0;t<5000;t++){
  const r=3,m=3,d=Array.from({length:r},()=>rand(m+1)).sort((a,b)=>b-a);
  const rows=Array.from({length:1<<m},()=>Array.from({length:3},()=>rand(1<<(r+1))));
  check(rows,r,d,m);
}
// Guarded causal row space changes: x is early, y is late. u=0 => x=1; u=1 => y=v.
check([[6],[1],[6],[5]],2,[2,1],2);
// Noncausal pivot coefficients: x + u*y = u, both x,y before u; x=0,y=1 wins.
const control=[[1],[7]];check(control,2,[0,0],1);
if(!expanded(control,2,[0,0],1))throw Error("missing counterexample");
console.log(JSON.stringify(count,null,2));
