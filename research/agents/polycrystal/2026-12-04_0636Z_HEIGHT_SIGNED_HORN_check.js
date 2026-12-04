function assert(b,msg="assertion"){if(!b)throw Error(msg)}

function sat2(n, clauses){
 const g=Array.from({length:2*n},()=>[]),r=Array.from({length:2*n},()=>[]);
 for(const [a,b] of clauses){g[a^1].push(b);r[b].push(a^1);g[b^1].push(a);r[a].push(b^1)}
 const seen=new Set(),order=[];
 function dfs(v){seen.add(v);for(const u of g[v])if(!seen.has(u))dfs(u);order.push(v)}
 for(let v=0;v<2*n;v++)if(!seen.has(v))dfs(v);
 const comp=Array(2*n).fill(-1);function rev(v,c){comp[v]=c;for(const u of r[v])if(comp[u]<0)rev(u,c)}
 let c=0;for(const v of order.reverse())if(comp[v]<0)rev(v,c++);
 const a=[];for(let v=0;v<n;v++){if(comp[2*v]===comp[2*v+1])return null;a.push(+(comp[2*v+1]>comp[2*v]))}
 assert(clauses.every(([l,h])=>a[l>>1]===(l&1)||a[h>>1]===(h&1)));return a;
}

function polarity(n,F,B=[]){
 const pinned=new Set(B),pairs=[];
 for(const [d,a,b,c] of F){
  const v=[a,b,c],h=d===1?[0,1,1]:[1,0,0];
  for(let i=0;i<3;i++)for(let j=i+1;j<3;j++)if(!pinned.has(v[i])&&!pinned.has(v[j]))pairs.push([2*v[i]+1-h[i],2*v[j]+1-h[j]]);
 }
 return sat2(n,pairs);
}

function thresholdRenaming(n,F,x){
 const pairs=[],id=(v,k)=>(x-1)*v+k-2;
 function add(lits){if(lits.some(([v,k,p])=>k===1&&p===1||k===x+1&&p===0))return;
 const q=lits.filter(([v,k])=>k>1&&k<=x);
 for(let i=0;i<q.length;i++)for(let j=i+1;j<q.length;j++){
 const [v,k,p]=q[i],[w,h,s]=q[j];pairs.push([2*id(v,k)+p,2*id(w,h)+s]); // literal positive after flip iff flip != original positive
 }}
 for(let v=0;v<n;v++)for(let k=2;k<x;k++)add([[v,k+1,0],[v,k,1]]);
 for(const [d,a,b,c] of F)for(let k=1;k<=x;k++)add(d===1?[[a,k+1,1],[b,k,0],[c,k,0]]:[[a,k,0],[b,k+1,1],[c,k+1,1]]);
 return sat2(n*(x-1),pairs);
}

function good(c,v){const [d,a,b,e]=c;return d*(v[a]-v[b])>0||d*(v[a]-v[e])>0}

function solve(n,F,x,s,pins={}){
 const v=Array.from({length:n},(_,i)=>Object.hasOwn(pins,i)?pins[i]:s[i]?x:1),trace=[],support=new Set();
 assert(v.every(z=>z>=1&&z<=x));
 for(;;){
  let moved=false;
  for(let j=0;j<F.length;j++){
   const [d,a,b,c]=F[j];if(good(F[j],v))continue;
   const h=d===1?[0,1,1]:[1,0,0],w=[a,b,c],f=w.map((u,i)=>!Object.hasOwn(pins,u)&&s[u]===h[i]?i:-1).filter(i=>i>=0);
   assert(f.length<=1,"invalid polarity");
   support.add(j);
   if(!f.length){trace.push([j,-1,0]);return {v:null,trace,support:[...support]}}
   const i=f[0],u=w[i],z=i===0?(d===1?Math.min(v[b],v[c])+1:Math.max(v[b],v[c])-1):v[a]-d;
   trace.push([j,u,z]);
   if(z<1||z>x)return {v:null,trace,support:[...support]};
   assert(s[u]?z<v[u]:z>v[u]);v[u]=z;moved=true;
  }
  if(!moved){assert(F.every(c=>good(c,v)));return {v,trace,support:[...support]}}
 }
}

function brute(n,F,x,pins={},weights=F.map(()=>1)){
 const v=Array(n).fill(1);let best=Infinity;
 function rec(i){if(i===n){let E=0;for(let j=0;j<F.length;j++)if(!good(F[j],v))E+=weights[j];best=Math.min(E,best);return}
 if(Object.hasOwn(pins,i)){v[i]=pins[i];rec(i+1)}else for(let z=1;z<=x;z++){v[i]=z;rec(i+1)}}
 rec(0);return best;
}

function pack(n,F,x,s,pins,w){
 let r=w.slice(),L=0,rounds=0;
 for(;;){
  const idx=r.map((z,i)=>z>0?i:-1).filter(i=>i>=0),G=idx.map(i=>F[i]),q=solve(n,G,x,s,pins);
  if(q.v)return {L,rounds};
  const Q=q.support.map(i=>idx[i]);
  assert(Q.length>0);assert(!solve(n,Q.map(i=>F[i]),x,s,pins).v,"support replay");
  const a=Math.min(...Q.map(i=>r[i]));for(const i of Q)r[i]-=a;L+=a;rounds++;
  assert(rounds<=F.length);
 }
}

function permutations(a){if(!a.length)return [[]];return a.flatMap((v,i)=>permutations(a.filter((_,j)=>j!==i)).map(p=>[v,...p]))}

function unbounded(n,F,B,s){
 for(const p of permutations(B)){
  const pins=Object.fromEntries(p.map((v,j)=>[v,(j+1)*n])),q=solve(n,F,(B.length+1)*n,s,pins);
  if(q.v){const levels=[...new Set(q.v)].sort((a,b)=>a-b),v=q.v.map(z=>levels.indexOf(z)+1);assert(F.every(c=>good(c,v)));return v}
 }return null;
}

function allClauses(n){const C=[];for(let a=0;a<n;a++)for(let b=0;b<n;b++)for(let c=b+1;c<n;c++)if(a!==b&&a!==c)for(const d of [-1,1])C.push([d,a,b,c]);return C}

function run(){
 let seed=91731;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
 const stats={renaming:0,pinned:0,unbounded:0,pack:0,positive:0,traceReplay:0,disjointPath:0};
 const C=allClauses(3);
 for(let mask=0;mask<1<<C.length;mask++){
  const F=C.filter((_,i)=>(mask>>i)&1),s=polarity(3,F);
  for(let x=3;x<=5;x++){assert(!!thresholdRenaming(3,F,x)===!!s,"renaming equiv");stats.renaming++}
 }
 for(let t=0;t<500;t++){
  const n=3+rnd(4),C=allClauses(n),F=Array.from({length:1+rnd(18)},()=>C[rnd(C.length)]),B=Array.from({length:n},(_,i)=>i).filter(()=>rnd(3)===0),s=polarity(n,F,B);
  const s0=polarity(n,F);for(let x=3;x<=5;x++){assert(!!s0===!!thresholdRenaming(n,F,x));stats.renaming++}
  if(!s)continue;
  for(let x=1;x<=4;x++){
   const pins=Object.fromEntries(B.map(i=>[i,1+rnd(x)])),q=solve(n,F,x,s,pins),w=F.map(()=>1+rnd(5)),e=brute(n,F,x,pins,w);
   assert(!!q.v===(e===0),"native optimum");stats.pinned++;
   if(!q.v){assert(!solve(n,q.support.map(i=>F[i]),x,s,pins).v);stats.traceReplay++}
   const P=pack(n,F,x,s,pins,w);assert(P.L<=e);assert((P.L>0)===(e>0));stats.pack++;if(P.L>0)stats.positive++;
  }
  if(n<=5){assert(!!unbounded(n,F,B,s)===(brute(n,F,n)===0));stats.unbounded++}
 }
 for(let k=1;k<=64;k++){
  const n=4*k-1,F=[];for(let i=0;i<2*k-1;i++)for(const d of [-1,1])F.push([d,2*k+i,i,i+1]);
  const B=Array.from({length:k},(_,i)=>2*i),s=polarity(n,F,B);assert(s);assert(!polarity(n,F));
  const v=Array.from({length:n},(_,i)=>i<2*k?(i%2?3:1):2);assert(F.every(c=>good(c,v)));stats.disjointPath++;
 }
 return stats;
}
console.log(JSON.stringify(run(),null,2));
