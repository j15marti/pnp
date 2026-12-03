"use strict";
function check(){
 const stats={games:0,early:0,rankChecks:0,causalChecks:0,substitutions:0,maxQ:0,examples:0};
 function rank(a){let basis=[];for(let x of a){while(x){let j=31-Math.clz32(x);if(basis[j])x^=basis[j];else {basis[j]=x;break;}}}return basis.filter(Boolean).length}
 const span=(a,x)=>rank([...a,x])===rank(a);
 const xorCols=(a,x)=>a.reduce((v,c,i)=>((x>>i)&1)?v^c:v,0);
 function game(n,u,terminal){function r(i,x){if(i===n)return terminal(x);const l=r(i+1,x),h=r(i+1,x|(1<<i));return (u>>i)&1?l&&h:l||h;}return r(0,0)}
 function one(H,B,m,l,c,u,P,checkSub=false){
  const n=H.length, seen=new Set(), comps=[];
  for(let i=0;i<n;i++){if(seen.has(i))continue;let J=[i],mask=H[i];seen.add(i);for(let j=0;j<J.length;j++){for(let a=0;a<n;a++)if(!seen.has(a)&&(H[a]&mask)){seen.add(a);J.push(a);mask|=H[a];}}J.sort((a,b)=>a-b);comps.push({J,mask})}
  let covered=0, bad=false, pivots=[],free=[],C=Array(n).fill(0),offset=0, base=0;
  for(const {J,mask} of comps){
   covered|=mask;const K=[];
   for(let j=J.length-1;j>=0;j--){const i=J[j];if(!span(K.map(k=>H[k]),H[i]))K.push(i);else {free.push(i);stats.causalChecks++;if(!span(K.map(k=>H[k]),H[i]))throw Error("causality");}}
   pivots.push(...K);const A=K.map(k=>H[k]);if(!span(A,c&mask)){bad=true;continue;}
   for(let j=0;j<K.length;j++)if(!span(A.filter((_,a)=>a!==j),c&mask))base|=1<<K[j];
   if(K.some(i=>((u>>i)&1)))bad=true;
   for(let b=0;b<l;b++){
    const A1=K.map(k=>H[k]|(((B[k]>>b)&1)<<m));
    if(!span(A1,c&mask))offset^=1<<b;
    for(const i of J)if(!K.includes(i)&&!span(A1,H[i]|(((B[i]>>b)&1)<<m)))C[i]|=1<<b;
   }
  }
  if(c&~covered)bad=true;
  stats.games++;
  const expected=game(n,u,x=>xorCols(H,x)===c&&P[xorCols(B,x)]);
  if(bad){stats.early++;if(expected)throw Error("bad early rejection");return}
  if(xorCols(H,base)!==c||xorCols(B,base)!==offset)throw Error("offset");
  const q=rank(C);stats.maxQ=Math.max(stats.maxQ,q);stats.rankChecks++;
  if(q!==rank(H.map((x,i)=>x|(B[i]<<m)))-rank(H))throw Error("rank identity");
  free.sort((a,b)=>a-b);
  if(checkSub){for(let f=0;f<(1<<free.length);f++){let x=base;for(let j=0;j<free.length;j++)if((f>>j)&1){let i=free[j];x^=1<<i;for(const k of pivots){let comp=comps.find(z=>z.J.includes(i));if(!comp.J.includes(k))continue;const K=pivots.filter(a=>comp.J.includes(a));if(!span(K.filter(a=>a!==k).map(a=>H[a]),H[i])){if(k<i)throw Error("future dependency");x^=1<<k;}}}let y=offset;free.forEach((i,j)=>{if((f>>j)&1)y^=C[i]});stats.substitutions++;if(xorCols(H,x)!==c||xorCols(B,x)!==y)throw Error("substitution");}}
  let R=[];for(let j=free.length-1;j>=0;j--){let i=free[j];if(!span(R.map(k=>C[k]),C[i]))R.push(i)}R.reverse();if(R.length!==q)throw Error("quotient size");
  const actual=game(q,R.reduce((v,i,j)=>v|(((u>>i)&1)<<j),0),x=>P[offset^xorCols(R.map(i=>C[i]),x)]);
  if(actual!==expected)throw Error("game mismatch");
 }
 for(let m=0;m<=2;m++)for(let hm=0;hm<(1<<(3*m));hm++)for(let c=0;c<(1<<m);c++)for(let u=0;u<8;u++)for(let b=0;b<8;b++)for(let p=0;p<4;p++){
   one(Array.from({length:3},(_,i)=>(hm>>(m*i))&((1<<m)-1)),Array.from({length:3},(_,i)=>(b>>i)&1),m,1,c,u,[!!(p&1),!!(p&2)]);
 }
 let seed=0x5284151;function rand(n){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n}
 for(let t=0;t<3000;t++){let n=1+rand(9),m=rand(6),l=rand(5),H=Array.from({length:n},()=>rand(1<<m)),B=Array.from({length:n},()=>rand(1<<l)),c=rand(1<<m),u=rand(1<<n),P=Array.from({length:1<<l},()=>!!rand(2));one(H,B,m,l,c,u,P,true)}
 for(let t=0;t<200;t++){const H=[1,2,4,8,1,2,4,8],B=[17,18,20,24,1,2,4,8];one(H,B,4,5,t%16,t%16,Array.from({length:32},(_,i)=>!!((i>>4)&1)),true);stats.examples++}
 return stats;
}
console.log(JSON.stringify(check(), null, 2));
