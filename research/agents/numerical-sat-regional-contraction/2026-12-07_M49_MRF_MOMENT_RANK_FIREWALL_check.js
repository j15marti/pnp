// M49-MRF finite checks. Run with Node.js.
"use strict";
const assert=require("node:assert/strict");
let checks=0;
function ck(x){assert.ok(x);checks++}
function mul(a,b){let c=0;for(let i=0;i<2;i++)if((b>>i)&1)c^=a<<i;if(c&4)c^=7;return c}
function pow(a,k){let r=1;while(k--)r=mul(r,a);return r}
function digits(i,b,n){return Array.from({length:n},()=>{let a=i%b;i=Math.floor(i/b);return a})}
function prod(a){return a.reduce(mul,1)}
function rows(vals){let r=[0n,0n];vals.forEach((v,i)=>{for(let j=0;j<2;j++)if((v>>j)&1)r[j]|=1n<<BigInt(i)});return r}
function rank(v){let basis=new Map;for(let a of v){while(a){let p=a.toString(2).length-1;if(basis.has(p))a^=basis.get(p);else{basis.set(p,a);break}}}return basis.size}
function combinations(n,k,cb,start=0,a=[]){if(k===0){cb(a);return}for(let i=start;i<=n-k;i++)combinations(n,k-1,cb,i+1,[...a,i])}
for(let n=1;n<=3;n++){
 let D=2**n,M=3**n,Q=4**n;
 let exps=Array.from({length:M},(_,i)=>digits(i,3,n));
 let queries=Array.from({length:Q},(_,i)=>{let x=digits(i,4,n);return rows(exps.map(e=>prod(e.map((k,j)=>pow(x[j],k)))))});
 let target=rows(exps.map(e=>pow(2,e.filter(k=>k>0).length)));
 let weights=Array.from({length:D},(_,i)=>prod(digits(i,2,n).map(x=>x?2:3)));
 let min=Math.min(...[1,2,3].map(a=>weights.filter(w=>{let z=mul(a,w);return (z^mul(z,z))===1}).length));
 ck(min>=(2*D-2)/3);
 for(let q=0;q<D/2;q++) combinations(Q,q,ids=>{
   let A=ids.flatMap(i=>queries[i]),r=rank(A),rr=rank([...A,...target]);
   ck(rr>r);if(2*q<min)ck(rr===r+2);
 });
}
// Paired weighted encoding of every binary Boolean gate. Gate factor contains
// complement pairs for inputs; output-check factor contains output pair.
for(let t=0;t<16;t++){
 let count=0,par=0,integer=0;
 for(let i=0;i<64;i++){
  let x=digits(i,2,6);
  let gate=((t>>(x[0]+2*x[1]))&1)===x[2];
  let good=gate&&x[3]===1-x[0]&&x[4]===1-x[1]&&x[2]===1&&x[5]===1-x[2];
  if(good){count++;par^=prod(x.map(v=>v?2:3));integer+=x.reduce((a,v)=>a*(v?2:-1),1)}
 }
 let expected=digits(t,2,4).reduce((a,b)=>a+b,0);
 ck(count===expected);ck(par===(expected&1));ck(integer===(-2)**3*expected);
}
console.log(JSON.stringify({checks,status:"PASS"}));
