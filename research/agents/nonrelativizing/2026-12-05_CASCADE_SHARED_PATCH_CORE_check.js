// M49-SPC2 checker: node >=18, no deps.
"use strict";
let assertions=0;
function check(x){assertions++;if(!x)throw Error("check "+assertions);}
function circuit(L,points){
 const G=[]; const add=(op,a,b)=>{G.push([op,a,b]);return L+G.length-1;};
 const zero=add("zero"),one=add("one"),neg=Array.from({length:L},(_,i)=>add("not",i));
 const k=points.length,b=Math.min(L,Math.max(1,Math.floor(Math.log2(Math.max(2,k)))));
 let tables=[];
 for(let j=0;j<L;j+=b){
   let q=Math.min(b,L-j),arr=[one];
   for(let t=0;t<q;t++){let next=[];for(let a of arr){next.push(add("and",a,neg[j+t]));next.push(add("and",a,j+t));}arr=next;}
   tables.push([j,q,arr]);
 }
 let out=zero;
 for(let x of points){let z=one;for(let [j,q,a] of tables){
   let idx=0;for(let t=0;t<q;t++)idx=2*idx+((x>>(j+t))&1);
   z=add("and",z,a[idx]);
 }out=add("or",out,z);}
 return {G,out,b,L,k};
}
function evaluate(c,x){let v=Array.from({length:c.L},(_,i)=>(x>>i)&1);for(let [op,a,b] of c.G)v.push(op==="zero"?0:op==="one"?1:op==="not"?1^v[a]:op==="and"?v[a]&v[b]:v[a]|v[b]);return v[c.out];}
function verify(L,p){let c=circuit(L,p),s=new Set(p);for(let x=0;x<2**L;x++)check(evaluate(c,x)===+s.has(x));check(c.G.length<=L+2+Math.ceil(L/c.b)*(2**(c.b+1)+p.length)+p.length);}
for(let L=1;L<=3;L++)for(let m=0;m<2**(2**L);m++){let p=[];for(let x=0;x<2**L;x++)if((m>>x)&1)p.push(x);verify(L,p);}
let seed=20261205;
function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;}
for(let t=0;t<400;t++){let L=4+rnd(5),p=[];for(let x=0;x<2**L;x++)if(rnd(11)<4)p.push(x);verify(L,p);}
const pop=x=>{let t=0;while(x){x&=x-1;t++;}return t;};
for(let t=0;t<3000;t++){
 const C=1+rnd(7),J=1+rnd(7),all=(1<<J)-1,fail=Array.from({length:C},()=>1+rnd(all));let best=J+1;
 for(let m=0;m<=all;m++)if(fail.every(f=>f&m))best=Math.min(best,pop(m));
 let memo=new Map();
 function game(m){if(memo.has(m))return memo.get(m);let v=0;for(let f of fail)if(!(m&f)){let w=J+1;for(let i=0;i<J;i++)if(f&(1<<i))w=Math.min(w,1+game(m|(1<<i)));v=Math.max(v,w);}memo.set(m,v);return v;}
 check(game(0)===best);
 // Every hitting set has size at least the optimum.
 for(let m=0;m<=all;m++)if(fail.every(f=>f&m))check(pop(m)>=best);
}
for(let K=1;K<=100;K++)for(let B=1;B<=20;B++){
 let exact=0;for(let a=K;a>0;a-=B)exact+=a;
 check(2*B*exact>=K*K);
 // Forward defer additions to the final full batches.
 let a=0,acc=0,first=K%B||B;for(let b=first;a<K;b=B){a+=b;acc+=a;}check(acc===exact);
}
console.log("M49-SPC2 assertions="+assertions+" failures=0");