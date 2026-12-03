'use strict';
function run(){
const assert=(v)=>{if(!v)throw Error("failed")};
const value=(qs,tt,p=0,j=0)=>j===qs.length?((tt>>p)&1):qs[j]?(value(qs,tt,2*p,j+1)&value(qs,tt,2*p+1,j+1)):(value(qs,tt,2*p,j+1)|value(qs,tt,2*p+1,j+1));
const bit=(x,i)=>(x>>i)&1;
function verify(qs,tt,a,c){
 const n=qs.length;
 if(!c(0,0))return false;
 for(let j=0;j<=n;j++)for(let p=0;p<(1<<j);p++)if(c(j,p)){
 if(j===n){if(bit(tt,p)!==a)return false;}
 else {const l=c(j+1,2*p),r=c(j+1,2*p+1);
 const own=(qs[j]===0&&a===1)||(qs[j]===1&&a===0);
 if(own?!(l||r):!(l&&r))return false;}
 }
 return true;
}
let exhaustive=0,accepted=0,games=0,residuals=0,escape=0,carryChecks=0,dualChecks=0;
for(let q=0;q<4;q++)for(let tt=0;tt<16;tt++){
 const qs=[bit(q,0),bit(q,1)],a0=value(qs,tt);
 for(let c=0;c<128;c++)for(let a=0;a<2;a++){
 const ok=verify(qs,tt,a,(j,p)=>bit(c,(1<<j)-1+p));
 assert(!ok||a===a0);accepted+=+ok;exhaustive++;
 }
}
for(let q=0;q<8;q++)for(let tt=0;tt<256;tt++){
 const qs=[bit(q,0),bit(q,1),bit(q,2)],a=value(qs,tt);
 assert(verify(qs,tt,a,(j,p)=>value(qs,tt,p,j)===a));games++;
 for(let j=0;j<=3;j++)for(let p=0;p<(1<<j);p++){
 let residualTable=0;
 for(let z=0;z<8;z++){
 const substituted=(p<<(3-j))|(z&((1<<(3-j))-1));
 residualTable|=bit(tt,substituted)<<z;
 }
 assert(value(qs,residualTable)===value(qs,tt,p,j));residuals++;
 }
 const ext=[0,...qs],matrix=255|(tt<<8);
 assert(value(ext,matrix)===1);assert(verify(ext,matrix,1,(j,p)=>j===0||p<(1<<(j-1))));
 assert(value(ext,matrix,1,1)===a);escape++;
}
let seed=1701;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
function sparseZero(terms){
 const map=new Map();for(const [e,c] of terms)map.set(e,(map.get(e)||0n)+c);
 const es=[...map.keys()].sort((a,b)=>a-b);let carry=0n;
 for(let i=0;i<es.length;i++){
 carry+=map.get(es[i]);if(i+1===es.length)return carry===0n;
 const gap=es[i+1]-es[i];
 if(carry===0n)continue;
 if(gap>carry.toString(2).length)return false;
 const pow=1n<<BigInt(gap);if(carry%pow!==0n)return false;carry/=pow;
 }return true;
}
for(let i=0;i<2000;i++){
 const terms=Array.from({length:1+rand(30)},()=>[rand(200),BigInt(rand(3)-1)]);
 if(i%2===0){const sum=terms.reduce((s,[e,c])=>s+(c<<BigInt(e)),0n);let x=sum<0n?-sum:sum,j=0;while(x){if(x&1n)terms.push([j,sum<0n?1n:-1n]);x>>=1n;j++;}}
 assert(sparseZero(terms)===(terms.reduce((s,[e,c])=>s+(c<<BigInt(e)),0n)===0n));carryChecks++;
}
for(const r of [2,4])for(let x=0;x<1<<r;x++)for(let y=0;y<1<<r;y++)for(let b=0;b<2;b++){
 let out=1;for(let z=0;z<r;z++){let inner=0;for(let t=0;t<r;t++)inner|=b?bit(x,t)&bit(y,t):1-(bit(x,z)&bit(y,z));out&=inner;}
 assert(out===((+( (x&y)===0))^b));dualChecks++;
}
return {exhaustive,accepted,games,residuals,escape,carryChecks,dualChecks,discrepancies:0};
}
console.log(JSON.stringify(run(), null, 2));
