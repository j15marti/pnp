// M49-SBC finite controls. Run: node this_file.js
const checker = function(){
const assert=(x)=>{if(!x)throw Error("assertion failed")};
let markov=0, reset=0, bellman=0, dual=0;
function det(a){if(a.length===0)return 1n;if(a.length===1)return a[0][0];return a[0].reduce((s,v,j)=>s+(j%2?-1n:1n)*v*det(a.slice(1).map(row=>row.filter((_,i)=>i!==j))),0n)}
function checkChain(trans){
 const k=trans.length, yes=k, no=k+1;
 let live=new Set([yes]);for(let i=0;i<k;i++)for(let v=0;v<k;v++)if(trans[v].some(w=>live.has(w)))live.add(v);
 const A=trans.map((pair,i)=>Array.from({length:k},(_,j)=>BigInt(live.has(i)?(2*(i===j)-pair.filter(v=>v===j&&live.has(j)).length):Number(i===j))));
 const B=trans.map((pair,i)=>BigInt(live.has(i)?pair.filter(v=>v===yes).length:0));
 const den=det(A);assert(den>0n);markov++;
 const nums=Array.from({length:k},(_,j)=>det(A.map((row,i)=>row.map((v,h)=>h===j?B[i]:v))));
 for(let i=0;i<k;i++){assert(nums[i]>=0n&&nums[i]<=den);assert(A[i].reduce((s,v,j)=>s+v*nums[j],0n)===B[i]*den);markov+=2}
 let p=Array.from({length:k},()=>0n), d=1n;
 for(let t=0;t<128;t++){p=trans.map(pair=>pair.reduce((s,v)=>s+(v===yes?d:v===no?0n:p[v]),0n));d*=2n;}
 for(let i=0;i<k;i++){let diff=nums[i]*d-p[i]*den;assert(diff>=0n);assert(diff*64n<=den*d);markov+=2}
}
for(let v=0;v<256;v++){let q=v;const tr=Array.from({length:2},()=>Array.from({length:2},()=>{let d=q%4;q=Math.floor(q/4);return d}));checkChain(tr)}
let seed=731;const rng=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed};
for(let i=0;i<512;i++)checkChain(Array.from({length:3},()=>Array.from({length:2},()=>rng()%5)));
for(let l=1;l<=8;l++){
 let p=Array.from({length:l+1},(_,i)=>i===0?1n:0n),d=1n;
 for(let t=1;t<=256;t++){let n=Array(l+1).fill(0n);for(let j=0;j<l;j++){n[0]+=p[j];n[j+1]+=p[j]}n[l]+=2n*p[l];p=n;d*=2n;assert(p.reduce((s,v)=>s+v,0n)===d);assert(p[l]*(1n<<BigInt(l))<=BigInt(t)*d);reset+=2}
}
const fn=(g,v)=>{let a=v[g&1],b=v[(g>>1)&1];return g&4?a|b:a&b};
for(let tt=0;tt<4;tt++)for(let g=0;g<4096;g++){
 const a=[g&7,(g>>3)&7,(g>>6)&7,(g>>9)&7],base=[tt&1,(tt>>1)&1];
 const mid=[fn(a[0],base),fn(a[1],base)],top=[fn(a[2],mid),fn(a[3],mid)];let counts=[0,0];
 for(let l=0;l<16;l++){let m=[l&1,(l>>1)&1],t=[(l>>2)&1,(l>>3)&1];let valid=m[0]===fn(a[0],base)&&m[1]===fn(a[1],base)&&t[0]===fn(a[2],m)&&t[1]===fn(a[3],m);if(valid)counts[t[0]]++;bellman++}
 assert(counts[top[0]]===1&&counts[1-top[0]]===0);bellman++;
 const inv=base.map(x=>1-x),mi=[fn(a[0]^4,inv),fn(a[1]^4,inv)],to=[fn(a[2]^4,mi),fn(a[3]^4,mi)];
 assert(mi.every((v,i)=>v===1-mid[i])&&to.every((v,i)=>v===1-top[i]));dual++;
}
return {markov,reset,bellman,dual,total:markov+reset+bellman+dual};
};
console.log(JSON.stringify(checker()));
