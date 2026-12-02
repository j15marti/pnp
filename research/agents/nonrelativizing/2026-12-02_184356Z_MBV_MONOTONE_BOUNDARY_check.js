// MBV-1 finite regression. node <this file>. No dependencies.
let seed=20261202;
function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n);}
function qtruth(mask,k,prefix=0,depth=0){
 if(depth===k)return (mask>>>prefix)&1;
 const a=qtruth(mask,k,prefix,depth+1),b=qtruth(mask,k,prefix|(1<<depth),depth+1);
 return depth%2===0?a|b:a&b;
}
function firstWitness(mask,k,w){return qtruth(mask,k,w,1);}
function truth(pool,active,k){
 let t=(1<<(1<<k))-1;for(let i=0;i<pool.length;i++)if((active>>>i)&1)t&=pool[i];return t;
}
function sim(pool,k,actions,bits,phases){
 let active=0, path=0, out=[],masks=[],phase=[];
 for(let i=0;i<bits.length;i++){
  const r=phases===1?0:Math.floor(i/2);
  let slot=actions[i][path]; if(r%2===0)active|=1<<slot;else active&=~(1<<slot);
  masks.push(truth(pool,active,k));phase.push(r);
  out.push(bits[i]);path=2*path+bits[i];
 }
 return {out,masks,phase};
}
function boundaryOK(t,k){
 for(let r=0;r<=Math.max(...t.phase);r++){
  const ids=t.phase.map((v,i)=>v===r?i:-1).filter(i=>i>=0);
  const vals=ids.map(i=>t.out[i]);
  for(let j=1;j<vals.length;j++)if(r%2===0?vals[j]>vals[j-1]:vals[j]<vals[j-1])return false;
  const yes=ids.filter(i=>t.out[i]===1),no=ids.filter(i=>t.out[i]===0);
  const y=r%2===0?yes.at(-1):yes[0],n=r%2===0?no[0]:no.at(-1);
  if(y!==undefined && !(firstWitness(t.masks[y],k,0)||firstWitness(t.masks[y],k,1)))return false;
  if(n!==undefined && qtruth(t.masks[n],k))return false;
 }
 return true;
}
function bitonicSort(records,less){
 const a=records.slice();let m=1;while(m<a.length)m*=2;
 while(a.length<m)a.push({slot:999,time:999,value:0,flag:0});
 for(let s=2;s<=m;s*=2)for(let j=s>>1;j>0;j>>=1)for(let i=0;i<m;i++){
  const l=i^j;if(l>i){const up=(i&s)===0;if(up?less(a[l],a[i]):less(a[i],a[l]))[a[i],a[l]]=[a[l],a[i]];}
 }return a;
}
function snap(initial,edits,t){
 const rec=initial.map((value,slot)=>({slot,time:0,value,flag:0}));
 for(let i=0;i<edits.length;i++){
  const [slot,value]=edits[i];rec.push({slot:i+1<=t?slot:999,time:i+1,value,flag:0});
 }
 let a=bitonicSort(rec,(x,y)=>x.slot<y.slot||(x.slot===y.slot&&x.time<y.time));
 a=a.map((x,i)=>({...x,flag:x.slot<999&&(i+1===a.length||a[i+1].slot!==x.slot)?1:0}));
 a=bitonicSort(a,(x,y)=>x.flag>y.flag||(x.flag===y.flag&&x.slot<y.slot));
 return a.slice(0,initial.length).map(x=>x.value);
}
let tests={transcripts:0,valid:0,versions:0,adaptive:0,oracleCalls:0,maxCalls:0};
for(let k=1;k<=3;k++)for(let rep=0;rep<500;rep++){
 const pool=Array.from({length:4},()=>rnd(1<<(1<<k)));
 const actions=Array.from({length:4},(_,i)=>Array.from({length:1<<i},()=>rnd(4)));
 for(let b=0;b<16;b++){
  const bits=Array.from({length:4},(_,i)=>(b>>>i)&1),t=sim(pool,k,actions,bits,2);
  const expected=bits.every((v,i)=>v===qtruth(t.masks[i],k));
  if(boundaryOK(t,k)!==expected)throw Error("boundary");
  tests.transcripts++;if(expected)tests.valid++;
 }
}
for(let rep=0;rep<1000;rep++){
 const n=1+rnd(8),initial=Array.from({length:n},()=>rnd(2)),e=Array.from({length:12},()=>[rnd(n),rnd(2)]);
 const state=initial.slice();
 for(let t=0;t<=e.length;t++){
  if(t>0)state[e[t-1][0]]=e[t-1][1];
  if(snap(initial,e,t).join()!==state.join())throw Error("snapshot");
  tests.versions++;
 }
}
// Adaptive insertion/deletion, all-default speculation, binary search flip.
for(let k=1;k<=3;k++)for(let rep=0;rep<500;rep++){
 const pool=Array.from({length:6},()=>rnd(1<<(1<<k)));
 const J=1+rnd(8),direction=rnd(2); // 0 add, 1 remove
 const actions=Array.from({length:J},(_,i)=>Array.from({length:1<<i},()=>rnd(6)));
 const stop=Array.from({length:J},(_,i)=>Array.from({length:1<<(i+1)},()=>rnd(5)===0));
 function run(mode,boundary=Infinity){
  let active=direction?63:0,path=0,qs=[],ans=[];
  for(let i=0;i<J;i++){
   let slot=actions[i][path];active=direction?active&~(1<<slot):active|1<<slot;
   let q=truth(pool,active,k);qs.push(q);
   let d=1-direction, a=mode==="direct"?qtruth(q,k):mode==="spec"?d:i<boundary?d:1-d;
   ans.push(a);path=2*path+a;if(stop[i][path])break;
  }return {qs,ans};
 }
 const sp=run("spec");let lo=-1,hi=sp.qs.length,calls=0,d=1-direction;
 while(hi-lo>1){let mid=(lo+hi)>>1;calls++;if(qtruth(sp.qs[mid],k)===d)lo=mid;else hi=mid;}
 const replay=run("replay",hi===sp.qs.length?Infinity:hi),actual=run("direct");
 if(replay.ans.join()!==actual.ans.join()||replay.qs.join()!==actual.qs.join())throw Error("adaptive");
 if(calls>Math.ceil(Math.log2(sp.qs.length+1)))throw Error("call bound");
 tests.adaptive++;tests.oracleCalls+=calls;tests.maxCalls=Math.max(tests.maxCalls,calls);
}
if(typeof console!=="undefined")console.log(JSON.stringify(tests));
