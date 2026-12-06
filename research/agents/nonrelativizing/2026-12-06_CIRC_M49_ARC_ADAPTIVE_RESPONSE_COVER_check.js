
"use strict";
let counts={family:0,certificate:0,recovery:0,policy:0,pairwise:0,singleton:0,fingerprint:0};
function ok(v){if(!v)throw Error("assertion failed")}
function pop(x){let n=0;for(;x;x&=x-1)n++;return n}
function mismatch(y,z,m){for(let i=0;i<m;i++)if(((y^z)>>i)&1)return i;return -1}
function challenge(known,vals,m){let z=vals&known;if(pop(z)%2){let i=0;while((known>>i)&1)i++;z|=1<<i}return z}
function attack(m,t,reply){let known=0,vals=0;let rounds=[];for(let j=0;j<t;j++){let z=challenge(known,vals,m),i=reply(z,j);if(!Number.isInteger(i)||i<0||i>=m||((known>>i)&1))break;rounds.push([z,i]);known|=1<<i;if(!((z>>i)&1))vals|=1<<i;}return {known,vals,rounds}}
for(let m=1;m<=3;m++){
 const N=1<<m;
 for(let f=0;f<(1<<N);f++){
  const P=[],M=[];for(let x=0;x<N;x++)(((f>>x)&1)?P:M).push(x);
  for(let mask=1;mask<(1<<M.length);mask++){
   let F=M.filter((x,j)=>(mask>>j)&1),all=F[0],diff=0;for(let x of F)diff|=all^x;
   let cube=P.every(z=>((z^all)&(~diff)&(N-1))!==0);
   let common=P.every(z=>Array.from({length:m},(_,i)=>i).some(i=>F.every(y=>((y^z)>>i)&1)));
   ok(cube===common);counts.family++;
  }
  for(let y of M){let min=m+1;for(let J=0;J<N;J++)if(P.every(z=>((y^z)&J)!==0))min=Math.min(min,pop(J));
   // Independently enumerate every possible response range by assigning allowed outputs.
   let ranges=new Set([0]);for(let z of P){let next=new Set;for(let r of ranges)for(let i=0;i<m;i++)if(((y^z)>>i)&1)next.add(r|(1<<i));ranges=next}
   ok(min===Math.min(...Array.from(ranges,pop)));counts.certificate++;
  }
 }
}
let state=0x35632f11;
function rand(n){state=(Math.imul(state,1664525)+1013904223)>>>0;return state%n}
for(let m=2;m<=10;m++){
 let N=1<<m;
 for(let y=0;y<N;y++)if(pop(y)%2){
  for(let p=0;p<3;p++){
   const a=attack(m,m-1,(z,j)=>{let opts=[];for(let i=0;i<m;i++)if(((y^z)>>i)&1)opts.push(i);return opts[p===0?0:p===1?opts.length-1:rand(opts.length)]});
   ok(a.rounds.length===m-1);let guess=a.vals;if(!(pop(guess)%2))guess|=(N-1)^a.known;ok(guess===y);counts.recovery++;
  }
 }
 for(let t=1;t<m;t++)for(let trial=0;trial<40;trial++){
   let table=Array.from({length:N},()=>rand(m+1)-1);
   const a=attack(m,t,(z,j)=>table[z]);
   let covered=0;for(let y=0;y<N;y++)if(pop(y)%2&&a.rounds.length===t&&a.rounds.every(([z,i])=>((y^z)>>i)&1))covered++;
   ok(covered<=(1<<(m-1-t)));counts.policy++;
 }
}
function mul(a,b,h,mod){let r=0;while(b){if(b&1)r^=a;b>>=1;a<<=1;if(a&(1<<h))a^=mod}return r}
function pow(a,i,h,mod){let r=1;while(i--){r=mul(r,a,h,mod)}return r}
const h=3,q=8,mod=11,m=4;
for(let x=1;x<=m;x++)for(let y=x+1;y<=m;y++){
 let c=Array(q*q).fill(0);for(let A=0;A<q;A++)for(let B=0;B<q;B++)c[(mul(A,x,h,mod)^B)*q+(mul(A,y,h,mod)^B)]++;
 ok(c.every(v=>v===1));counts.pairwise+=q*q;
}
for(let D=1;D<(1<<m);D++){
 let j=Math.ceil(Math.log2(pop(D)))+1,good=0,threshold=q>>j;
 for(let A=0;A<q;A++)for(let B=0;B<q;B++){
 let c=0;for(let i=1;i<=m;i++)if((D>>(i-1)&1)&&((mul(A,i,h,mod)^B)<threshold))c++;
 if(c===1)good++;
 }
 ok(good*16>=3*q*q);counts.singleton++;
}
for(let D=1;D<32;D++){
 let roots=0;for(let a=0;a<16;a++){let v=0;for(let i=1;i<=5;i++)if(D>>(i-1)&1)v^=pow(a,i,4,19);if(v===0)roots++}
 ok(roots<=5);counts.fingerprint++;
}
console.log(JSON.stringify(counts));
