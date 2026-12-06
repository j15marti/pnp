"use strict";
function check(){
 const assert=(v,msg)=>{if(!v)throw Error(msg)};
 const stats={tables:0,localEdges:0,rootEquations:0,anchorRecoveries:0,perturbations:0,majorityControls:0,labelControls:0,failures:0};
 let seed=3719247;const bit=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed>>>31};
 function build(y,z=0,K=null){
  const A=y.length,B=(8+4*z)*A; K=K||B; const N=5*K, sentinel=4*K;
  const a=i=>K+i, d1=i=>2*K+i,d2=i=>3*K+i;
  const active=[...Array.from({length:B},(_,i)=>i)];
  for(let i=0;i<A;i++){active.push(a(i));if(y[i])active.push(d1(i),d2(i))}
  active.push(sentinel);
  const L=active.length,h=(L+1)/2;
  const p=Array.from({length:N},(_,i)=>i), inv=p.slice(), root=p.slice();
  for(let j=0;j<L;j++){p[active[j]]=active[(j+1)%L];inv[active[j]]=active[(j+L-1)%L];root[active[j]]=active[(j+h)%L]}
  const after=i=>i+1<A?a(i+1):sentinel;
  const local=x=>{let t=Math.floor(x/K),i=x%K;if(t===0&&i<B)return i+1<B?i+1:a(0);if(t===1&&i<A)return y[i]?d1(i):after(i);if(t===2&&i<A&&y[i])return d2(i);if(t===3&&i<A&&y[i])return after(i);if(x===sentinel)return 0;return x};
  const prev=x=>{let t=Math.floor(x/K),i=x%K;if(t===0&&i<B)return i===0?sentinel:i-1;if(t===1&&i<A)return i===0?B-1:(y[i-1]?d2(i-1):a(i-1));if(t===2&&i<A&&y[i])return a(i);if(t===3&&i<A&&y[i])return d1(i);if(x===sentinel)return y[A-1]?d2(A-1):a(A-1);return x};
  return {A,B,N,K,L,h,p,inv,root,a,active,local,prev}
 }
 function test(y){
  const b=build(y),{A,B,N,L,h,p,inv,root,a,local,prev}=b, s=y.reduce((x,z)=>x+z,0);
  assert(L%2===1&&root[0]===B/2+A/2+s+1,"count");stats.tables++;
  for(let x=0;x<N;x++){assert(local(x)===p[x]&&prev(x)===inv[x]&&inv[p[x]]===x,"local");stats.localEdges++;assert(root[root[x]]===p[x],"square");stats.rootEquations++}
  let sum=0;for(let i=0;i<A;i++){assert(root[a(i)]===B/2-A/2-s+i+2*sum,"prefix");sum+=y[i];stats.anchorRecoveries++}
  // One changed source bit: exactly three local successor disagreements.
  for(let i=0;i<A;i++){let w=y.slice();w[i]^=1;const c=build(w);let err=0,diff=0;for(let x=0;x<N;x++)err+=+(c.root[c.root[x]]!==p[x]);for(let x=0;x<B;x++)diff+=+(c.root[x]!==root[x]);assert(err===3,"sparse square residual");assert(c.root[0]!==root[0],"wrong anchor");assert(diff>B/2,"wrong majority of dummy addresses");stats.perturbations++;stats.majorityControls++}
 }
 for(let m=1;m<=3;m++){const A=2**m;for(let mask=0;mask<2**A;mask++)test(Array.from({length:A},(_,i)=>(mask>>>i)&1))}
 for(let m=4;m<=6;m++)for(let r=0;r<10;r++)test(Array.from({length:2**m},bit));
 for(let r=0;r<50;r++){const A=8,K=20*A,cycles=[0,1,2,3].map(z=>build(Array.from({length:A},bit),z,K));for(let i=0;i<cycles.length;i++){const b=cycles[i];assert(b.root[0]===b.h&&b.h<b.B,"label count");if(i)assert(cycles[i-1].L<b.L,"unique cycle lengths");stats.labelControls++}}
 return stats;
}
console.log(JSON.stringify(check(),null,2));
