function run(){
let seed=314159, stats={formulas:0,words:0,queries:0,subcases:0,flows:0,augmentations:0,residualPatterns:0,closures:0,auxBranches:0,verifiedWitnesses:0,spuriousUncorrected:0,failures:0}, rows=[];
function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
function energy(F,x){return F.reduce((a,c)=>a+Number(c.every(l=>x[Math.abs(l)-1]!==Number(l>0))),0)}
function gen(n,sw){let F=[];for(let s of [1,1,-1,-1]){let a=Array.from({length:n},(_,i)=>i+1);for(let i=n-1;i>0;i--){let j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}for(let i=0;i<n;i+=3)F.push(a.slice(i,i+3).map(v=>s*v))}
for(let i=0;i<sw;i++){let v=1+rnd(n),p=[],q=[];F.forEach((c,j)=>c.forEach((l,k)=>{if(l===v)p.push([j,k]);if(l===-v)q.push([j,k])}));for(let [j,k] of [p[rnd(2)],q[rnd(2)]])F[j][k]*=-1}return F}
function balance(F,n){let p=Array(n).fill(0),q=p.slice();for(let c of F){if(c.length!==3||new Set(c.map(Math.abs)).size!==3)throw Error("width");for(let l of c)(l>0?p:q)[Math.abs(l)-1]++}if(p.concat(q).some(x=>x!==2))throw Error("balance")}
function solve(F,x0,guard,e,correct=true){stats.queries++;let n=x0.length,m=F.length,S=n+m,T=S+1,V=T+1,M=m+1, bad=[],good=[], U=new Set;
for(let j=0;j<m;j++){let c=F[j],vs=c.map(l=>Math.abs(l)-1),ls=c.map(l=>Number(x0[Math.abs(l)-1]===Number(l>0)));if(ls.every(v=>v===ls[0]))good.push({vs,b:ls[0],y:n+j});else{bad.push(c);vs.forEach(v=>U.add(v))}}
let g=new Map([...guard].map(([v,b])=>[v,b^x0[v]])),u=[...U].filter(v=>!g.has(v));
function pins(p,v,b){if(p.has(v)&&p.get(v)!==b)return false;p.set(v,b);return true}
function branchBad(i,p){if(i<u.length){for(let b of [0,1]){let q=new Map(p);q.set(u[i],b);let r=branchBad(i+1,q);if(r)return r}return null}
stats.subcases++;let bc=bad.reduce((a,c)=>a+Number(c.some(l=>(p.get(Math.abs(l)-1)^x0[Math.abs(l)-1])===Number(l>0))),0),target=m-e-bc;if(target<0)return null;
let cap=Array.from({length:V},()=>Array(V).fill(0));let arc=(a,b,w)=>cap[a][b]+=w;for(let [v,b] of p)b?arc(S,v,M):arc(v,T,M);
for(let {vs,b,y} of good){if(b===0){for(let v of vs)arc(v,y,M);arc(y,T,1)}else{for(let v of vs)arc(y,v,M);arc(S,y,1)}}
let R=cap.map(r=>r.slice()),flow=0;stats.flows++;
while(true){let prev=Array(V).fill(-1),Q=[S];prev[S]=S;for(let z=0;z<Q.length&&prev[T]<0;z++){let a=Q[z];for(let b=0;b<V;b++)if(prev[b]<0&&R[a][b]>0){prev[b]=a;Q.push(b)}}if(prev[T]<0)break;let f=Infinity;for(let b=T;b!==S;b=prev[b])f=Math.min(f,R[prev[b]][b]);for(let b=T;b!==S;b=prev[b]){R[prev[b]][b]-=f;R[b][prev[b]]+=f}flow+=f;stats.augmentations++}
let D=target-flow;if(D<0)return null;
let A=[];for(let a=0;a<V;a++)for(let b=0;b<V;b++)if(R[a][b]>0)A.push([a,b,R[a][b]]);
function pattern(ids){stats.residualPatterns++;let set=new Set(ids),adj=Array.from({length:V},()=>[]),p2=new Map(p),sus=new Set;
if(!pins(p2,S,1)||!pins(p2,T,0))return null;
for(let j=0;j<A.length;j++){let[a,b]=A[j];if(set.has(j)){if(!pins(p2,a,1)||!pins(p2,b,0))return null;sus.add(a);sus.add(b)}else adj[a].push(b)}
let local=correct?good.filter(c=>sus.has(c.y)):[];
function closure(P){stats.closures++;let bits=Array(V).fill(0),Q=[];for(let[v,b]of P)if(b){bits[v]=1;Q.push(v)}for(let i=0;i<Q.length;i++)for(let w of adj[Q[i]])if(!bits[w]){if(P.get(w)===0)return null;bits[w]=1;Q.push(w)}
let x=bits.slice(0,n).map((v,i)=>v^x0[i]);if(correct){if(energy(F,x)!==e||[...guard].some(([v,b])=>x[v]!==b))throw Error("wrong witness");stats.verifiedWitnesses++}return x}
function aux(i,P){if(i===local.length)return closure(P);let {vs,b,y}=local[i];for(let mask=0;mask<8;mask++){stats.auxBranches++;let q=new Map(P),vals=vs.map((v,j)=>(mask>>j)&1),ok=vs.every((v,j)=>pins(q,v,vals[j]));let val=b?Number(vals.every(Boolean)):Number(vals.some(Boolean));if(ok&&pins(q,y,val)){let x=aux(i+1,q);if(x)return x}}return null}
return aux(0,p2)}
function choose(i,left,ids){if(left===0)return pattern(ids);for(let j=i;j<A.length;j++)if(A[j][2]<=left){let x=choose(j+1,left-A[j][2],ids.concat(j));if(x)return x}return null}
return choose(0,D,[])}
return branchBad(0,g)}
for(let n of [3,6,9,12])for(let rep=0;rep<4;rep++){let F=gen(n,rep);balance(F,n);stats.formulas++;let words=[];for(let a=0;a<2**n;a++){let x=Array.from({length:n},(_,i)=>(a>>i)&1);words.push([x,energy(F,x)]);stats.words++}let max=Math.max(...words.map(z=>z[1])),x0=words.find(z=>z[1]===max)[0];let checked=0;
for(let t=0;t<3;t++){let guard=new Map;if(t>0)for(let j=0;j<t;j++)guard.set(rnd(n),rnd(2));for(let D=0;D<=Math.min(3,max);D++){let e=max-D,want=words.some(([x,E])=>E===e&&[...guard].every(([v,b])=>x[v]===b)),got=solve(F,x0,guard,e);if(Boolean(got)!==want)throw Error("differential");checked++;if(!want&&solve(F,x0,guard,e,false))stats.spuriousUncorrected++}}
rows.push({n,rep,max,checked})}
return {stats,rows,note:"exhaustive max acquisition for small test only; no FPT VC implementation or machine-level CM"}}
console.log(JSON.stringify(run(),null,2));
