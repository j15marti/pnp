"use strict";
function run(){
function assert(v,msg){if(!v)throw Error(msg)}
function U(a,b,c){return [1,a,b,c]}
function D(a,b,c){return [-1,a,b,c]}
function make(t){let n=t+1,clauses=[];const fresh=()=>n++;for(let i=0;i<t;i++){const z=fresh();clauses.push(U(i+1,i,z),U(z,i,i+1))}return {t,fresh,clauses,count:()=>n}}
function bank(F,Q){const r=F.fresh(),a=Q[0],b=Q[Q.length-1],C=[U(r,a,a+1),D(r,b,b+1)],priv=[r];for(let i=0;i+1<Q.length;i++){const u=F.fresh();priv.push(u);C.push(U(Q[i]+1,r,u),D(Q[i+1],r,u))}F.clauses.push(...C);return {r,C,priv}}
function pairFamily(m){const F=make(2*m),r=bank(F,Array.from({length:m},(_,i)=>2*i)).r,s=bank(F,Array.from({length:m},(_,i)=>2*i+1)).r;for(let i=1;i<m;i++){const p=2*i,u=F.fresh(),v=F.fresh();F.clauses.push(U(p,r,u),D(p,s,u),U(p,s,v),D(p,r,v))}return F}
function pins(t,mask){let a=[1];for(let i=0;i<t;i++)a.push(a[i]+1+((mask>>i)&1));return a}
function sat(F,P){const x=P[P.length-1],w=x-1,n=(F.count()-P.length)*w,V=2*n,g=Array.from({length:V},()=>[]),h=Array.from({length:V},()=>[]);let bad=false;
const th=(v,k)=>k<=1?true:k>x?false:v<P.length?P[v]>=k:2*((v-P.length)*w+k-2);
const neg=a=>typeof a==="boolean"?!a:a^1;
const lt=(a,b)=>a<P.length?th(b,P[a]+1):b<P.length?neg(th(a,P[b])):(()=>{throw Error("uncovered")})();
function clause(a,b){if(a===true||b===true)return;if(a===false)a=b;if(b===false)b=a;if(a===false){bad=true;return}for(const [u,v] of [[neg(a),b],[neg(b),a]]){g[u].push(v);h[v].push(u)}}
for(let i=P.length;i<F.count();i++)for(let k=2;k<x;k++)clause(neg(th(i,k+1)),th(i,k));
for(const [d,a,b,c] of F.clauses){assert(new Set([a,b,c]).size===3,"proper");clause(d===1?lt(b,a):lt(a,b),d===1?lt(c,a):lt(a,c))}
if(bad)return false;const seen=new Uint8Array(V),order=[],comp=new Int32Array(V).fill(-1);
function dfs(u){seen[u]=1;for(const v of g[u])if(!seen[v])dfs(v);order.push(u)}
function dfs2(u,j){comp[u]=j;for(const v of h[u])if(comp[v]<0)dfs2(v,j)}
for(let u=0;u<V;u++)if(!seen[u])dfs(u);let j=0;for(let i=order.length-1;i>=0;i--)if(comp[order[i]]<0)dfs2(order[i],j++);for(let u=0;u<V;u+=2)if(comp[u]===comp[u+1])return false;return true}
const hit=(q,M)=>q.some(i=>(M>>i)&1),pop=M=>{let s=0;for(;M;M>>=1)s+=M&1;return s};
let local=0,energy=0,profiles=0,hypergraphs=0,pairProfiles=0,minimal=0;
for(let t=1;t<=5;t++)for(let Q=1;Q<(1<<t);Q++){const q=Array.from({length:t},(_,i)=>i).filter(i=>(Q>>i)&1);const F=make(t),B=bank(F,q);
for(let M=0;M<(1<<t);M++){const P=pins(t,M),x=P[t];let best=Infinity;const val=P.slice();const violated=([d,a,b,c])=>+(d*(val[a]-val[b])<=0&&d*(val[a]-val[c])<=0);
for(let r=1;r<=x;r++){val[B.r]=r;let cost=violated(B.C[0])+violated(B.C[1]);for(let i=1;i<B.priv.length;i++){let qmin=2;for(let u=1;u<=x;u++){val[B.priv[i]]=u;qmin=Math.min(qmin,violated(B.C[2*i])+violated(B.C[2*i+1]));local++}cost+=qmin}best=Math.min(best,cost)}
assert(best===+!hit(q,M),"energy");energy++;assert(sat(F,P)===hit(q,M),"single profile");profiles++}}
for(let t=1;t<=3;t++){const qs=Array.from({length:(1<<t)-1},(_,Q)=>Array.from({length:t},(_,i)=>i).filter(i=>((Q+1)>>i)&1));for(let H=0;H<(1<<qs.length);H++){const F=make(t),Q=qs.filter((_,i)=>(H>>i)&1);for(const q of Q)bank(F,q);let got=Infinity,want=Infinity;for(let M=0;M<(1<<t);M++){const b=sat(F,pins(t,M)),e=Q.every(q=>hit(q,M));assert(b===e,"hypergraph");if(b)got=Math.min(got,pop(M));if(e)want=Math.min(want,pop(M));profiles++}assert(got===want,"height");hypergraphs++}}
for(let m=1;m<=7;m++){const F=pairFamily(m),t=2*m,A=(1<<t)-1,truth=[];for(let M=0;M<=A;M++){const expected=Array.from({length:m},(_,i)=>((M>>(2*i))&3)===3).some(Boolean);const actual=sat(F,pins(t,M));assert(actual===expected,"paired profile");truth[M]=actual;pairProfiles++}let cnt=0;for(let Q=1;Q<=A;Q++)if(!truth[A^Q]&&Array.from({length:t},(_,i)=>i).filter(i=>(Q>>i)&1).every(i=>truth[(A^Q)|(1<<i)]))cnt++;assert(cnt===2**m,"minimal conflict count");minimal+=cnt;assert(F.count()===8*m-1&&F.clauses.length===12*m-4,"sizes")}
return {local,energy,profiles,hypergraphs,pairProfiles,minimal,discrepancies:0}
}
console.log(JSON.stringify(run(),null,2));
