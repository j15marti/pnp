'use strict';
function check(){
 const gcd=(a,b)=>b?gcd(b,a%b):a<0n?-a:a;
 const f=(a,b=1n)=>{a=BigInt(a);b=BigInt(b);if(!b)throw Error("zero");if(b<0n){a=-a;b=-b}const g=gcd(a,b);return [a/g,b/g]};
 const add=(a,b)=>f(a[0]*b[1]+b[0]*a[1],a[1]*b[1]),mul=(a,b)=>f(a[0]*b[0],a[1]*b[1]),div=(a,b)=>f(a[0]*b[1],a[1]*b[0]),neg=a=>f(-a[0],a[1]),sub=(a,b)=>add(a,neg(b)),cmp=(a,b)=>a[0]*b[1]-b[0]*a[1],min=(a,b)=>cmp(a,b)<=0n?a:b,max=(a,b)=>cmp(a,b)>=0n?a:b;
 const one=f(1),zero=f(0),inv=a=>div(one,a);let seed=12345;
 const rng=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
 const assert=(x)=>{if(!x)throw Error("discrepancy")};
 // Store reciprocal exponential coefficient A=1/a, polynomial exponent b.
 const compose=(l,r)=>[add(r[0],div(l[0],r[1])),mul(l[1],r[1])];
 const rho=l=>div(l[0],sub(one,inv(l[1])));
 const tree=ls=>ls.length===1?ls[0]:((i)=>compose(tree(ls.slice(0,i)),tree(ls.slice(i))))(1+rng(ls.length-1));
 const fold=ls=>ls.reduce(compose);
 let trees=0,orders=0,slices=0,homogeneous=0,rankCases=0,rankRows=0;
 for(let z=0;z<1500;z++){
  const leaves=Array.from({length:2+rng(9)},()=>[f(1+rng(9),1+rng(9)),f(2+rng(9),1+rng(1)+0)]);
  const t=tree(leaves), g=fold(leaves);
  assert(cmp(t[0],g[0])===0n&&cmp(t[1],g[1])===0n);trees++;
  const rr=leaves.map(rho), rt=rho(t);
  assert(cmp(rt,rr.reduce(min))>=0n&&cmp(rt,rr.reduce(max))<=0n);
  const sorted=leaves.slice().sort((a,b)=>cmp(rho(a),rho(b))<0n?-1:cmp(rho(a),rho(b))>0n?1:0);
  assert(cmp(fold(sorted)[0],t[0])>=0n);orders++;
 }
 for(let p=2;p<=12;p++)for(let L=1;L<=32;L++){
  const leaf=[f(2,3),f(p)],t=fold(Array(L).fill(leaf));
  assert(cmp(t[0],mul(leaf[0],div(sub(one,inv(t[1])),sub(one,inv(leaf[1])))))===0n);homogeneous++;
 }
 for(let p=1;p<=12;p++)for(let i=0;i<=40;i++)for(let j=0;j<=40;j++){
  const P=f(p),c1=f(i,8),c2=f(j,8),a=min(P,add(one,c1));
  const out=mul(a,min(P,add(one,div(c2,a))));
  assert(cmp(out,min(P,add(one,add(c1,c2))))>=0n);slices++;
 }
 // Pivot factorization: rows are bit-packed truth tables; augmented row all ones.
 function rank(rows){let b=[];for(let x of rows){while(x){let j=x.toString(2).length-1;if(b[j]!==undefined)x^=b[j];else{b[j]=x;break}}}return b.filter(v=>v!==undefined).length}
 for(let n=1;n<=8;n*=2){
  const M=1<<n;
  const rows=[];for(let x=0;x<M;x++){let r=0n;for(let y=0;y<M;y++)for(let i=0;i<n;i++)if(((x^y)>>i&1)===0)r|=1n<<BigInt(y*n+i);rows.push(r)}
  assert(rank(rows)<=2*n+1);
  assert(rank(Array.from({length:M},(_,x)=>1n<<BigInt(x)))===M);rankCases++;
 }
 for(let t=0;t<1000;t++){
  const nr=1+rng(12),nc=1+rng(12);
  const cols=Array.from({length:nc},()=>BigInt(rng(1<<nr))|(1n<<BigInt(nr)));
  let basis=[];for(let c of cols)if(rank([...basis,c])>basis.length)basis.push(c);
  for(let i=0;i<nr;i++){
   const values=arr=>arr.map(c=>Number(c>>BigInt(i)&1n));
   const full=values(cols),small=values(basis);
   assert(full.some(Boolean)===small.some(Boolean)&&full.every(Boolean)===small.every(Boolean));rankRows++;
  }
 }
 return {trees,orders,homogeneous,slices,rankCases,rankRows,discrepancies:0};
}
console.log(JSON.stringify(check(),null,2));
