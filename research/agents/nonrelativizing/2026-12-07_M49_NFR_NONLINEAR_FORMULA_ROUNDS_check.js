"use strict";
function checkNFR(){
let assertions=0, cells=0, protocols=0, partitions=0, certificates=0;
function ok(b){assertions++;if(!b)throw Error("assertion "+assertions)}
const pop=x=>{let c=0;while(x){x&=x-1;c++}return c};
const dot=(a,b)=>pop(a&b)%2;
function span(v){let s=new Set([0]);for(const x of v)for(const y of [...s])s.add(x^y);return s}
for(let n=1;n<=4;n++){
 let N=1<<n, all=Array.from({length:N},(_,i)=>i), spaces=new Map([[ "0",new Set([0])]]);
 for(const v of all)for(const U of [...spaces.values()]){let T=span([...U,v]);spaces.set([...T].sort((a,b)=>a-b).join(","),T)}
 for(const U of spaces.values()){
  let K=all.filter(x=>[...U].every(u=>!dot(x,u)));
  for(const a of all.filter(a=>!U.has(a))){
   let d=Math.min(...[...U].map(u=>pop(a^u)));
   let leader=[...U].map(u=>a^u).find(e=>pop(e)===d);
   let coords=all.slice(0,n).filter(i=>leader>>i&1);
   let k=Math.log2(K.length);
   for(let b=0;b<2;b++){
    let A=K.filter(x=>dot(x,a)===b);
    for(let mask=1;mask<(1<<A.length);mask++){
     let T=A.filter((_,i)=>mask>>i&1), fixed=0;
     for(let i=0;i<n;i++)if(T.every(x=>((x^T[0])>>i&1)===0))fixed|=1<<i;
     let fiber=K.filter(x=>((x^T[0])&fixed)===0);
     if(fiber.every(x=>dot(x,a)===b)){ok(T.length<=2**(k-d));cells++}
    }
   }
   // Both parties announce all but one coordinate of the coset leader; infer the final one.
   for(const x of K.filter(x=>dot(x,a)))for(const y of K.filter(y=>!dot(y,a))){
    let rx=coords.slice(0,-1).map(i=>x>>i&1), ry=coords.slice(0,-1).map(i=>y>>i&1);
    rx.push(1^rx.reduce((s,v)=>s^v,0));ry.push(ry.reduce((s,v)=>s^v,0));
    let j=rx.findIndex((v,i)=>v!==ry[i]);ok(j>=0);ok((x>>coords[j]&1)===rx[j]&&(y>>coords[j]&1)===ry[j]);protocols++;
   }
  }
 }
}
let seed=12;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed}
for(let trial=0;trial<4000;trial++){
 let N=8,A=[],B=[];for(let x=0;x<N;x++){let v=(rand()>>>16)%3;if(v===1)A.push(x);if(v===2)B.push(x)}
 function build(A,B,r){
  if(!r){let v=rand()&255;for(const x of A)v|=1<<x;for(const x of B)v&=~(1<<x);return x=>v>>x&1}
  let aa=[[],[]],bb=[[],[]];for(const x of A)aa[(rand()>>>16)&1].push(x);for(const x of B)bb[(rand()>>>16)&1].push(x);
  let f=aa.map(a=>bb.map(b=>build(a,b,r-1)));let swap=(rand()>>>16)&1;
  let g=x=>Number(swap?bb.every((_,j)=>aa.some((_,i)=>f[i][j](x))):aa.some((_,i)=>bb.every((_,j)=>f[i][j](x))));
  for(const x of A)ok(g(x)===1);for(const x of B)ok(g(x)===0);partitions++;return g
 }
 build(A,B,2);
}
// Partial-domain cylinder counting; excluded sources have label -1.
for(let trial=0;trial<300;trial++){
 let n=5,N=1<<n,lab=Array.from({length:N},()=>((rand()>>>16)%3)-1);
 for(let q=0;q<=2;q++){
  let sets=Array.from({length:N},(_,i)=>i).filter(s=>pop(s)<=q), cnt=0;
  for(let x=0;x<N;x++)if(lab[x]>=0)for(let a=0;a<N;a++){
   if(sets.some(s=>lab.every((l,y)=>l!==lab[x]||((x^y)&s)!==0||dot(a,x^y)===0)))cnt++;
  }
  let V=sets.reduce((s,x)=>s+2**pop(x),0);ok(cnt<=2*V*N);certificates++;
 }
}
// Packing/cover gap: all nonzero columns of F2^3 except 111.
let cols=[1,2,3,4,5,6],N=64;
let sy=x=>cols.reduce((s,c,i)=>s^((x>>i&1)?c:0),0);
let d=Math.min(...Array.from({length:N},(_,i)=>i).filter(x=>sy(x)===7).map(pop));
let odd=[1,2,3,4,5,6,7].filter(h=>dot(h,7)).map(h=>cols.reduce((s,c,i)=>s|(dot(h,c)<<i),0));
ok(d===2);for(let i=0;i<odd.length;i++)for(let j=i+1;j<odd.length;j++)ok((odd[i]&odd[j])!==0);
return {assertions,cells,protocols,partitions,certificates,packingGap:{d,packing:1}};
}
console.log(JSON.stringify(checkNFR(),null,2));
