"use strict";
// Exact finite checker; no SAT oracle. Run with Node.js.
function run(){
const assert=(p,m)=>{if(!p)throw Error(m)}, bits=(s,n)=>Array.from({length:n},(_,i)=>(s>>i)&1),sum=a=>a.reduce((x,y)=>x+y,0);
const pop=x=>{let c=0;while(x){c+=x&1;x>>>=1}return c};
function H(d,z){let v=-Math.abs(sum(d.map((a,i)=>a*z[i])));for(let i=0;i<d.length;i++)for(let j=i+1;j<d.length;j++)if(d[i]*d[j]<0)v+=Math.min(Math.abs(d[i]),Math.abs(d[j]))*Math.abs(z[i]-z[j]);return v;}
function mob(a,n){a=a.slice();for(let i=0;i<n;i++)for(let s=0;s<1<<n;s++)if(s&(1<<i))a[s]-=a[s^(1<<i)];return a;}
function compile(d){
const a=mob(Array.from({length:16},(_,s)=>H(d,bits(s,4))),4);
for(let s=0;s<16;s++)if(pop(s)===2)assert(a[s]===0,"pair coefficient");
let A=Array.from({length:4},(_,i)=>-a[15^(1<<i)]),Q=a[15],terms=[];
const add=(w,t,v)=>{if(w>0)terms.push({w,t,v})};
assert(A.every(x=>x>=0),"triple");
if(Q>0){const o=[0,1,2,3].sort((i,j)=>A[i]-A[j]);assert(Q<=A[o[0]]+A[o[1]],"quartic");
const alpha=Math.min(A[o[0]],Q/2);add(alpha,2,[1,1,1,1]);A=A.map(x=>x-alpha);Q-=2*alpha;
if(Q>0){const r=o[0];add(Q,3,A.map((_,i)=>i===r?2:1));A=A.map((x,i)=>i===r?x:x-Q);Q=0;}}
assert(A.every(x=>x>=0),"remaining");
for(let i=0;i<4;i++)add(A[i],2,A.map((_,j)=>+(j!==i)));
if(Q<0)add(-Q,3,[1,1,1,1]);assert(terms.length<=6,"aux cap");
return {u:A.map((_,i)=>a[1<<i]),terms};}
let columns=0,words=0,auxChoices=0,maxAux=0;
for(let k=0;k<7**4;k++){let q=k,d=[];for(let i=0;i<4;i++){d.push(q%7-3);q=Math.floor(q/7)}const c=compile(d);columns++;maxAux=Math.max(maxAux,c.terms.length);
for(let s=0;s<16;s++){const z=bits(s,4);let m=Infinity;for(let a=0;a<1<<c.terms.length;a++){m=Math.min(m,sum(c.u.map((u,i)=>u*z[i]))+sum(c.terms.map(({w,t,v},i)=>w*((a>>i)&1)*(t-sum(v.map((x,j)=>x*z[j]))))));auxChoices++;}assert(m===H(d,z),"pointwise");words++;}}
function cut(unary,edges){
const n=unary.length,S=n,T=n+1,N=n+2,C=Array.from({length:N},()=>Array(N).fill(0));let offset=0,flow=0;
for(let i=0;i<n;i++){const u=unary[i];assert(Number.isSafeInteger(u),"unary");if(u>=0)C[i][T]+=u;else{C[S][i]-=u;offset+=u}}
for(const [i,j,c] of edges){assert(Number.isSafeInteger(c)&&c>=0,"edge");C[i][j]+=c;C[j][i]+=c;}
while(true){const p=Array(N).fill(-1),q=[S];p[S]=S;for(let k=0;k<q.length&&p[T]<0;k++)for(let v=0;v<N;v++)if(p[v]<0&&C[q[k]][v]>0){p[v]=q[k];q.push(v)}
if(p[T]<0)return {value:offset+flow,z:p.slice(0,n).map(x=>+(x>=0))};
let f=Infinity;for(let v=T;v!==S;v=p[v])f=Math.min(f,C[p[v]][v]);for(let v=T;v!==S;v=p[v]){C[p[v]][v]-=f;C[v][p[v]]+=f;}flow+=f;}}
let seed=271828183;function rand(n){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n;}
let flows=0,globalWords=0,reconstructed=0;
for(let trial=0;trial<200;trial++){const n=4+rand(6),h=Array.from({length:n},()=>rand(13)-6),u=h.map(x=>2*x),edges=[],B=Array.from({length:n},()=>Array(n).fill(0)),cs=[];
for(let k=0,lim=1+rand(12);k<lim;k++){const ix=[];while(ix.length<4){const i=rand(n);if(!ix.includes(i))ix.push(i)}const d=Array.from({length:4},()=>rand(11)-5),c=compile(d);cs.push({ix,d});
for(let j=0;j<4;j++){u[ix[j]]+=2*c.u[j];for(let l=j+1;l<4;l++)if(d[j]*d[l]<0)B[Math.min(ix[j],ix[l])][Math.max(ix[j],ix[l])]+=Math.min(Math.abs(d[j]),Math.abs(d[l]));}
for(const {w,t,v} of c.terms){const q=u.length;u.push(2*w*t-w*sum(v));for(let j=0;j<4;j++)if(v[j]){u[ix[j]]-=w*v[j];edges.push([q,ix[j],w*v[j]])}}}
for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const e=rand(4);if(e)edges.push([i,j,2*e]);B[i][j]+=e;}
function orig(z){let a=sum(h.map((x,i)=>x*z[i]));for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)a+=B[i][j]*Math.abs(z[i]-z[j]);for(const {ix,d} of cs)a-=Math.abs(sum(d.map((x,k)=>x*z[ix[k]])));return a;}
let opt=Infinity;for(let s=0;s<1<<n;s++){opt=Math.min(opt,orig(bits(s,n)));globalWords++}
const sol=cut(u,edges);assert(sol.value===2*opt,"flow");assert(orig(sol.z.slice(0,n))===opt,"witness");flows++;reconstructed++;}
const d=[1,1,-1,-1,-1],F=z=>H(d,z)+z[4],vals=Array.from({length:32},(_,s)=>F(bits(s,5)));assert(Math.min(...vals)===0,"anchor");
let derivatives=0,strictPairs=0;for(let i=0;i<5;i++)for(let j=i+1;j<5;j++){let strict=false;for(let s=0;s<32;s++)if(!(s&(1<<i))&&!(s&(1<<j))){const x=vals[s|(1<<i)|(1<<j)]-vals[s|(1<<i)]-vals[s|(1<<j)]+vals[s];assert(x<=0,"submod");strict ||=x<0;derivatives++;}strictPairs+=+strict;}assert(strictPairs===10,"switching rigidity");
const a=mob(Array.from({length:16},(_,s)=>F([...bits(s,4),1])),4),sep=a[3]+a[12]+a[7]+a[11];assert(sep===2,"Sep");
// Independently constructed cardinality-preserving monotone map on the five-bit lattice.
// Integer indices encode each column top-to-bottom, most significant bit first.
const map=[0,1,1,3,1,3,5,7,2,3,3,7,3,11,7,15,2,3,3,19,3,7,7,23,6,7,7,23,7,15,15,31];
let hammingChecks=0;for(let x=0;x<32;x++){assert(pop(map[x])===pop(x),"weight");for(let y=0;y<32;y++){assert(pop(map[x]^map[y])<=pop(x^y),"Hamming");hammingChecks++;}}
const X=[[1,0,1,0],[0,1,1,0],[0,1,0,1],[1,0,0,1],[1,1,0,0]],Y=Array.from({length:5},()=>Array(4).fill(0));for(let j=0;j<4;j++){const x=parseInt(X.map(r=>r[j]).join(""),2);for(let i=0;i<5;i++)Y[i][j]=(map[x]>>(4-i))&1;}
const inputSum=sum(X.map(z=>F([...z,1]))),outputSum=sum(Y.map(z=>F([...z,1])));assert(inputSum===16&&outputSum===18,"multimorphism");
const nae=(a,b,c)=>+(a===b&&b===c);let faithfulChecks=0;for(const eta of [-1,1])for(const a of [-1,1])for(const b of [-1,1])for(const g of [-1,1]){let m=Infinity;for(let s=0;s<64;s++){const p=bits(s,6).map(x=>2*x-1),cl=[[a,eta*b,p[0]],[a,eta*b,-p[0]],[-a,-eta*b,p[1]],[-a,-eta*b,-p[1]]];let e=0;for(let i=0;i<4;i++)e+=nae(cl[i][0],cl[i][1],p[i+2])+nae(-p[i+2],cl[i][2],g);m=Math.min(m,e);}assert(m===(1+eta*a*b)/2,"faithful");faithfulChecks++;}
return {columns,words,auxChoices,maxAux,flows,globalWords,reconstructed,derivatives,strictPairs,sep,hammingChecks,inputSum,outputSum,faithfulChecks,discrepancies:0};
}
console.log(JSON.stringify(run(),null,2));
