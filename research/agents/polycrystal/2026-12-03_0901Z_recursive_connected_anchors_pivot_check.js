"use strict";
function main(){
  let seed=20261203; const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0; return (seed>>>8)%n};
  const check=(x,m)=>{if(!x)throw Error(m)};
  const spin=(m,i)=>((m>>i)&1)?-1:1;
  const energy=(E,s)=>E.reduce((z,[u,v,w])=>z+w*s[u]*s[v],0);
  function opt(E,n,b,x){let best=Infinity,y;for(let m=0;m<2**(n-b);m++){const s=x.concat(Array.from({length:n-b},(_,i)=>spin(m,i)));const e=energy(E,s);if(e<best){best=e;y=s}}return [best,y]}
  function lift(a,p,x){return a.map((r,i)=>p[i]*x[r])}
  function mean(E,a,p){return E.reduce((z,[u,v,w])=>z+(a[u]===a[v]?w*p[u]*p[v]:0),0)}
  function comps(E,n,a){const adj=Array.from({length:n},()=>[]);for(const [u,v] of E)if(a[u]===a[v]){adj[u].push(v);adj[v].push(u)}const seen=new Set(),C=[];for(let i=0;i<n;i++)if(!seen.has(i)){const U=[i];seen.add(i);for(let j=0;j<U.length;j++)for(const v of adj[U[j]])if(!seen.has(v)){seen.add(v);U.push(v)}C.push(U)}return C}
  function connect(E,n,b,a,p){let steps=0;for(;;){const C=comps(E,n,a),U=C.find(U=>U.every(i=>i>=b));if(!U)return steps;const S=new Set(U);let r=-1;for(const [u,v] of E){if(S.has(u)!==S.has(v)){r=a[S.has(u)?v:u];break}}check(r>=0&&r!==a[U[0]],"neighbor");let z=0;for(const [u,v,w] of E)if(S.has(u)!==S.has(v)&&a[S.has(u)?v:u]===r)z+=w*p[u]*p[v];const old=mean(E,a,p),sign=z>0?-1:1;for(const i of U){a[i]=r;p[i]*=sign}check(mean(E,a,p)<=old,"mean grew");check(comps(E,n,a).length<C.length,"no progress");steps++;check(steps<=n-b,"steps")}}
  function compare(E,n,b,a,p){for(let m=0;m<2**b;m++){const x=Array.from({length:b},(_,i)=>spin(m,i));check(energy(E,lift(a,p,x))===opt(E,n,b,x)[0],"not universal")}}
  let two=0,moves=0,degenerate=0,meanTests=0,planted=0,words=0;
  for(let j=0;j<500;j++){const n=3+rnd(6),E=[];for(let i=1;i<n;i++)E.push([i,rnd(i),rnd(2)?1:-1]);for(let i=0;i<n;i++)for(let k=i+1;k<n;k++)if(!E.some(([u,v])=>u===k&&v===i)&&rnd(4)===0)E.push([i,k,rnd(2)?1:-1]);const [e0,s0]=opt(E,n,2,[1,1]),[e1,s1]=opt(E,n,2,[1,-1]);const a=s0.map((p,i)=>p===s1[i]?0:1),p=s0.slice();for(const x of [[1,1],[1,-1]]){let count=0;const best=opt(E,n,2,x)[0];for(let m=0;m<2**(n-2);m++)if(energy(E,x.concat(Array.from({length:n-2},(_,i)=>spin(m,i))))===best)count++;if(count>1)degenerate++}compare(E,n,2,a,p);moves+=connect(E,n,2,a,p);compare(E,n,2,a,p);words+=8;two++}
  for(let j=0;j<400;j++){const n=4+rnd(5),b=2+rnd(n-2),E=[];for(let i=1;i<n;i++)E.push([i,rnd(i),rnd(2)?2:-2]);const a=Array.from({length:n},(_,i)=>i<b?i:rnd(b)),p=Array.from({length:n},(_,i)=>i<b?1:(rnd(2)?1:-1));const old=mean(E,a,p);connect(E,n,b,a,p);check(mean(E,a,p)<=old,"random mean");meanTests++}
  for(let b=3;b<=6;b++)for(let k=1;k<=3;k++){const n=b+2*k,E=[];for(let i=1;i<b;i++)E.push([i-1,i,1]);const a=Array.from({length:n},(_,i)=>i<b?i:0),p=Array(n).fill(1);for(let j=0;j<k;j++){const u=b+2*j,v=u+1;E.push([u,v,-10],[u,1,1],[v,1,-1])}compare(E,n,b,a,p);check(connect(E,n,b,a,p)===k,"planted steps");compare(E,n,b,a,p);words+=2*2**b;planted++}
  const parity=n=>{let p=0;while(n){p^=n&1;n>>=1}return p};
  let latin=0,clauses=0,pivots=0;
  for(const p of [4,8,16,32,64,128]){const C=[],counts=Array.from({length:3*p},()=>[0,0]);for(let a=0;a<p;a++)for(let b=0;b<p;b++){const c=a^b,sgn=parity(a&1)^parity(b&2),v=[a,p+b,2*p+c];C.push({v,sgn});for(const i of v)counts[i][sgn]++;const bits=v.map(i=>Number(i<p)^sgn);check(bits.some(Boolean),"SAT");for(let k=0;k<3;k++){const [A,B,D]=[bits[k],bits[(k+1)%3],bits[(k+2)%3]];const nae=(a,b,c)=>a!==b||b!==c;check([0,1].some(u=>nae(A,B,u)&&nae(1-u,D,0)),"NAE witness")}}
    check(counts.every(c=>c[0]===p/2&&c[1]===p/2),"balanced signs");const universe=new Set();for(const {v} of C)for(let i=0;i<3;i++){const e=[v[i],v[(i+1)%3]].sort((a,b)=>a-b).join(",");check(!universe.has(e),"duplicate source pair");universe.add(e)}for(let j=0;j<12;j++){const used=new Set();for(const {v} of C){const k=rnd(3),e=[v[k],v[(k+1)%3]].sort((a,b)=>a-b).join(",");used.add(e)}check(used.size===p*p,"pivot pair count");pivots++}latin++;clauses+=C.length}
  return {two_terminal_instances:two,degenerate_conditioned_optima:degenerate,connectedification_moves: moves,random_mean_tests:meanTests,planted_degenerate_multi_anchor:planted,boundary_energy_comparisons:words,latin_families:latin,latin_clauses:clauses,pivot_selections:pivots,discrepancies:0};
}
console.log(JSON.stringify(main(),null,2));
