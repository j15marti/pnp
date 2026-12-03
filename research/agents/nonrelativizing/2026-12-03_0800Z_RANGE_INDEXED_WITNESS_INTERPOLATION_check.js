// IWC-1 interpolation extension: exact small-field multiplicity checks.
const R=n=>Array.from({length:n},(_,i)=>i);
const assert=(p,m)=>{if(!p)throw Error(m)};
function mul(a,b,m,p){let c=0;while(b){if(b&1)c^=a;b>>=1;a<<=1;if(a&(1<<m))a^=p;}return c}
function masks(m,p,t){const M=1<<m, counts=Array(1<<M).fill(0);for(let s=0;s<M**t;s++){let z=s,cs=[];for(let j=0;j<t;j++){cs.push(z%M);z=Math.floor(z/M)}let mask=0;for(let x=0;x<M;x++){let y=0;for(let j=t-1;j>=0;j--)y=mul(y,x,m,p)^cs[j];mask|=(y&1)<<x}counts[mask]++}return counts}
const pop=x=>{let n=0;while(x){x&=x-1;n++}return n};
let seed=59213;function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n}
let cylinders=0, families=0, histogram=0;
for(const [l,r] of [[0,1],[1,1],[1,2],[2,1]]){const m=3,M=8,t=l+r+2,counts=masks(m,11,t);histogram++;
 for(let trial=0;trial<120;trial++){
  const supports=R(1<<l).map(()=>rnd(256));families++;
  const good=R(256).filter(f=>supports.every(S=>pop(S)<t||((f&S)!==0&&(f&S)!==S)));
  for(let I=0;I<256;I++)if(pop(I)<=r)for(let a=I;;a=(a-1)&I){
   const total=counts.reduce((sum,n,f)=>sum+((f&I)===a?n:0),0);
   const qualified=good.reduce((sum,f)=>sum+((f&I)===a?counts[f]:0),0);
   assert(total>0 && 2*qualified>=total,"conditional Good density");
   cylinders++;if(a===0)break;
  }
 }
}
console.log(JSON.stringify({histogram,families,cylinders,failures:0}));
