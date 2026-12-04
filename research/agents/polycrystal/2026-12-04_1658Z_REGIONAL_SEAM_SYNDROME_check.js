"use strict";
function checker(){
const INF=Infinity, pc=x=>{let c=0;while(x){x&=x-1;c++}return c}, arr=(n,f)=>Array.from({length:n},(_,i)=>f(i));
let seed=20261204;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
let stats={fixtures:0,targets:0,referenceSubsets:0,quotientChecks:0,pairEliminations:0,witnessChecks:0,cycleOnly:0};
function brute(n,E,T,q){let a=Array(1<<q).fill(INF);for(let m=0;m<(1<<E.length);m++){stats.referenceSubsets++;let b=0,s=0,c=0;E.forEach(([u,v,w,l],i)=>{if(m>>i&1){b^=(1<<u)^(1<<v);s^=l;c+=w}});if(b===T)a[s]=Math.min(a[s],c)}return a}
function profile(n,E,T,q,prune=true){
 const Q=1<<q, P=n*Q, adj=arr(P,()=>[]);
 for(let i=0;i<E.length;i++){const [u,v,w,l]=E[i];for(let a=0;a<Q;a++){let x=u*Q+a,y=v*Q+(a^l);adj[x].push([y,w,i]);adj[y].push([x,w,i])}}
 let ds=[],ms=[];
 for(let u=0;u<n;u++){let d=Array(P).fill(INF),m=Array(P).fill(0),used=Array(P).fill(false);d[u*Q]=0;
 for(let j=0;j<P;j++){let k=-1;for(let i=0;i<P;i++)if(!used[i]&&d[i]<INF&&(k<0||d[i]<d[k]))k=i;if(k<0)break;used[k]=true;for(const [v,w,i] of adj[k])if(d[k]+w<d[v]){d[v]=d[k]+w;m[v]=m[k]^(1<<i)}}
 ds.push(d);ms.push(m)}
 const path=(u,v)=>arr(Q,a=>[ds[u][v*Q+a],ms[u][v*Q+a]]);
 const blank=()=>arr(Q,()=>[INF,0]),one=()=>{let z=blank();z[0]=[0,0];return z};
 function conv(a,b){let z=blank();for(let i=0;i<Q;i++)for(let j=0;j<Q;j++){let d=a[i][0]+b[j][0];if(d<z[i^j][0])z[i^j]=[d,a[i][1]^b[j][1]]}return z}
 let cycle=blank();for(let u=0;u<n;u++){let p=path(u,u);for(let a=0;a<Q;a++)if(p[a][0]<cycle[a][0])cycle[a]=p[a]}
 let cl=one();for(let i=0;i<q;i++)cl=conv(cl,cycle);
 let R=arr(n,i=>i).filter(i=>T>>i&1), bank=cl;
 if(R.length%2)return blank();
 if(!R.length)stats.cycleOnly++;
 if(prune){let again=true;while(again){again=false;
 outer:for(let i=0;i<R.length;i++)for(let j=i+1;j<R.length;j++){let u=R[i],v=R[j],A=R.filter(x=>x!==u&&x!==v),ok=true;
 for(let a of A)for(let b of A)if(a!==b){let lhs=conv(path(u,v),path(a,b)),rhs=conv(path(u,a),path(v,b));for(let h=0;h<Q;h++)if(lhs[h][0]>rhs[h][0])ok=false}
 if(ok){bank=conv(bank,path(u,v));R=A;stats.pairEliminations++;again=true;break outer}
 }}}
 let memo=new Map([[0,one()]]);
 function dp(mask){if(memo.has(mask))return memo.get(mask);let i=0;while(!(mask>>i&1))i++;let z=blank();for(let j=i+1;j<R.length;j++)if(mask>>j&1){let p=conv(path(R[i],R[j]),dp(mask^(1<<i)^(1<<j)));for(let a=0;a<Q;a++)if(p[a][0]<z[a][0])z[a]=p[a]}memo.set(mask,z);return z}
 return conv(bank,dp((1<<R.length)-1));
}
function quotient(n,E,T,q){
 let adj=arr(n,()=>[]);E.forEach(([u,v,w,l])=>{if(!w){adj[u].push([v,l]);adj[v].push([u,l])}});
 let comp=Array(n).fill(-1),pot=Array(n).fill(0),nc=0;
 for(let u=0;u<n;u++)if(comp[u]<0){comp[u]=nc++;let stack=[u];while(stack.length){let v=stack.pop();for(let [z,l] of adj[v])if(comp[z]<0){comp[z]=comp[v];pot[z]=pot[v]^l;stack.push(z)}}}
 let basis=Array(q).fill(0);function red(x){for(let i=q-1;i>=0;i--)if((x>>i&1)&&basis[i])x^=basis[i];return x}
 for(let [u,v,w,l] of E)if(!w){let a=red(l^pot[u]^pot[v]);if(a){let i=q-1;while(!(a>>i&1))i--;basis[i]=a}}
 let free=arr(q,i=>i).filter(i=>!basis[i]);function pi(x){x=red(x);let a=0;free.forEach((v,i)=>{if(x>>v&1)a|=1<<i});return a}
 let shift=0,T2=0;for(let u=0;u<n;u++)if(T>>u&1){shift^=pot[u];T2^=1<<comp[u]}
 let E2=E.filter(e=>e[2]>0).map(([u,v,w,l])=>[comp[u],comp[v],w,pi(l^pot[u]^pot[v])]);
 return {n:nc,E:E2,T:T2,q:free.length,target:s=>pi(s^shift)}
}
function check(n,E,T,q){stats.fixtures++;let ref=brute(n,E,T,q),p=profile(n,E,T,q),z=quotient(n,E,T,q),pr=profile(z.n,z.E,z.T,z.q);
 for(let s=0;s<(1<<q);s++){stats.targets++;if(p[s][0]!==ref[s])throw Error("profile mismatch");if(pr[z.target(s)][0]!==ref[s])throw Error("quotient mismatch");stats.quotientChecks++;
 if(ref[s]<INF){let m=p[s][1],b=0,l=0,w=0;E.forEach(([u,v,c,k],i)=>{if(m>>i&1){b^=(1<<u)^(1<<v);l^=k;w+=c}});if(b!==T||l!==s||w!==ref[s])throw Error("bad witness");stats.witnessChecks++}}
}
for(let it=0;it<420;it++){let n=2+rnd(5),q=rnd(4),m=1+rnd(10),E=arr(m,()=>[rnd(n),rnd(n),rnd(6),rnd(1<<q)]),T=rnd(1<<n);if(pc(T)%2)T^=1;check(n,E,T,q)}
check(2,[[0,1,0,1]],3,1);
check(5,[[0,1,1,0],[2,3,1,1],[3,4,1,0],[4,2,1,0]],3,1);
check(3,[[0,1,0,0],[1,2,0,0],[2,0,0,1]],0,1);
return stats
}
console.log(JSON.stringify(checker(),null,2));
