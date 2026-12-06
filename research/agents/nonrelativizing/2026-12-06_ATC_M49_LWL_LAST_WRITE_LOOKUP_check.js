// ATC-M49-LWL finite controls. Node >=18; no dependencies.
const assert=(x,msg)=>{checks++;if(!x)throw Error(msg)};
let checks=0, histories=0, couplings=0, certs=0, overlays=0;
const base=[0,0,0];
function readLast(log,k,a){for(let i=k-1;i>=0;i--)if(log[i][0]===a)return log[i][1];return base[a]}
function replay(log,k){let m=base.slice();for(let i=0;i<k;i++){let [a,v]=log[i];if(a>=0)m[a]=v}return m}
function R(log,k,claimed,a,i,j){
  const candidate=i===-1 || (i>=0 && i<k && log[i][0]===a);
  if(!candidate)return false;
  const val=i===-1?base[a]:log[i][1];
  if(val===claimed[a])return false;
  return !(j>i && j<k && log[j][0]===a);
}
function decode(i,radix,n){let out=[];for(let j=0;j<n;j++){out.push(i%radix);i=Math.floor(i/radix)}return out}
let records=[[-1,0],[0,0],[0,1],[1,0],[1,1],[2,0],[2,1]];
for(let e=0;e<7**4;e++){
 let log=decode(e,7,4).map(x=>records[x]);
 for(let k=0;k<=4;k++){
  histories++;let real=replay(log,k);
  for(let a=0;a<3;a++)assert(readLast(log,k,a)===real[a],"last write");
  for(let b=0;b<8;b++){
   let claimed=decode(b,2,3);
   let root=false;
   for(let a=0;a<3;a++)for(let i=-1;i<k;i++){
     let all=true;for(let j=0;j<=k;j++)all&&=R(log,k,claimed,a,i,j);
     root ||= all;
   }
   assert(root===real.some((v,a)=>v!==claimed[a]),"Sigma2 mismatch");certs++;
  }
 }
}
// Two adaptive reads, with an intervening write. Initial reads are logged
// only when the address has not been overwritten in this round.
function round(mem,a,p){
 let writes=new Map(),initial=new Set();
 let get=i=>{if(writes.has(i))return writes.get(i);initial.add(i);return mem[i]};
 let i=(a+p)%3,x=get(i),j=(a+x+(p>>2))%3;
 if(p&1)writes.set(j,(x^(a&1))&1);
 let y=get((j+((p>>1)&1)*x)%3);
 return {out:x^y,initial,writes};
}
for(let a=0;a<8;a++)for(let b=0;b<8;b++)for(let p=0;p<16;p++){
 let z=decode(a,2,3),d=decode(b,2,3),miss=0,disagree=0,weight=0;
 for(let c=0;c<8;c++){
  let orig=round(z,c,p),sim=round(d,c,p),bad=[...orig.initial].filter(i=>z[i]!==d[i]).length;
  miss+=+(bad>0);weight+=bad;disagree+=+(orig.out!==sim.out);
  if(!bad){assert(orig.out===sim.out,"first-write coupling output");assert(JSON.stringify([...orig.writes])===JSON.stringify([...sim.writes]),"first-write coupling writes");}
  couplings++;
 }
 assert(disagree<=miss && miss<=weight,"union bound");
 // Any sparse cache can reproduce its stored words; miss is bounded by
 // probability of accessing outside the cache, regardless of default bits.
 for(let s=0;s<8;s++){
  let d=z.map((v,i)=>(s>>i)&1?v:0),wrong=0,outside=0;
  for(let c=0;c<8;c++){
   let orig=round(z,c,p),sim=round(d,c,p);
   wrong+=+(orig.out!==sim.out);outside+=+([...orig.initial].some(i=>!((s>>i)&1)));
  }
  assert(wrong<=outside,"cache bound");overlays++;
 }
}
console.log(JSON.stringify({checks,histories,certs,couplings,overlays}));
