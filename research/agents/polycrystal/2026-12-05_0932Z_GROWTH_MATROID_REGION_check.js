// HAX-1 regional matroid-union finite checks, node.
function matroidCheck(){
 let seed=2026120511>>>0;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)};
 let cnt={systems:0,unionMasks:0,rankFormula:0,rankCandidates:0,regionQueries:0,exchangeChecks:0,infeasibleInternalTargets:0};
 const pc=x=>{let c=0;while(x){x&=x-1;c++}return c};
 function rank(v){let piv=[0,0,0,0];let r=0;for(let a of v){for(let i=3;i>=0;i--)if(a>>i&1){if(piv[i])a^=piv[i];else{piv[i]=a;r++;break}}}return r}
 function sums(sets){let s=new Set([0]);for(let a of sets){let t=new Set();for(let x of s)for(let y of a)t.add(x^y);s=t}return s}
 function exchange(s,m){for(let a of s)for(let b of s)if(pc(a)<pc(b)){cnt.exchangeChecks++;let d=b&~a,ok=false;while(d){let e=d&-d;d^=e;if(s.has(a|e)){ok=true;break}}if(!ok)throw Error("exchange")}}
 for(let t=0;t<200;t++){let m=2+rand(7),g=2+rand(5),M=1<<m,cols=Array.from({length:g},()=>Array.from({length:m},()=>rand(3)?1+rand(15):0));let sets=cols.map(c=>Array.from({length:M},(_,x)=>x).filter(x=>pc(x)===rank(c.filter((_,i)=>x>>i&1))));let all=sums(sets);cnt.systems++;
  let ranks=cols.map(c=>Array.from({length:M},(_,x)=>rank(c.filter((_,i)=>x>>i&1))));
  for(let X=0;X<M;X++){let r=0;for(let x of all)if(!(x&~X))r=Math.max(r,pc(x));let best=pc(X);for(let Y=X;;Y=(Y-1)&X){cnt.rankCandidates++;best=Math.min(best,pc(X&~Y)+ranks.reduce((a,R)=>a+R[Y],0));if(!Y)break}if(r!==best||all.has(X)!==(r===pc(X)))throw Error("rank formula");cnt.rankFormula++;cnt.unionMasks++}
  // Condition an arbitrary mandatory set D and disjoint boundary B; other coordinates fixed zero.
  let D=rand(M),B=rand(M)&~D;if(!all.has(D)){cnt.infeasibleInternalTargets++;continue}let R=new Set();for(let Y=B;;Y=(Y-1)&B){if(all.has(D|Y))R.add(Y);cnt.regionQueries++;if(!Y)break}exchange(R,m);
 }
 return cnt
}
console.log(JSON.stringify(matroidCheck(),null,2));
