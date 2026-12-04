function check(){
 const assert=(p,msg)=>{if(!p)throw Error(msg)};
 const vals=(n,x)=>Array.from({length:x**n},(_,j)=>Array.from({length:n},(_,i)=>1+Math.floor(j/x**i)%x));
 // [pivot, leaf1, leaf2, direction]: direction +1 for >, -1 for <
 const rows=[[1,0,2,1],[1,0,2,-1],[2,1,0,1],[3,2,0,-1],[4,2,0,-1],[5,0,2,1],[6,0,2,1],[1,3,4,1],[0,3,4,-1],[2,5,6,1],[1,5,6,-1],[3,5,0,-1],[4,6,0,-1]];
 const fail=(v,[a,b,c,d])=>Number(d*(v[a]-v[b])<=0&&d*(v[a]-v[c])<=0);
 const rail=(t,x=3)=>[1+t,2-t,x-1+t,x-t];
 const table=vals(4,3).map(v=>({v,e:Math.min(...vals(3,3).map(a=>rows.reduce((s,r)=>s+fail([...a,...v],r),0)))}));
 const valid=table.filter(o=>o.e===0);
 assert(valid.length===2,"rail table");
 for(let t=0;t<2;t++)for(let x=3;x<=4;x++)assert(rows.every(r=>!fail([1,2,x,...rail(t,x)],r)),"witness");
 for(const o of valid)assert([0,1].some(t=>o.v.join()===rail(t).join()),"valid rails");
 // threshold product for falsity; compare to native violation as a Boolean OR.
 const threshold=(v,[a,b,c,d],k)=>d===1?Number(v[a]<k+1&&v[b]>=k&&v[c]>=k):Number(v[a]>=k&&v[b]<k+1&&v[c]<k+1);
 let thresholdTests=0,projectionTests=0;
 for(const v of vals(3,3))for(const d of [-1,1]){
  const r=[0,1,2,d];
  assert(fail(v,r)===Number([1,2,3].some(k=>threshold(v,r,k))),"threshold");
  thresholdTests++;
 }
 for(let t=0;t<2;t++)for(const r of rows)for(let k=1;k<=3;k++){assert(!threshold([1,2,3,...rail(t)],r,k),"gadget image");projectionTests++}
 const patterns=Array.from({length:8},(_,i)=>Array.from({length:3},(_,j)=>Boolean((i>>j)&1)));
 const bad=(a,b,c,sign)=>Number(a[sign[0]?1:0]>=b[sign[1]?2:3]&&a[sign[0]?1:0]>=c[sign[2]?2:3]);
 const sourceBad=(t,sign)=>Number(sign.every((s,j)=>s!==Boolean(t[j])));
 for(const sign of patterns)for(const t of patterns){
  const a=rail(+t[0]),b=rail(+t[1]),c=rail(+t[2]);
  assert(bad(a,b,c,sign)===sourceBad(t,sign),"data projection");
  const triple=[a[sign[0]?1:0],b[sign[1]?2:3],c[sign[2]?2:3]];
  for(let k=1;k<=3;k++){assert(threshold(triple,[0,1,2,-1],k)===(k===2?sourceBad(t,sign):0),"threshold data image");projectionTests++}
  assert(!bad(rail(+t[0],4),rail(+t[1],4),rail(+t[2],4),sign),"height4");
 }
 // Each case contains proper signed clauses on three variables, weighted by listed integer.
 const cases=[[1,1,1,1,1,1,1,1],[2,4,6,8,10,12,14,16],[0,2,3,0,5,0,7,0],[9,0,0,0,0,0,0,0]];
 let nativeStates=0,roundChecks=0;
 const results=[];
 for(const w of cases){
  const D=w.reduce((a,b)=>a+b,0);
  const target=Math.min(...patterns.map(t=>patterns.reduce((s,sign,i)=>s+w[i]*sourceBad(t,sign),0)));
  let optimum=Infinity;
  for(const a of table)for(const b of table)for(const c of table){
   const e=D*(a.e+b.e+c.e)+patterns.reduce((s,sign,i)=>s+w[i]*bad(a.v,b.v,c.v,sign),0);
   optimum=Math.min(optimum,e);nativeStates++;
   const bits=[a,b,c].map(o=>o.e?0:o.v[0]-1);
   const recovered=patterns.reduce((s,sign,i)=>s+w[i]*sourceBad(bits,sign),0);
   assert(recovered<=e,"repair");roundChecks++;
  }
  assert(optimum===target,"weighted exact optimum");results.push({w,target,optimum});
 }
 // Every proper subset of all eight clauses is satisfiable, full bank has energy one.
 let subsetTests=0;
 for(let mask=0;mask<256;mask++){
  const e=Math.min(...patterns.map(t=>patterns.reduce((s,sign,i)=>s+((mask>>i)&1)*sourceBad(t,sign),0)));
  assert(e===(mask===255?1:0),"small packing control");subsetTests++;
 }
 // Weakening a CNF clause to a parity equation is unsound as an inference.
 const s1=[true,true,true],s2=[false,true,true];
 assert(sourceBad([0,1,0],s1)===0&&sourceBad([0,1,0],s2)===0,"SAT parity control");
 return {anchorRailStates:81*27,thresholdTests,projectionTests,nativeStates,roundChecks,subsetTests,results};
}
console.log(JSON.stringify(check(),null,2));
