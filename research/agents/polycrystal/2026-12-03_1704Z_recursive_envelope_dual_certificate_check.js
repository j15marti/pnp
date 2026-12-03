(function(){
// PGC-CEP-1 exact rational regression; simplex is a checker, not a worst-case polynomial LP implementation.
"use strict";
function gcd(a,b){a=a<0n?-a:a;b=b<0n?-b:b;while(b){[a,b]=[b,a%b]}return a}
class R{constructor(n,d=1n){n=BigInt(n);d=BigInt(d);if(d<0n){n=-n;d=-d}let g=gcd(n,d);this.n=n/g;this.d=d/g}
 add(b){return new R(this.n*b.d+b.n*this.d,this.d*b.d)}
 sub(b){return new R(this.n*b.d-b.n*this.d,this.d*b.d)}
 mul(b){return new R(this.n*b.n,this.d*b.d)}
 div(b){return new R(this.n*b.d,this.d*b.n)}
 cmp(b){let a=this.n*b.d-b.n*this.d;return a<0n?-1:a>0n?1:0}}
const Z=new R(0),ONE=new R(1);let certificates=0,retainedOnly=0,maxSupport=0;let pivots=0,lp=0,checks=0,merges=0,candidates=0,maxBank=0;
function assert(c,msg){if(!c)throw Error(msg)}
// Feasible-origin primal simplex with Bland's rule. All coefficients integral.
function simplex(A,b,c){let m=b.length,n=c.length,cols=n+m;
 let T=A.map((row,i)=>[...row.map(x=>new R(x)),...Array.from({length:m},(_,j)=>i===j?ONE:Z),new R(b[i])]);
 T.push([...c.map(x=>new R(-x)),...Array(m).fill(Z),Z]);
 let basis=Array.from({length:m},(_,i)=>n+i);
 while(true){let e=T[m].findIndex((v,j)=>j<cols&&v.n<0n);if(e<0)return {opt:T[m][cols],dual:T[m].slice(n,n+m)};
 let l=-1,ratio;for(let i=0;i<m;i++)if(T[i][e].n>0n){let r=T[i][cols].div(T[i][e]);if(l<0||r.cmp(ratio)<0||(r.cmp(ratio)===0&&basis[i]<basis[l])){l=i;ratio=r}}
 assert(l>=0,"unbounded");let p=T[l][e];T[l]=T[l].map(v=>v.div(p));for(let i=0;i<=m;i++)if(i!==l&&T[i][e].n!==0n){let q=T[i][e];T[i]=T[i].map((v,j)=>v.sub(q.mul(T[l][j])))}basis[l]=e;pivots++;
 }}
function margin(i,L){lp++;let a=L[i],d=a.b.length;let dif=L.filter((_,j)=>j!==i).map(v=>({c:v.c-a.c,b:v.b.map((x,k)=>x-a.b[k])}));
 if(dif.length===1){certificates++;maxSupport=Math.max(maxSupport,1);return new R(dif[0].c+dif[0].b.reduce((s,x)=>s+Math.abs(x),0));}
 let rhs=dif.map(v=>v.c-v.b.reduce((s,x)=>s+x,0)),M=Math.max(0,...rhs.map(x=>-x))+1;
 let A=dif.map(v=>[...v.b.map(x=>-2*x),1]),b=rhs.map(x=>x+M);
 for(let j=0;j<d;j++){let row=Array(d+1).fill(0);row[j]=1;A.push(row);b.push(1)}
 let c=Array(d+1).fill(0);c[d]=1;let sol=simplex(A,b,c),v=sol.opt.sub(new R(M)),lam=sol.dual.slice(0,dif.length);
 assert(lam.every(x=>x.n>=0n)&&lam.reduce((s,x)=>s.add(x),Z).cmp(ONE)===0,"dual probability");
 let bound=lam.reduce((s,x,k)=>s.add(x.mul(new R(dif[k].c))),Z);
 for(let j=0;j<d;j++){let w=lam.reduce((s,x,k)=>s.add(x.mul(new R(dif[k].b[j]))),Z);bound=bound.add(w.n<0n?new R(-w.n,w.d):w)}
 assert(bound.cmp(v)===0,"dual exact convex mixture");certificates++;maxSupport=Math.max(maxSupport,lam.filter(x=>x.n>0n).length);return v;
}
function line(J,A,s){let n=J.length, B=Array.from({length:n},(_,i)=>i).filter(i=>!A.includes(i));
 let c=0;for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++)c+=J[A[i]][A[j]]*s[i]*s[j];
 return {c,b:B.map(j=>A.reduce((v,i,k)=>v+J[i][j]*s[k],0)),s};
}
function prune(L){let U=[...new Map(L.map(v=>[JSON.stringify([v.c,v.b]),v])).values()];if(U.length===1)return U;
 let K=U.filter((_,i)=>margin(i,U).n>0n);assert(K.length>0,"empty envelope");for(let v of U)if(!K.includes(v)){assert(margin(0,[v,...K]).n<=0n,"retained-only certificate");retainedOnly++}return K}
function build(J,A,stats,validate){let L;if(A.length===1)L=[line(J,A,[-1]),line(J,A,[1])];else{let k=Math.floor(A.length/2),P=build(J,A.slice(0,k),stats,validate),Q=build(J,A.slice(k),stats,validate);L=[];for(let a of P)for(let b of Q)L.push(line(J,A,a.s.concat(b.s)));merges++}
 candidates+=L.length;let K=prune(L);maxBank=Math.max(maxBank,K.length);stats.max=Math.max(stats.max,K.length);
 if(validate){let E=Array.from({length:2**A.length},(_,m)=>line(J,A,A.map((_,j)=>m>>j&1?1:-1)));let d=K[0].b.length;
 // Exhaustive ternary grid of continuous exterior coordinates, including every Boolean corner.
 for(let m=0;m<3**d;m++){let t=m,x=[];for(let j=0;j<d;j++){x.push(t%3-1);t=Math.floor(t/3)}let val=v=>v.c+v.b.reduce((s,b,j)=>s+b*x[j],0);assert(Math.min(...K.map(val))===Math.min(...E.map(val)),"envelope mismatch");checks++}
 }
 return K
}
function matrix(n){return Array.from({length:n},()=>Array(n).fill(0))}
function edge(J,i,j,w){J[i][j]=J[j][i]=w}
let seed=123456789;function rand(k){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%k}
let randomMax=0;
for(let t=0;t<80;t++){let n=4+t%4,J=matrix(n);for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)edge(J,i,j,rand(7)-3);let stats={max:0};let K=build(J,Array.from({length:n},(_,i)=>i),stats,true);assert(K.length===1,"root");randomMax=Math.max(randomMax,stats.max)}
let random={fixtures:80,checks,merges,candidates,lp,pivots,maxBank:randomMax};
let dense=[];
for(let n of [4,8,16]){let J=matrix(2*n);for(let i=0;i<n;i++){edge(J,i,n+i,1);for(let j=i+1;j<n;j++){edge(J,i,j,-2);edge(J,n+i,n+j,-2)}}
 let stats={max:0},before={lp,pivots,candidates};let K=build(J,Array.from({length:2*n},(_,i)=>i),stats,false);
 assert(stats.max===2,"dense bank size");assert(K[0].c===-2*n*(n-1)-n,"dense optimum");
 dense.push({n,rawFields:"2^"+n,maxBank:stats.max,energy:K[0].c,lp:lp-before.lp,pivots:pivots-before.pivots,candidates:candidates-before.candidates});
}
// Check tree-interior single-response hardness reduction.
let thresholdChecks=0,directChecks=0;
for(let n=2;n<=5;n++){let pairs=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)pairs.push([i,j]);
 for(let mask=0;mask<2**pairs.length;mask++){let es=pairs.filter((_,i)=>mask>>i&1),W=n+1,mc=0;for(let s=0;s<2**n;s++)mc=Math.max(mc,es.filter(([i,j])=>((s>>i)^(s>>j))&1).length);
 for(let K=0;K<=es.length;K++){let v=Infinity;for(let r=0;r<2;r++)for(let s=0;s<2**n;s++){let z=Array.from({length:n},(_,i)=>s>>i&1);let F=W*z.reduce((a,x)=>a+x,0)+W*z.reduce((a,x)=>a+Math.abs(x-r),0)-es.reduce((a,[i,j])=>a+Math.abs(z[i]-z[j]),0)-(W*n-K)*r;v=Math.min(v,F)}assert(v===Math.min(0,K-mc),"threshold reduction");thresholdChecks++;
 if(n<=3){let D=Infinity;for(let a=0;a<2**(es.length+1);a++){let h=a>>es.length&1?1:-1,w=es.map((_,j)=>a>>j&1?1:-1);let E=(r,s)=>-W*s.reduce((v,x)=>v+(1+r)*x,0)+es.reduce((v,[i,j],k)=>v+(s[i]-s[j])*w[k],0)+(W*n-K)*r*h;let base=E(1,Array(n).fill(1));for(let r of [-1,1])for(let s=0;s<2**n;s++){let x=Array.from({length:n},(_,i)=>s>>i&1?1:-1);D=Math.min(D,E(r,x)-base);directChecks++}}assert(D===2*v,"direct energy mismatch")}
 }}
 }
let adapterChecks=0;const NAE=(a,b,c)=>a===b&&b===c?1:0;
for(let a of [-1,1])for(let b of [-1,1])for(let c of [-1,1])for(let g of [-1,1]){let v=Math.min(...[-1,1].map(u=>NAE(a,b,u)+NAE(-u,c,g)));assert(v===+(a===g&&b===g&&c===g),"NAE");adapterChecks++}
let output={random,dense,thresholdChecks,directChecks,adapterChecks,certificates,retainedOnly,maxSupport,discrepancies:0};
if(typeof console!=="undefined")console.log(JSON.stringify(output,null,2));
return output;
})();
