"use strict";
function run(){
 const stats={factorEvaluations:0,polyProducts:0,connectedSets:0,subsetsRead:0,rankXors:0,referenceWords:0,maxStoredConnected:0,maxCoefficientBits:0};
 let seed=1984;function rng(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
 const bit=i=>1n<<BigInt(i);
 function pop(x){let c=0;while(x){x&=x-1n;c++}return c}
 function parity(x){return pop(x)&1}
 const inds=x=>{let a=[],i=0;while(x){if(x&1n)a.push(i);x>>=1n;i++}return a};
 const scope=c=>c.reduce((v,l)=>v^bit(Math.abs(l)-1),0n);
 function strict(F,n){let c=Array.from({length:n},()=>[0,0]);for(let a of F){if(a.length!==3||new Set(a.map(Math.abs)).size!==3)throw Error("bad clause");for(let l of a)c[Math.abs(l)-1][l<0?0:1]++}if(c.some(a=>a[0]!==2||a[1]!==2))throw Error("bad balance")}
 function basis(F,n){
  let piv=Array(n).fill(0n),rows=[],beta=[],ids=[];
  function add(row,b,id){let x=row;for(let i=0;i<n;i++)if(x&bit(i)){if(piv[i]){x^=piv[i];stats.rankXors++}else{piv[i]=x;rows.push(row);beta.push(b);ids.push(id);return true}}return false}
  F.forEach((c,j)=>add(scope(c),1^(c.filter(l=>l<0).length&1),j));let R=rows.length;
  for(let i=0;i<n;i++)add(bit(i),0,-1);
  let a=rows.slice(),q=Array.from({length:n},(_,i)=>bit(i));
  for(let i=0;i<n;i++){let j=i;while(!(a[j]&bit(i)))j++;[a[i],a[j]]=[a[j],a[i]];[q[i],q[j]]=[q[j],q[i]];for(let j=0;j<n;j++)if(j!==i&&(a[j]&bit(i))){a[j]^=a[i];q[j]^=q[i];stats.rankXors++}}
  let bmask=beta.reduce((s,b,i)=>b?s|bit(i):s,0n);
  let base=0n,cols=Array(n).fill(0n);
  for(let i=0;i<n;i++){if(parity(q[i]&bmask))base|=bit(i);for(let j of inds(q[i]))cols[j]|=bit(i)}
  return {R,base,cols,ids,rows,q};
 }
 function val(F,x,pins){let E=0,t=0,v=0;for(let c of F){let count=0;for(let l of c){let b=!!(x&bit(Math.abs(l)-1));count+=+(l>0?b:!b)}E+=+(count===0);t+=+(count%2===0);stats.factorEvaluations++}for(let j=0;j<pins.length;j++){let b=0;for(let i of pins[j])b^=+(!!(x&bit(i)));v|=b<<j}return [E,t,v]}
 function graph(F,n,B,pins){let adj=Array.from({length:B.R},()=>new Set());let fac=F.map(c=>c.map(l=>Math.abs(l)-1));for(let f of fac){let a=[];for(let j=0;j<B.R;j++)if(f.some(i=>B.cols[j]&bit(i)))a.push(j);for(let i of a)for(let j of a)if(i!==j)adj[i].add(j)}return adj}
 function add(M,k,v){if(v===0n)return;let a=(M.get(k)||0n)+v;if(a)M.set(k,a);else M.delete(k);let ab=a<0n?-a:a;if(ab){let b=ab.toString(2).length;if(b>stats.maxCoefficientBits)stats.maxCoefficientBits=b}}
 const key=a=>a.join(","),un=k=>k.split(",").map(Number), zero="0,0,0";
 function muladd(out,A,B,scale=1n){for(let [ka,a] of A){let x=un(ka);for(let [kb,b] of B){let y=un(kb);add(out,key([x[0]+y[0],x[1]+y[1],x[2]^y[2]]),scale*a*b);stats.polyProducts++}}}
 function blank(t){return Array.from({length:t+1},()=>new Map())}
 function subsets(a,fn){for(let mask=0;mask<2**a.length;mask++){let s=[];for(let j=0;j<a.length;j++)if(mask&(1<<j))s.push(a[j]);fn(s,mask)}}
 function local(F,n,B,pins,t){
  let adj=graph(F,n,B,pins),levels=[],curr=new Map();for(let i=0;i<B.R;i++)curr.set(""+i,[i]);
  for(let d=1;d<=t;d++){levels.push([...curr.values()]);stats.connectedSets+=curr.size;if(d===t)break;let nx=new Map();for(let T of curr.values()){let ss=new Set(T);for(let i of T)for(let j of adj[i])if(!ss.has(j)){let a=[...T,j].sort((a,b)=>a-b);nx.set(a.join(","),a)}}curr=nx}
  let hist=new Map();let maxDegree=Math.max(0,...adj.map(s=>s.size));let g=n-B.R;
  if(g>10)throw Error("test nullity cap");
  for(let p=0;p<2**g;p++){
   let base=B.base;for(let i=0;i<g;i++)if(p&(1<<i))base^=B.cols[B.R+i];let b=val(F,base,pins),D=blank(t),terms=new Map(),cache=new Map();
   function localval(S){let k=S.join(",");if(cache.has(k))return cache.get(k);let x=base;for(let j of S)x^=B.cols[j];let a=val(F,x,pins),v=[a[0]-b[0],a[1]-b[1],a[2]^b[2]];let z=key(v);cache.set(k,z);return z}
   for(let level of levels)for(let T of level){
    let Z=blank(t);Z[0].set(zero,1n);
    subsets(T,S=>{if(S.length)add(Z[S.length],localval(S),1n);stats.subsetsRead++});
    let L=blank(t);
    for(let j=1;j<=t;j++){for(let [k,v] of Z[j])add(L[j],k,BigInt(j)*v);for(let i=1;i<j;i++)muladd(L[j],L[i],Z[j-i],-1n)}
    subsets(T,S=>{if(!S.length||S.length===T.length)return;let prev=terms.get(S.join(","));if(prev)for(let j=1;j<=t;j++)for(let [k,v] of prev[j])add(L[j],k,-v)});
    terms.set(T.join(","),L);for(let j=1;j<=t;j++)for(let [k,v] of L[j])add(D[j],k,v)
   }
   stats.maxStoredConnected=Math.max(stats.maxStoredConnected,terms.size);
   let Z=blank(t);Z[0].set(zero,1n);
   for(let j=1;j<=t;j++){for(let i=1;i<=j;i++)muladd(Z[j],D[i],Z[j-i]);for(let [k,v] of Z[j]){if(v%BigInt(j))throw Error("nonexact division");let q=v/BigInt(j);if(q<0n)throw Error("negative result");Z[j].set(k,q)}}
   for(let j=0;j<=t;j++)for(let [k,v] of Z[j]){let d=un(k),a=[d[0]+b[0],d[1]+b[1],d[2]^b[2]];if(a[1]<=t)add(hist,key(a),v)}
  }
  return {hist,R:B.R,g,maxDegree,connected:levels.map(a=>a.length)};
 }
 function brute(F,n,B,pins,t,full){
  let out=new Map();
  function accept(x){stats.referenceWords++;let a=val(F,x,pins);if(a[1]<=t)add(out,key(a),1n)}
  if(full){for(let x=0n;x<(1n<<BigInt(n));x++)accept(x);return out}
  function rec(start,left,x){accept(x);if(left)for(let i=start;i<B.R;i++)rec(i+1,left-1,x^B.cols[i])}
  for(let p=0;p<2**(n-B.R);p++){let x=B.base;for(let i=0;i<n-B.R;i++)if(p&(1<<i))x^=B.cols[B.R+i];rec(0,t,x)}
  return out;
 }
 function equal(a,b){if(a.size!==b.size||[...a].some(([k,v])=>b.get(k)!==v))throw Error("hist mismatch "+JSON.stringify([...a].map(([k,v])=>[k,String(v)]))+" vs "+JSON.stringify([...b].map(([k,v])=>[k,String(v)])))}
 function block(){for(let tries=0;tries<10000;tries++){let a=[];for(let i=1;i<=6;i++)a.push(i,i,-i,-i);for(let i=a.length-1;i>0;i--){let j=rng(i+1);[a[i],a[j]]=[a[j],a[i]]}let F=[];for(let i=0;i<24;i+=3)F.push(a.slice(i,i+3));if(F.some(c=>new Set(c.map(Math.abs)).size!==3))continue;let B=basis(F,6);if(B.R!==6)continue;let j=[0,1,2,3,4,5,6,7].find(j=>!B.ids.includes(j));let seen=new Set([0]);for(let i=0;i<6;i++)for(let k=0;k<8;k++)if(k!==j&&F[k].some(l=>seen.has(Math.abs(l)-1)))for(let l of F[k])seen.add(Math.abs(l)-1);if(seen.size!==6)continue;return {F,j}}throw Error("generator exhausted")}
 function ring(q){let {F,j}=block(),base=F[j][0],out=[];for(let k=0;k<q;k++){let f=F.map(c=>c.map(l=>Math.sign(l)*(Math.abs(l)+6*k)));f[j][0]=Math.sign(base)*(Math.abs(base)+6*((k+1)%q));out.push(...f)}return out}
 function bks(){let F=[],next=4;function S(a,b,c){let x=next++,y=next++,z=next++;F.push([a,-x,y],[b,-y,z],[c,x,-z],[x,y,z],[-x,-y,-z])}S(1,2,2);S(1,-2,-2);S(-1,3,3);S(-1,-3,-3);return F}
 function min(F,n){let z=0;for(let x=0n;x<(1n<<BigInt(n));x++)if(val(F,x,[])[0]===0)z++;return z}
 let rows=[];function test(name,F,n,t,pins,full){strict(F,n);let B=basis(F,n);let a=local(F,n,B,pins,t),b=brute(F,n,B,pins,t,full);equal(a.hist,b);let hs=[...a.hist].sort().map(([k,v])=>[k,String(v)]);rows.push({name,n,m:F.length,Ncanonical:8*JSON.stringify(F).length,t,pins,rank:a.R,nullity:a.g,degree:a.maxDegree,connected:a.connected,reference:full?"full-original":"sparse-basis",hist:hs,total:String([...a.hist.values()].reduce((x,y)=>x+y,0n)),formula:F})}
 const fixed=block(),B0=basis(fixed.F,6),basisIds=B0.ids.slice(),j=fixed.j;
 function fixedRing(q){let first=[],last=[],l=fixed.F[j][0];for(let k=0;k<q;k++){let f=fixed.F.map(c=>c.map(x=>Math.sign(x)*(Math.abs(x)+6*k)));f[j][0]=Math.sign(l)*(Math.abs(l)+6*((k+1)%q));for(let i of basisIds)first.push(f[i]);for(let i=0;i<8;i++)if(!basisIds.includes(i))last.push(f[i])}return first.concat(last)}
 for(let q of [1,2,4,8,16,32]){let F=fixedRing(q),n=q*6,G=[Array.from({length:n},(_,i)=>i),Array.from({length:n},(_,i)=>i).filter(i=>i%3===0)];test("fixed-local-inverse-ring-"+q,F,n,2,G,q<=2);let rr=rows[rows.length-1];if(rr.rank!==n||rr.degree>17)throw Error("local inverse promise failed")}
 return {stats,rows:rows.map(({formula,...r})=>r),fixtures:rows.map(r=>({name:r.name,formula:r.formula,pins:r.pins,t:r.t,n:r.n}))};
}
console.log(JSON.stringify(run(),null,2));
