function experiment(){
 let state=0x6c5718a3;function rnd(m){state^=state<<13;state^=state>>>17;state^=state<<5;return (state>>>0)%m}
 function parity(x){let p=0;while(x){x&=x-1;p^=1}return p}
 function rank(masks){let p=[];for(let a of masks){while(a){let k=31-Math.clz32(a);if(p[k])a^=p[k];else{p[k]=a;break}}}return p.filter(Boolean).length}
 function test(n,rows,T,l){
  let M=[],allRaw=new Set(),cancels=0;for(let r of rows){let c=new Map();for(let [mask,sign] of r.high){if(mask)allRaw.add(mask);c.set(mask,(c.get(mask)||0)+(sign?-1:1))}for(let [mask,a] of c)if(mask){if(a)M.push(mask);else cancels++}}
  M=[...new Set(M)];let rho=rank(M),Y=Array.from({length:1<<n},(_,i)=>i),K=Y.filter(t=>M.every(m=>!parity(m&t)));
  const d=y=>rows.map(r=>r.high.reduce((a,[mask,s])=>a+(s^parity(mask&y)),0));
  let demands=Y.map(y=>d(y).join(",")),actual=Y.filter(t=>Y.every(y=>demands[y]===demands[y^t]));if(JSON.stringify(K)!==JSON.stringify(actual)||K.length!==(1<<(n-rho)))throw Error("period theorem");
  const tag=y=>T.reduce((a,m,i)=>a|(parity(m&y)<<i),0);
  const feasible=y=>Array.from({length:1<<l},(_,z)=>z).some(z=>rows.every((r,i)=>d(y)[i]+r.low.reduce((a,[j,s])=>a+(s^((z>>j)&1)),0)===2));
  let sections=new Map();for(let y of Y){let q=M.map(m=>parity(m&y)).join("");if(!sections.has(q))sections.set(q,y)}
  if(sections.size!==(1<<rho))throw Error("rank quotient");
  let actualTags=new Set(Y.filter(feasible).map(tag)),pred=new Set(),tagK=[...new Set(K.map(tag))],feasibleSections=0;
  for(let u of sections.values())if(feasible(u)){feasibleSections++;for(let k of tagK)pred.add(tag(u)^k)}
  if(actualTags.size!==pred.size||[...actualTags].some(t=>!pred.has(t)))throw Error("tag mismatch");
  // Explicit tag lift: each predicted tag has a witnessed y whose demand equals the chosen section.
  let lifts=0;for(let u of sections.values())if(feasible(u))for(let k of tagK){let t=K.find(t=>tag(t)===k);if(t===undefined||!feasible(u^t)||tag(u^t)!==(tag(u)^k))throw Error("lift");lifts++}
  let allActive=Array.from({length:n},(_,i)=>i).every(i=>M.some(m=>m&(1<<i)));
  return {n,rho,period:K.length,allActive,cancels,words:Y.length,sections:sections.size,feasibleSections,lifts,actualTags:actualTags.size,tagUniverse:1<<T.length,nonzeroMasks:M}
 }
 let records=[],examples=[];
 let r0=test(3,[{high:[[3,0],[6,0],[5,0]],low:[[0,0]]}],[1,2,4],1);
 examples.push({name:"non-coordinate period with every coordinate active",...r0});
 let r1=test(3,[{high:[[3,0],[3,1],[4,0]],low:[[0,0]]}],[1,2,4],1);
 examples.push({name:"exact character cancellation",...r1});
 for(let c=0;c<256;c++){let n=1+rnd(6),l=1+rnd(3),rows=Array.from({length:1+rnd(6)},()=>{let h=1+rnd(4);return {high:Array.from({length:h},()=>[rnd(1<<n),rnd(2)]),low:Array.from({length:4-h},()=>[rnd(l),rnd(2)])}}),T=Array.from({length:1+rnd(5)},()=>rnd(1<<n));records.push(test(n,rows,T,l))}
 let sum=k=>records.reduce((a,b)=>a+b[k],0);return {seed:"0x6c5718a3",cases:records.length,examples,words:sum("words"),sections:sum("sections"),feasibleSections:sum("feasibleSections"),tagLifts:sum("lifts"),yesTargets:sum("actualTags"),noTargets:sum("tagUniverse")-sum("actualTags"),casesNontrivialPeriod:records.filter(r=>r.period>1).length,casesAllCoordinateActiveNontrivialPeriod:records.filter(r=>r.allActive&&r.period>1).length,casesCancellation:records.filter(r=>r.cancels>0).length,records}
}
console.log(JSON.stringify(experiment(),null,2));
