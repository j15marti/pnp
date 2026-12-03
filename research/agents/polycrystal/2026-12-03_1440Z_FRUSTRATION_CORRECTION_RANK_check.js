function check(){
 let seed=413701;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
 const assert=(x,msg)=>{if(!x)throw Error(msg)};
 const pop=x=>{let n=0;while(x){x&=x-1;n++}return n};
 function deficiency(F,ids){
   const owner=new Map();
   function augment(i,seen){for(const l of F[i]){const v=Math.abs(l);if(seen.has(v))continue;seen.add(v);if(!owner.has(v)||augment(owner.get(v),seen)){owner.set(v,i);return true}}return false}
   let rank=0;for(const i of ids)if(augment(i,new Set()))rank++;return ids.length-rank
 }
 function unit(l,next){const a=next(),b=next(),c=next();return [[l,a,b],[l,a,-b],[l,-a,c],[l,-a,-c]]}
 function chain(L,offset){let cur=offset+L;const next=()=>++cur;let F=unit(offset+1,next);for(let i=1;i<L;i++){const z=next();F.push([-(offset+i),offset+i+1,z],...unit(-z,next))}F.push(...unit(-(offset+L),next));return {F,end:cur}}
 let out={seed,random:0,proper3:0,unsat:0,assignments:0,mcs:0,mus:0,packRounds:0,packingStrictlyAboveThreshold:0,packingExact:0,xpComparisons:0,chainControls:[]};
 for(let trial=0;trial<700;trial++){
   const n=3+rnd(4),m=2+rnd(11),proper=trial%2===0,F=[];
   for(let i=0;i<m;i++){let k=proper?3:rnd(Math.min(n,4)+1),a=[];while(a.length<k){let v=1+rnd(n);if(!a.some(l=>Math.abs(l)===v))a.push(rnd(2)?v:-v)}F.push(a)}
   const ids=Array.from({length:m},(_,i)=>i),all=(1<<m)-1,idx=mask=>ids.filter(i=>(mask>>i)&1),d=deficiency(F,ids);
   const w=ids.map(()=>1+rnd(9)),weight=mask=>idx(mask).reduce((s,i)=>s+w[i],0);
   const viol=[];for(let x=0;x<(1<<n);x++){let v=0;F.forEach((C,i)=>{if(!C.some(l=>((x>>(Math.abs(l)-1))&1)===(l>0?1:0)))v|=1<<i});viol.push(v)}
   const V=[...new Set(viol)],sat=mask=>V.some(v=>(v&mask)===0);
   const exact=Math.min(...V.map(weight));out.random++;out.proper3+=proper?1:0;out.assignments+=viol.length;out.unsat+=exact>0?1:0;
   const D=new Map([[all,d]]),df=mask=>{if(!D.has(mask))D.set(mask,deficiency(F,idx(mask)));return D.get(mask)};
   for(const t of V){if(V.some(v=>v!==t&&(v&t)===v))continue;assert(df(all^t)===d-pop(t),"MCS deficiency drop");out.mcs++}
   let xp=Infinity;for(let t=0;t<=all;t++){if(pop(t)<=d&&sat(all^t))xp=Math.min(xp,weight(t));if(t&& !sat(t)&&idx(t).every(i=>sat(t^(1<<i)))){out.mus++;for(const i of idx(t))assert(df(all^(1<<i))===d-1,"MUS clause critical")}}
   assert(xp===exact,"XP comparison");out.xpComparisons++;
   let active=all,res=w.slice(),cert=[],LB=0;
   while(!sat(active)){
     let core=active;for(const i of idx(core))if(!sat(core^(1<<i)))core^=1<<i;
     assert(!sat(core)&&idx(core).every(i=>sat(core^(1<<i))),"minimal core");
     let a=Math.min(...idx(core).map(i=>res[i]));assert(a>0,"positive");LB+=a;cert.push([core,a]);
     const old=df(active);for(const i of idx(core)){res[i]-=a;if(!res[i])active^=1<<i}
     assert(df(active)<old,"round descent")
   }
   assert(cert.length<=d,"round cap");out.packRounds+=cert.length;
   for(let i=0;i<m;i++)assert(cert.reduce((s,[c,a])=>s+(((c>>i)&1)?a:0),0)<=w[i],"capacity");
   for(const v of V)assert(weight(v)>=LB,"pointwise packing");
   let kept=active;for(const i of idx(all^kept))if(sat(kept|(1<<i)))kept|=1<<i;
   const T=all^kept,U=weight(T);assert(sat(kept)&&idx(T).every(i=>!sat(kept|(1<<i))),"minimal correction");
   assert(LB<=exact&&exact<=U&&U<=d*LB,"sandwich");
   let prev=0,threshold=0;for(const a of [...new Set(w)].sort((a,b)=>a-b)){let mask=ids.reduce((s,i)=>s|(w[i]>=a?1<<i:0),0);threshold+=(a-prev)*Math.min(...V.map(v=>pop(v&mask)));prev=a}
   assert(threshold<=exact,"threshold");out.packingStrictlyAboveThreshold+=LB>threshold?1:0;out.packingExact+=LB===exact?1:0;
 }
 // A proper-3-CNF connected family, check matching deficiency; verify singleton violations
 // on L=1,2 by exhaustive assignments, larger chain via explicit local witnesses.
 function witness(L,target,offset=0){
   const {F,end}=chain(L,offset),x=new Map();
   const first=target<4,last=target>=F.length-4;
   const link=first||last?-1:Math.floor((target-4)/5)+1;
   for(let i=1;i<=L;i++)x.set(offset+i,last||(!first&&i<=link)?1:0);
   let cursor=offset+L;
   function fill(l,start){const a=++cursor,b=++cursor,c=++cursor;
     const truth=x.get(Math.abs(l))===(l>0?1:0);
     const r=target-start;
     if(!truth){assert(r>=0&&r<4,"false unit must contain target");x.set(a,r<2?0:1);x.set(b,r===1?1:0);x.set(c,r===3?1:0)}
     else{x.set(a,0);x.set(b,0);x.set(c,0)}
   }
   fill(offset+1,0);
   for(let i=1;i<L;i++){const z=++cursor;const start=4+5*(i-1);x.set(z,link===i&&target!==start?1:0);fill(-z,start+1)}
   fill(-(offset+L),F.length-4);
   assert(cursor===end,"allocation");
   const failed=F.map((C,i)=>C.some(l=>x.get(Math.abs(l))===(l>0?1:0))?-1:i).filter(i=>i>=0);assert(failed.length===1&&failed[0]===target,"singleton witness")
 }
 for(const k of [1,2,4,8]){
   const L=2**k;let F=[],starts=[],off=0,sz=0;
   for(let j=0;j<k;j++){starts.push(off+1);const c=chain(L,off);sz=c.F.length;F.push(...c.F);off=c.end}
   for(let j=0;j<k-1;j++)F.push([starts[j],starts[j+1],++off]);
   const d=deficiency(F,F.map((_,i)=>i));assert(d===k,"family deficiency");
   const tests=L<=16?Array.from({length:sz},(_,i)=>i):[0,3,4,5,6,7,8,Math.floor(sz/2),sz-5,sz-4,sz-1];
   for(const i of tests)witness(L,i);
   out.chainControls.push({k,L,n:off,m:F.length,d,localWitnesses:tests.length,correctionSets:(BigInt(sz)**BigInt(k)).toString()})
 }
 return out
}
console.log(JSON.stringify(check(),null,2));
