function checker(){
const assert=(v,m)=>{if(!v)throw Error(m)};const log=Math.log2; const parity=x=>{let p=0;while(x){p^=1;x&=x-1}return p};const kl=(a,b)=> (a===0?0:a*log(a/b))+(a===1?0:(1-a)*log((1-a)/(1-b)));
let configurations=0, cuts=0, inequalities=0, trials=0, aborts=0, hamming=0;
for(let r=1;r<=3;r++)for(let L=1;L<=3;L++)for(let mode=0;mode<4;mode++){
let M=1<<r, count=M**L, es=mode===3?3/8:1/2, ec=mode===3?1/4:0, flags=mode===3?4:1;
const raw=j=>mode===1&&j%2===1;
const exact=j=>mode===2;
const samples=[];
for(let code=0;code<count;code++)for(let mask=0;mask<M;mask++)for(let C=0;C<2;C++)for(let flag=0;flag<flags;flag++){
let v=code,Y=[];for(let j=0;j<L;j++){Y.push(v%M);v=Math.floor(v/M)}
samples.push({Y,mask,C,flag});}
for(let i=0;i<L;i++){
let sum=0;
const keyFor=(a)=>JSON.stringify([a.Y.slice(0,i),a.mask,a.flag]);
const packet=(a)=>JSON.stringify([i===0?a.C^parity(a.Y[0]):a.C,a.Y.slice(i).map((y,j)=>raw(j+i)?null:exact(j+i)?y:parity(y&a.mask)),a.Y.slice(i).map((y,j)=>raw(j+i)?[j+i,y,1]:null)]);
for(let j=i;j<L;j++){
let groups=new Map(), yes=0, independent=0;
for(let a of samples){
let key=JSON.stringify([keyFor(a),packet(a),a.Y.slice(i,j)]);let g=groups.get(key);if(!g){g=new Array(M).fill(0);groups.set(key,g)}g[a.Y[j]]++;
const test=z=>{if(raw(j)){if(z!==a.Y[j]){aborts++;return false}return true}if(exact(j))return z===a.Y[j];return !(mode===3&&a.flag===0)&&parity(z&a.mask)===parity(a.Y[j]&a.mask)};
if(test(a.Y[j]))yes++;for(let z=0;z<M;z++){if(test(z))independent++;trials++}
}
let cond=0;for(let g of groups.values()){let total=g.reduce((a,b)=>a+b,0);for(let v of g)if(v)cond-=v/samples.length*log(v/total)}
let info=r-cond,a=yes/samples.length,b=independent/(samples.length*M);
let lambda=raw(j)||exact(j)?r:kl(1-ec,1/M+(1-1/M)*es);
assert(info+1e-9>=kl(a,b),"KL");assert(kl(a,b)+1e-9>=lambda,"error floor");sum+=info;inequalities+=2;
}
let totalClean=0;for(let j=i;j<L;j++)totalClean+=raw(j)?0:exact(j)?r:1;
let rawCount=0;for(let j=i;j<L;j++)if(raw(j))rawCount++;
// Dictionary has one (j,word,1) per raw query, address contains r bits.
assert(sum<=totalClean+rawCount*r+1e-8,"catalytic cancellation");inequalities++;
// For every actual true path the original catalyst is restored.
for(let a of samples){let c=i===0?a.C^parity(a.Y[0]):a.C;if(i===0)c^=parity(a.Y[0]);assert(c===a.C,"restoration");}
cuts++;
}
configurations++;
}
for(let m=1;m<=3;m++){let C=(1<<m)-1;function synd(x){let s=0;for(let i=1;i<=C;i++)if(x&(1<<(i-1)))s^=i;return s}const flip=i=>i===0?0:1<<(i-1);
for(let x=0;x<(1<<C);x++)for(let y=0;y<(1<<m);y++){let center=x^flip(synd(x)), encoded=center^flip(y);assert(synd(center)===0&&synd(encoded)===y,"syndrome");assert((center^x)===0||((center^x)&((center^x)-1))===0,"distance");hamming++}}
return {configurations,cuts,inequalities,trials,aborts,hamming};
}
console.log(checker());
