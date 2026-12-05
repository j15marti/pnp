"use strict";
// M49-FPP: numerical Chebyshev and exact finite Boolean controls; not a formal proof.
function checkFPP(){
let seed=20261205>>>0;
function rng(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
function assert(x,m){if(!x)throw Error(m);}
const cnt={cheb:0,amplify:0,margin:0,walsh:0,duel:0,cnf:0,projection:0};
function T(d,x){if(x>=1)return Math.cosh(d*Math.acosh(x));if(x<=-1)return (d%2?-1:1)*Math.cosh(d*Math.acosh(-x));return Math.cos(d*Math.acos(x));}
function params(A,B){const d=Math.ceil(Math.sqrt(B)*Math.log(8*A));const k0=Math.ceil(18*Math.log(32*d*d));return {d,k:k0+(k0%2===0?1:0),delta:1/(32*d*d)};}
function reject(p,k){let out=0,coef=1;for(let j=0;j<=k;j++){if(j<k/2)out+=coef*p**j*(1-p)**(k-j);coef*=(k-j)/(j+1);}return out;}
function C(z,B,d){return (T(d,(B+.5-2*z)/(B-.5))/T(d,(B+.5)/(B-.5)))**2;}
for(const A of [1,2,3,4,8,16,64,256,1024])for(const B of [1,2,3,4,8,16,64,256,1024]){
 const {d,k,delta}=params(A,B);
 for(let j=0;j<=100;j++){let z=B*j/100,c=C(z,B,d);assert(c>=-1e-12&&c<=1+1e-10,"bounded");if(z>=.5)assert(c<=1/(8*A)+1e-12,"suppression");cnt.cheb++;}
 for(let j=0;j<=20;j++){assert(C(B*delta*j/20,B,d)>=.75-1e-10,"stability");cnt.cheb++;}
 assert(reject(2/3,k)<=delta+1e-12,"yes amplification");assert(reject(1/3,k)>=1-delta-1e-12,"no amplification");cnt.amplify+=2;
}
for(let trial=0;trial<500;trial++){const A=1+Math.floor(rng()*12),B=1+Math.floor(rng()*12),{d,k}=params(A,B),yes=trial%2===0;let i0=Math.floor(rng()*A),j0=Math.floor(rng()*B),Q=0;
 for(let i=0;i<A;i++){let z=0;for(let j=0;j<B;j++){let p=rng();if(yes&&i===i0)p=2/3+p/3;if(!yes&&j===j0)p=p/3;z+=reject(p,k);}Q+=C(z,B,d);}
 let h=(Q-.5)/A;assert(Math.abs(h)<=1+1e-10,"bounded separator");assert(yes?h>=1/(4*A)-1e-10:h<=-1/(4*A)+1e-10,"margin");cnt.margin++;
}
function parity(x){let y=0;while(x){y^=x&1;x>>>=1;}return y;}
function wt(x){let n=0;while(x){n+=x&1;x>>>=1;}return n;}
for(let r=1;r<=7;r++)for(let t=0;t<=r;t++)for(let rep=0;rep<12;rep++){
 function tree(d){if(!d||rng()<.25)return {v:rng()<.5?0:1};return {i:Math.floor(rng()*r),a:tree(d-1),b:tree(d-1)};}
 const tr=tree(t);function f(q,x){return q.v!==undefined?q.v:f((x>>q.i)&1?q.b:q.a,x);}
 for(let u=0;u<(1<<r);u++)if(wt(u)>t){let w=0;for(let x=0;x<(1<<r);x++)w+=f(tr,x)*(parity(x&u)?-1:1);assert(w===0,"payoff degree");cnt.walsh++;}
}
for(let r=1;r<=8;r++)for(let x=0;x<(1<<r);x++)if(parity(x))for(let y=0;y<(1<<r);y++)if(!parity(y)){
 let lo=0,hi=r;const seg=(z,l,h)=>{let p=0;for(let i=l;i<h;i++)p^=(z>>i)&1;return p;};
 while(hi-lo>1){let m=Math.floor((lo+hi)/2);if(seg(x,lo,m)!==seg(y,lo,m))hi=m;else lo=m;}
 assert(((x>>lo)&1)!==((y>>lo)&1),"disputed leaf");cnt.duel++;
}
for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let c=0;c<2;c++){
 let clauses=[a||b||!c,a||!b||c,!a||b||c,!a||!b||!c];
 assert(clauses.every(Boolean)===(c===(a^b)),"XOR CNF");cnt.cnf++;
}
for(let r=1;r<=6;r++)for(let t=0;t<=r;t++)for(let rep=0;rep<10;rep++){
 const A=[];for(let x=0;x<(1<<r);x++)if(rng()<.4)A.push(x);if(!A.length)A.push(0);
 const basis=[];for(let u=0;u<(1<<r);u++)if(wt(u)<=t){let v=A.map(x=>parity(x&u)?-1:1);
 for(const w of basis){let dot=v.reduce((s,z,i)=>s+z*w[i],0);v=v.map((z,i)=>z-dot*w[i]);}
 const norm=Math.sqrt(v.reduce((s,z)=>s+z*z,0));if(norm>1e-7)basis.push(v.map(z=>z/norm));}
 let sum=0;for(let u=0;u<(1<<r);u++)for(const w of basis){let dot=A.reduce((s,x,i)=>s+w[i]*(parity(x&u)?-1:1),0);sum+=dot*dot;}
 assert(Math.abs(sum/(1<<r)-basis.length)<1e-5,"Walsh frame");cnt.projection++;
}
return cnt;
}
console.log(JSON.stringify(checkFPP()));
