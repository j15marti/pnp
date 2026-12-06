// M49-RME finite controls. Node.js, no dependencies. Not an implementation of PH collapse.
"use strict";
let checks=0, subsets=0, dpCases=0;
function check(x,msg){checks++;if(!x)throw Error(msg);}
function masks(m,k){let a=[];function rec(i,left,v){if(i===m){a.push(v);return;}rec(i+1,left,v);if(left)rec(i+1,left-1,v|(1<<i));}rec(0,k,0);return a;}
function maxzeros(m,k){let M=2**m;let a=masks(m,k).map(x=>M-1-x).sort((x,y)=>x-y);return [M,...a.slice(0,-1).map(x=>M-1-x)];}
function rank(rows){let piv=new Map();for(let x of rows){while(x){let b=31-Math.clz32(x);if(piv.has(b))x^=piv.get(b);else{piv.set(b,x);break;}}}return piv.size;}
for(let m=1;m<=4;m++)for(let k=1;k<=m;k++){
 let M=2**m, mon=masks(m,k), Z=maxzeros(m,k), D=mon.length;
 let ev=Array.from({length:M},(_,x)=>mon.reduce((a,v,j)=>a|(((x&v)===v?1:0)<<j),0));
 let best=Array(D).fill(0);
 for(let S=1;S<2**M;S++){let rows=[];for(let x=0;x<M;x++)if(S&(1<<x))rows.push(ev[x]);let r=D-rank(rows);check(rows.length<=Z[r],"GHW upper");best[r]=Math.max(best[r],rows.length);subsets++;}
 for(let r=0;r<D;r++)check(best[r]===Z[r],"GHW exact");
}
function env(m,Z){let P=[1n];for(let R=1;R<Z.length;R++){let best=0n;for(let j=1;j<=R;j++){let x=BigInt(Z[j])*P[R-j]<<BigInt(m*(j-1));if(x>best)best=x;}P.push(best);}return P;}
for(let m=2;m<=10;m++)for(let k=1;k<=Math.min(3,m);k++){
 let Z=maxzeros(m,k), P=env(m,Z), M=1n<<BigInt(m), R=P.length-1;dpCases++;
 for(let a=0;a<=R;a++){if(a){check(P[a]>=(BigInt(Z[a])<<BigInt(m*(a-1))),"domination");check(P[a]<=M*P[a-1],"monotonic");}for(let b=0;a+b<=R;b++)check(P[a+b]>=P[a]*P[b],"subadditive");}
 if(k===1)for(let a=0;a<=R;a++)check(P[a]===(1n<<BigInt((m-1)*a)),"affine exact");
 if(k===2&&m>=3){check(P[R]*P[R]<=(1n<<BigInt(2*m*R-m-1)),"quadratic full lower");check(P[R]>=(1n<<BigInt(m*R-Math.ceil(R/m))),"quadratic full upper");}
}
for(let m=3;m<=24;m++){let Z=maxzeros(m,2);for(let r=0;r<Z.length;r++)check(BigInt(Z[r])**BigInt(m)<=(1n<<BigInt(m*m-r)),"quadratic slope");check(Z[m]===2**(m-1),"star equality");}
for(let m=3;m<=12;m++){let M=2**m, a=0,b=0,ab=0;for(let x=0;x<M;x++){let A=!(x&1),B=!!(x&1)||x===0;a+=A;b+=B;ab+=A&&B;}check(a===M/2&&b===M/2+1&&ab===1,"nonlinear synergy");}
console.log(JSON.stringify({checks,subsets,dpCases}));
