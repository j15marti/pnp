// M49-ACH finite controls, not formal verification.
"use strict";
let count = {power:0,tail:0,net:0,resource:0};
function ok(v,k){if(!v)throw Error(k+" assertion");count[k]++;}
let seed=0x9743c22b;
function rnd(n){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n;}
function exact(succ,t,init=0){
 const C=succ.length;let a=Array(C).fill(0n);a[init]=1n;
 for(let k=0;k<t;k++){let b=Array(C).fill(0n);for(let i=0;i<C;i++)for(const j of succ[i])b[j]+=a[i];a=b;}return a;
}
function approx(succ,t,bits,init=0){
 const C=succ.length,K=1n<<BigInt(bits);
 let A=Array.from({length:C},()=>Array(C).fill(0n));
 let R=Array.from({length:C},(_,i)=>Array.from({length:C},(_,j)=>i===j?K:0n));
 for(let i=0;i<C;i++)for(const j of succ[i])A[i][j]+=K/2n;
 function mul(X,Y){return Array.from({length:C},(_,i)=>Array.from({length:C},(_,j)=>X[i].reduce((s,x,k)=>s+x*Y[k][j],0n)/K));}
 while(t){if(t%2)R=mul(R,A);t=Math.floor(t/2);if(t)A=mul(A,A);}
 return R[init];
}
for(let C=2;C<=6;C++){
 for(let rep=0;rep<80;rep++){
 const succ=Array.from({length:C},(_,i)=>i>=C-2?[i,i]:[rnd(C),rnd(C)]);
 for(let t=0;t<=32;t++){
 const v=exact(succ,t),a=approx(succ,t,9),den=1n<<BigInt(t),K=512n;
 for(let j=0;j<C;j++){ok(a[j]*den<=v[j]*K,"power");ok(v[j]*K-a[j]*den<=BigInt(t*C)*den,"power");}
 }
 if(C<=5){const H=10*C*(2**C),v=exact(succ,H),den=1n<<BigInt(H);
 let reach=Array(C).fill(false);reach[C-1]=true;
 for(let k=0;k<C;k++)for(let i=0;i<C;i++)if(succ[i].some(j=>reach[j]))reach[i]=true;
 let live=v.reduce((a,x,i)=>a+(i!==C-1&&reach[i]?x:0n),0n);
 ok(384n*live<=den,"tail");
 }
 }
}
for(let rep=0;rep<120;rep++){
 const K=5,den=2400;let timeline=[Array(K).fill(0)];
 for(let t=1;t<100;t++)timeline.push(timeline[t-1].map(x=>Math.min(den,x+rnd(111))));
 const first=new Map();
 for(const a of timeline){
 const bucket=Math.floor(48*a.reduce((x,y)=>x+y,0)/(K*den));
 if(!first.has(bucket))first.set(bucket,a);
 const b=first.get(bucket);
 ok(first.size<=49,"net");
 for(let mask=0;mask<2**K;mask++){
 const diff=a.reduce((v,x,i)=>v+((mask>>i)&1?1:-1)*(x-b[i]),0);
 ok(48*Math.abs(diff)<=K*den,"net");
 }
 }
}
for(let s=0;s<200;s++)ok(2n**BigInt(s+15)>288n*49n*2n**BigInt(s+1),"resource");
console.log(JSON.stringify(count));
