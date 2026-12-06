// CIRC-M49-ACP: finite controls, not asymptotic proof or benchmark.
'use strict';
let tvChecks=0,marginChecks=0,fieldChecks=0,adviceChecks=0,recurrenceChecks=0;
function assert(x,msg){if(!x)throw Error(msg);}
function interval(c,en,ed){return [Math.ceil((ed-en)*c/ed),Math.floor((ed+en)*c/ed)];}
for(let u=4;u<=160;u++)for(let a=0;a<=12;a++)for(const [en,ed] of [[1,2],[1,4],[1,10]]){
 const ep=en/ed,c0=a+Math.floor(u/2),J=interval(c0,en,ed);
 for(let v=0;v<=u;v++){
  const c=a+v,I=interval(c,en,ed),len=Math.max(I[1]-I[0]+1,J[1]-J[0]+1),overlap=Math.max(0,Math.min(I[1],J[1])-Math.max(I[0],J[0])+1);
  if(ep*u>=12) {assert(1-overlap/len<=(8*Math.abs(c-c0)+4)/(ep*u)+1e-12,'TV bound');tvChecks++;}
  if(ep*u>=16&&Math.abs(v-u/2)<=ep*u/8) for(const shift of [-1,0,1]){
   assert(c+shift>=0&&Math.abs(c0-(c+shift))<=ep*(c+shift)+1e-12,'shared margin');marginChecks++;
  }
 }
}
function mul(a,b){let z=0;while(b){if(b&1)z^=a;b>>=1;a<<=1;if(a&8)a^=11;}return z;}
function evalP(co,x){let r=0;for(let j=co.length-1;j>=0;j--)r=mul(r,x)^co[j];return r;}
function parity(x){let p=0;while(x){p^=x&1;x>>=1;}return p;}
function combs(n,k,start=0,arr=[],out=[]){if(k===0){out.push(arr.slice());return out;}for(let i=start;i<=n-k;i++){arr.push(i);combs(n,k-1,i+1,arr,out);arr.pop();}return out;}
for(let k=1;k<=3;k++){
 const sets=combs(8,k), counts=sets.map(()=>Array(1<<k).fill(0));
 for(let seed=0;seed<8**k;seed++){
  let c=[],v=seed;for(let j=0;j<k;j++){c.push(v%8);v=Math.floor(v/8);}
  let f=0;for(let x=0;x<8;x++)f|=(evalP(c,x)&1)<<x;
  assert(parity(f)===0,'low degree parity');fieldChecks++;
  for(let j=0;j<8;j++){assert(parity(f^(1<<j))===1,'single flip');fieldChecks++;}
  sets.forEach((S,i)=>{let y=0;S.forEach((x,j)=>y|=((f>>x)&1)<<j);counts[i][y]++;});
 }
 for(const row of counts)for(const c of row){assert(c===8**k/2**k,'kwise');fieldChecks++;}
}
function optimum(xs,y,t,n){
 let best=Math.abs(xs.reduce((a,x)=>a+(parity(x&y)?-1:1),0));
 if(t===0||xs.length<=1)return best;
 for(let j=0;j<n;j++){let l=xs.filter(x=>!(x&(1<<j))),r=xs.filter(x=>x&(1<<j));if(l.length&&r.length)best=Math.max(best,optimum(l,y,t-1,n)+optimum(r,y,t-1,n));}
 return best;
}
let seed=127;function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed;}
for(const n of [3,4]){
 const M=1<<n,lim=n===3?1<<M:128;
 for(let a=0;a<lim;a++){
  const part=n===3?a:rnd()&((1<<M)-1);
  const classes=[[],[]];for(let x=0;x<M;x++)classes[(part>>x)&1].push(x);
  for(let t=0;t<=n;t++){
   let corr=0;for(let y=0;y<M;y++)for(const xs of classes)corr+=optimum(xs,y,t,n);
   corr/=M*M;
   let vol=0;for(let j=0;j<=t;j++)vol+=combs(n,j).length;
   assert(corr<=Math.sqrt(2*vol/M)+1e-12,'Fourier advice bound');adviceChecks++;
  }
 }
}
// Prefix parity recurrence uniquely determines all entries: all depth-2 assignments and tables.
for(let f=0;f<16;f++)for(let mask=0;mask<16;mask++){
 const leaf=f&mask;
 const root=parity(leaf);
 for(let cand=0;cand<128;cand++){
  const bit=i=>(cand>>i)&1;
  let valid=true;for(let i=0;i<3;i++)valid&&=bit(i)===(bit(2*i+1)^bit(2*i+2));
  for(let i=0;i<4;i++)valid&&=bit(3+i)===((leaf>>i)&1);
  if(valid)assert(bit(0)===root,'root sign');
  recurrenceChecks++;
 }
}
console.log(JSON.stringify({tvChecks,marginChecks,fieldChecks,adviceChecks,recurrenceChecks,total:tvChecks+marginChecks+fieldChecks+adviceChecks+recurrenceChecks}));
