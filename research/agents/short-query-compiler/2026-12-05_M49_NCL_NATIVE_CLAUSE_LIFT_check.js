"use strict";
// M49-NCL finite exact arithmetic checker. Run: node this_file.js
const run = ()=>{
let seed=0x49cf, counts={nativeSystems:0,columnComparisons:0,rankComparisons:0,chainAssignments:0,chainRangeChecks:0,chainMonomialChecks:0,guardedDegreeChecks:0};
const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
const assert=(v,m)=>{if(!v)throw Error(m)};
const pc=x=>{let c=0;while(x){x&=x-1;c++}return c};
function rank(a){let b=new Map();for(let v of a){while(v){let p=v.toString(2).length-1;if(b.has(p))v^=b.get(p);else{b.set(p,v);break}}}return b.size}
function violation(f,a){return f.reduce((v,c,i)=>v|((c.every(([j,b])=>((a>>j)&1)===b)?1:0)<<i),0)}
function coefColumn(f,J,n){let pos=0,neg=0;for(let i=0;i<f.length;i++)if(J>>i&1)for(let [j,b] of f[i]){if(b)pos|=1<<j;else neg|=1<<j}if(pos&neg)return 0n;let col=0n;for(let s=neg;;s=(s-1)&neg){col^=1n<<BigInt(pos|s);if(!s)break}return col}
function truthColumn(f,J,n){let t=0n;for(let a=0;a<1<<n;a++)if((violation(f,a)&J)===J)t|=1n<<BigInt(a);return t}
function mobius(t,n){for(let j=0;j<n;j++)for(let a=0;a<1<<n;a++)if((a>>j&1)&&((t>>BigInt(a^(1<<j)))&1n))t^=1n<<BigInt(a);return t}
for(let trial=0;trial<250;trial++){let n=1+rnd(5),m=1+rnd(7),f=Array.from({length:m},()=>Array.from({length:1+rnd(3)},()=>[rnd(n),rnd(2)]));counts.nativeSystems++;
for(let d=1;d<=Math.min(3,m);d++){let tc=[],cc=[];for(let J=1;J<1<<m;J++)if(pc(J)<=d){let t=truthColumn(f,J,n),c=coefColumn(f,J,n);assert(mobius(t,n)===c,"column");counts.columnComparisons++;tc.push(t);cc.push(c)}
let ones=(1n<<BigInt(1<<n))-1n;assert(rank(tc)===rank(cc),"rank");assert((rank([...tc,ones])===rank(tc))===(rank([...cc,1n])===rank(cc)),"admission");counts.rankComparisons+=2}}
for(let m=2;m<=12;m++){let actual=new Set(),max=0;for(let a=0;a<1<<(m-1);a++){const x=j=>j===0?1:j===m?0:(a>>(j-1))&1;let v=0;for(let i=0;i<m;i++)if(x(i)&&!x(i+1))v|=1<<i;actual.add(v);assert(v!==0&&!(v&(v<<1)),"chain range");let lo=0,hi=m,t=0;while(hi-lo>1){let mid=(lo+hi)>>1;t++;if(x(mid))lo=mid;else hi=mid}assert(v>>lo&1,"binary search");assert(t<=Math.ceil(Math.log2(m)),"probe cap");max=Math.max(max,t);
let mask=0;for(let i=0;i<m;i+=2){let b=((v>>i)&1)^((v>>(i+1))&1);mask|=b<<(i>>1)}assert(mask!==0,"bank");counts.chainAssignments++}
assert(max===Math.ceil(Math.log2(m)),"worst depth");
for(let v=1;v<1<<m;v++){assert(actual.has(v)===(!(v&(v<<1))),"surjectivity");counts.chainRangeChecks++}
let h=Math.ceil(m/2),t=(1n<<BigInt(1<<h))-2n,anf=mobius(t,h);assert(anf===t,"all OR monomials");counts.chainMonomialChecks+=(1<<h)-1}
function degree(V,m){if(V.includes(0))return Infinity;const one=(1n<<BigInt(V.length))-1n;let cols=[];for(let d=1;d<=m;d++){for(let J=1;J<1<<m;J++)if(pc(J)===d){let z=0n;for(let i=0;i<V.length;i++)if((V[i]&J)===J)z|=1n<<BigInt(i);cols.push(z)}if(rank([...cols,one])===rank(cols))return d}throw Error("OR must work")}
for(let k=0;k<120;k++){let m=1+rnd(3),n=1+rnd(3),V=Array.from({length:1+rnd(6)},()=>rnd(1<<m)),W=Array.from({length:1+rnd(6)},()=>rnd(1<<n));let U=[...new Set([...V,...W.map(w=>w<<m)])];assert(degree(U,m+n)===Math.max(degree(V,m),degree(W,n)),"guard union");counts.guardedDegreeChecks++}
return counts
};
console.log(JSON.stringify(run(),null,2));
