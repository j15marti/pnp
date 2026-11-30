// Node.js standalone deterministic verifier
function run(){
 let seed=19201130; const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
 const bit=i=>1n<<BigInt(i), par=x=>{let p=0;while(x){p^=1;x&=x-1n}return p}, wt=(x,t)=>{let w=0;for(let i=0;i<t;i++,x>>=2n)w+=Number((x&3n)!==0n);return w};
 let stats={formulas:0,assignments:0,literals:0,fibers:0,primalWords:0,dualWords:0,tailTests:0,tailCandidateWords:0,exactDual:0,abstract:0,rankCases:{},satRoots:0,unsatRoots:0,ring:[],errors:0};
 const assert=(a,m)=>{if(!a)throw Error(m)};
 function solve(rows,n){
  let a=rows.slice(),piv=[],i=0;
  for(let j=0;j<n;j++){let k=a.findIndex((v,k)=>k>=i&&(v&bit(j)));if(k<0)continue;[a[i],a[k]]=[a[k],a[i]];for(let l=0;l<a.length;l++)if(l!==i&&(a[l]&bit(j)))a[l]^=a[i];piv.push(j);i++}
  if(a.some(v=>(v&(bit(n)-1n))===0n&&(v&bit(n))))return null;
  let x=0n,free=[];for(let j=0;j<piv.length;j++)if(a[j]&bit(n))x|=bit(piv[j]);
  for(let j=0;j<n;j++)if(!piv.includes(j)){let v=bit(j);for(let k=0;k<piv.length;k++)if(a[k]&bit(j))v|=bit(piv[k]);free.push(v)}
  return {x,free}
 }
 function basis(vs){let b=new Map();for(let v of vs){while(v){let j=v.toString(2).length-1;if(b.has(j))v^=b.get(j);else{b.set(j,v);break}}}return [...b.values()]}
 function eachSpan(B,fn){function dfs(i,x){if(i===B.length){fn(x);return}dfs(i+1,x);dfs(i+1,x^B[i])}dfs(0,0n)}
 function poly(t,w){let P=[1n];for(let i=0;i<t;i++){let q=Array(P.length+1).fill(0n),a=i<w?-1n:3n;for(let j=0;j<P.length;j++){q[j]+=a*P[j];q[j+1]+=P[j]}P=q}return P}
 function codeCheck(B0,a,f,t,expected,tag){
  let B=basis(B0),d=B.length,c=2*t-d;
  let count=Array(t+1).fill(0n),mult=bit(f-d);eachSpan(B,u=>{count[t-wt(u^a,t)]+=mult;stats.primalWords++});
  if(expected)assert(count.every((v,i)=>v===(expected[i]||0n)),tag+" primal");
  let P=Array(t+1).fill(0n),dual=solve(B,2*t).free;
  assert(dual.length===c,"dual rank");
  if(c<=13){eachSpan(dual,u=>{let w=wt(u,t),sg=par(u&a)?-1n:1n,Q=poly(t,w);for(let i=0;i<=t;i++)P[i]+=sg*Q[i];stats.dualWords++});for(let i=0;i<=t;i++)assert(P[i]*bit(f)===count[i]*bit(2*t),tag+" Fourier");stats.exactDual++}
  for(let h=0;h<=Math.min(t,2);h++){
   let seen=0n,V=0n;
   function rec(pos,left,u){if(left===0){stats.tailCandidateWords++;if(B.every(v=>!par(v&u))){seen++;let w=wt(u,t);V+=(par(u&a)^ (w%2)?-1n:1n)*3n**BigInt(t-w)}return}for(let j=pos;j<=t-left;j++)for(let z=1;z<=3;z++)rec(j+1,left-1,u|(BigInt(z)<<BigInt(2*j)))}
   for(let j=0;j<=h;j++)rec(0,j,0n);
   let R=h===t?0n:(bit(c)-seen)*3n**BigInt(t-h-1),Y=count[0]*bit(2*t);
   assert((V-R)*bit(f)<=Y&&Y<=(V+R)*bit(f),tag+" tail");stats.tailTests++;
  }
  stats.rankCases[`${d},${c}`]=(stats.rankCases[`${d},${c}`]||0)+1;
  return {d,c,count}
 }
 function ring(b){let F=[];for(let i=0;i<b;i++){let x=3*i+1,y=x+1,z=x+2,z2=3*((i+1)%b)+3;F.push([x,-y,z],[x,-y,-z],[-x,y,z2],[-x,y,-z2])}return F}
 function bks(sat){let F=[],next=4;function S(a,b,c){let A=next++,B=next++,C=next++;F.push([a,-A,B],[b,-B,C],[c,A,-C],[A,B,C],[-A,-B,-C])}S(1,2,2);S(1,-2,-2);S(sat?1:-1,3,3);S(sat?1:-1,-3,-3);if(sat){ // instead choose same balance by flipping one positive and one negative occurrence of a
   // original sign distribution would be all positive; use parity packet control instead
   return ring(5)
 }return F}
 function proper(F,n){let v=Array.from({length:n},()=>[0,0]),rows=new Set();for(let C of F){if(new Set(C.map(Math.abs)).size!==3)return false;let k=C.slice().sort((a,b)=>a-b).join(",");if(rows.has(k))return false;rows.add(k);for(let l of C)v[Math.abs(l)-1][+(l<0)]++}return v.every(x=>x[0]===2&&x[1]===2)}
 function randomF(n){let v=[];for(let i=1;i<=n;i++)v.push(i,i,-i,-i);for(let k=0;k<10000;k++){for(let j=v.length-1;j>0;j--){let a=rand(j+1);[v[j],v[a]]=[v[a],v[j]]}let F=[];for(let j=0;j<v.length;j+=3)F.push(v.slice(j,j+3));if(proper(F,n))return F}throw Error("random generator")}
 function formula(F,n,guard,tag){
  assert(proper(F,n),tag+" balance");stats.formulas++;
  const m=F.length,rows=F.map(C=>C.reduce((v,l)=>v^bit(Math.abs(l)-1),0n)),b=F.reduce((v,C,i)=>v|((1^ (C.filter(l=>l<0).length%2))?bit(i):0n),0n);
  const lit=(x,l)=>Number(!!(x&bit(Math.abs(l)-1)))^+(l<0);
  let cells=new Map(),rootSat=0;
  for(let a=0;a<2**n;a++){let x=BigInt(a);if(guard.some(([i,v])=>Number(!!(x&bit(i)))!==v))continue;stats.assignments++;let y=0n,e=0;for(let i=0;i<m;i++){let q=F[i].reduce((s,l)=>s+lit(x,l),0);stats.literals+=3;e+=+(q===0);if(q%2===0)y|=bit(i)}assert(wt(y,m)===wt(y,m),"noop");if(e===0)rootSat++;let k=y.toString(),z=cells.get(k);if(!z){z=Array(m+1).fill(0n);cells.set(k,z)}z[e]++}
  if(rootSat)stats.satRoots++;else stats.unsatRoots++;
  let keys=[...cells.keys()].map(BigInt).sort((a,b)=>par(a)-par(b)|| (a<b?-1:a>b?1:0));let chosen=new Set([...keys.slice(0,4),...keys.slice(-4)]);for(let i=0;i<4&&keys.length;i++)chosen.add(keys[rand(keys.length)]);
  for(let y of chosen){let S=[];for(let i=0;i<m;i++)if(y&bit(i))S.push(i);assert(S.length%2===0,"even");let D=rows.map((v,i)=>v|(((y^b)&bit(i))?bit(n):0n));for(let [i,v] of guard)D.push(bit(i)|(v?bit(n):0n));let sol=solve(D,n);assert(sol,"feasible");let a=0n;for(let j=0;j<S.length;j++)for(let k=0;k<2;k++)if(lit(sol.x,F[S[j]][k]))a|=bit(2*j+k);
    let B=sol.free.map(v=>{let q=0n;for(let j=0;j<S.length;j++)for(let k=0;k<2;k++)if(v&bit(Math.abs(F[S[j]][k])-1))q|=bit(2*j+k);return q});
    codeCheck(B,a,sol.free.length,S.length,cells.get(y.toString()),tag);stats.fibers++;
  }
  return rootSat;
 }
 for(let n of [6,9,12])for(let j=0;j<5;j++){let F=randomF(n);formula(F,n,j%2?[[0,j%2]]:[],`random${n}-${j}`)}
 assert(formula(bks(false),15,[],"BKS-NO")===0,"NO");assert(formula(ring(5),15,[],"ring-YES")===1024,"YES");
 for(let b of [1,2,3,4,5]){let F=ring(b);assert(proper(F,3*b),"ring proper");let n=3*b,t=2*b;let rows=F.map(C=>C.reduce((v,l)=>v^bit(Math.abs(l)-1),0n));let sol=solve(rows,n),a=0n,B=sol.free.map(v=>{let q=0n;for(let i=0;i<b;i++)for(let k=0;k<2;k++){if(v&bit(3*i))q|=bit(4*i+2*k);if(v&bit(3*i+1))q|=bit(4*i+2*k+1)}return q});for(let i=0;i<b;i++)a|=bit(4*i+1)|bit(4*i+2);let E=Array(t+1).fill(0n);E[0]=bit(b);E[b]=bit(b);let r=codeCheck(B,a,sol.free.length,t,E,`ring${b}`);assert(r.d===b+1&&r.c===3*b-1,"ring rank");stats.ring.push({b,d:r.d,c:r.c,nonzero:E.map(String).filter(x=>x!=="0")})}
 for(let t=1;t<=6;t++)for(let j=0;j<12;j++){let B=[],a=BigInt(rand(2**(2*t)));for(let i=0;i<j%(2*t+1);i++)B.push(BigInt(rand(2**(2*t))));let d=basis(B).length;codeCheck(B,a,d+2,t,null,`abstract${t}-${j}`);stats.abstract++}
 return stats;
}
console.log(JSON.stringify(run(),null,2));
