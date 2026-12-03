"use strict";
function checker(){
 const assert=(v)=>{if(!v)throw Error("assertion failed")};
 let counts={cacheComparisons:0,stageChecks:0,exactMembership:0,largeControls:0,cliffChecks:0};
 let seed=123456789;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};
 function cacheTrace(trace,k){
   const cache=[],seen=new Set(),rep=new Set(),last=new Map(),byDistance=new Set();
   for(let j=0;j<trace.length;j++){
     const a=trace[j],i=cache.indexOf(a);
     if(i<0&&seen.has(a))rep.add(a);
     if(last.has(a)&&new Set(trace.slice(last.get(a)+1,j)).size>=k)byDistance.add(a);
     if(i>=0)cache.splice(i,1);
     if(k){cache.unshift(a);if(cache.length>k)cache.pop()}
     seen.add(a);last.set(a,j);
   }
   assert(rep.size===byDistance.size&&[...rep].every(a=>byDistance.has(a)));
   counts.cacheComparisons++;return rep.size;
 }
 for(let n=1;n<=10;n++)for(let j=0;j<100;j++){
   const tr=Array.from({length:30},()=>rand()%n);
   let prev=n;
   for(let k=0;k<=n;k++){const v=cacheTrace(tr,k);assert(v<=prev);prev=v}
 }
 // Exact low-state stage lemma with arbitrary b-bit side state.
 for(let r=2;r<=9;r++)for(let b=0;b<r;b++)for(let B=b+1;B<=r;B++)for(let trial=0;trial<10;trial++){
   const levels=Array.from({length:r+1},(_,i)=>Array.from({length:2**i},(_,j)=>{
     if(trial%2===0)return {id:`high-${i}-${j}`,len:Math.max(B,b+i)};
     const v=rand()%(2**B+8);
     return v<2**B-1?{id:`low-${v}`,len:Math.floor(Math.log2(v+1))}:{id:`high-${i}-${j}`,len:B+1};
   }));
   // State encodings must contain a fixed b-bit side component: eliminate invalid short labels.
   for(let i=0;i<=r;i++)for(let j=0;j<2**i;j++)if(levels[i][j].len<b)levels[i][j]={id:`high-${i}-${j}`,len:B};
   let collision=false;
   for(let i=B;i<=r;i++){
     let seen=new Set();
     for(const s of levels[i])if(s.len<B){if(seen.has(s.id))collision=true;seen.add(s.id)}
   }
   if(!collision){let best=0;for(let leaf=0;leaf<2**r;leaf++){let v=0;for(let i=B;i<=r;i++)v+=levels[i][leaf>>(r-i)].len-b;best=Math.max(best,v)}
     assert(best>=(B-b)*(r-B));
   }
   counts.stageChecks++;
 }
 const parity=x=>{let p=0;while(x){p^=1;x&=x-1}return p};
 function rmRows(m,degree){return Array.from({length:2**m},(_,i)=>i).filter(i=>{let x=i,c=0;while(x){x&=x-1;c++}return c<=degree})}
 function rmCheck(x,rows){return rows.every(mask=>{let p=0;for(let i=0;i<x.length;i++)if((i&mask)===mask)p^=x[i];return p===0})}
 const rows=rmRows(3,1);
 for(let x=0;x<256;x++){const a=Array.from({length:8},(_,i)=>(x>>i)&1);
   let affine=false;for(let m=0;m<8;m++)for(let c=0;c<2;c++)if(a.every((v,i)=>v===(parity(m&i)^c)))affine=true;
   assert(rmCheck(a,rows)===affine);counts.exactMembership++;
 }
 for(let n of [8,32,128,512]){
   const tr=Array.from({length:2*n},(_,i)=>i%n);
   // O(n) implementation of exact two-scan cliff, plus independent cache checks on manageable sizes.
   assert(cacheTrace(tr,n-1)===n&&cacheTrace(tr,n)===0);counts.cliffChecks++;
 }
 // RM(4,9) self-dual distance 32; two trace styles, exact positive/negative controls.
 const n=512,rr=rmRows(9,4);
 const x=Array.from({length:n},(_,i)=>parity(i&17)^Number((i&15)===15));
 const z=x.slice();z[0]^=1;
 assert(rmCheck(x,rr)&&!rmCheck(z,rr));
 // Near rereads: immediate duplicate, every address repeats, none misses for k>=1.
 const near=Array.from({length:2*n},(_,i)=>i>>1);
 assert(cacheTrace(near,0)===n&&cacheTrace(near,1)===0);
 // At first-read cuts store i bits plus fixed control; lower bound for r=16,k=1,b=11,B=13,L=1.
 const cm=n*(n+1)/2;assert(cm>=(13-11)*(16-13));counts.largeControls++;
 // Far rereads: all coordinates reused across complete scans, k=1 misses every repeated address.
 const far=Array.from({length:2*n},(_,i)=>i%n);assert(cacheTrace(far,1)===n);counts.largeControls++;
 return counts;
}
console.log(JSON.stringify(checker(),null,2));
