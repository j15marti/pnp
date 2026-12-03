'use strict';
function run(){
  const assert=(b)=>{if(!b)throw Error("assertion failed")};
  function rank(rows){let bank=[];for(let x of rows){for(const y of bank)x=Math.min(x,x^y);if(x){bank.push(x);bank.sort((a,b)=>b-a)}}return bank.length}
  function subs(n){return Array.from({length:1<<n},(_,i)=>Array.from({length:n},(_,j)=>j).filter(j=>i>>j&1))}
  const sets=subs(2), matrices=Array.from({length:16},(_,m)=>[m&3,m>>2]);
  function minors(A){const witnesses=[];for(const rows of sets)for(const cols of sets){if(rows.length!==cols.length)continue;let sub=rows.map(i=>cols.reduce((v,j,k)=>v|(((A[i]>>j)&1)<<k),0));if(rank(sub)===rows.length)witnesses.push({size:rows.length,cols})}return witnesses}
  const pre=matrices.map(A=>({A,r:rank(A),minors:minors(A),valid:A.map(x=>x===0)}));
  let portfolios=0,thresholdChecks=0,queryChecks=0,maxRankOnlyMiss=0,completionRescues=0,balanced=0;
  for(const d0 of pre)for(const e0 of pre)for(const d1 of pre)for(const e1 of pre){
    const S=[[d0,e0],[d1,e1]];
    const scores=S.map(([d,e])=>d.r+e.r),M=Math.max(...scores);
    let feasible=[false,false], actual=[false,false], exactMax=0;
    for(const [d,e] of S)for(const u of d.minors)for(const v of e.minors)exactMax=Math.max(exactMax,u.size+v.size);
    for(let t=0;t<=5;t++){assert((exactMax>=t)===(M>=t));thresholdChecks++}
    for(let i=0;i<2;i++){const [d,e]=S[i];
      for(let a=0;a<2;a++){
        actual[a] ||= scores[i]===M&&d.valid[a];
        for(const u of d.minors)for(const v of e.minors){
          if(u.size+v.size!==M)continue;
          assert(u.size===d.r&&v.size===e.r);
          const passed=u.cols.every(j=>!(d.A[a]>>j&1));
          assert(passed===d.valid[a]); feasible[a] ||= passed;
        }
      }
    }
    for(let a=0;a<2;a++){assert(feasible[a]===actual[a]);queryChecks++}
    if(scores[0]===scores[1]){balanced++;for(let a=0;a<2;a++)assert(feasible[a]===(d0.valid[a]||d1.valid[a]))}
    const maxD=Math.max(d0.r,d1.r);
    const goodAny=d0.valid[0]||d1.valid[0],goodMax=S.some(([d])=>d.r===maxD&&d.valid[0]);
    if(goodAny&&!goodMax){maxRankOnlyMiss++;if(feasible[0])completionRescues++}
    portfolios++;
  }
  let qbf=0;
  for(let f=0;f<65536;f++){
    let yes=false, maxrank=0, highGood=false;
    for(let s=0;s<4;s++){const row=((f>>(4*s))&15)^15; const D=[row,16];const r=rank(D);assert(r===(row===0?1:2));yes ||=row===0;maxrank=Math.max(maxrank,r);}
    for(let s=0;s<4;s++){const row=((f>>(4*s))&15)^15;highGood ||=row===0&&rank([row,16])===maxrank;}
    assert(yes===Array.from({length:4},(_,s)=>((f>>(4*s))&15)===15).some(Boolean));if(maxrank===2)assert(!highGood);qbf++;
  }
  let sliceChecks=0;
  for(let w=1;w<=9;w++){const n=1<<w; const rows=Array.from({length:n},(_,i)=>1n<<BigInt(i));for(let i=0;i<n;i++){assert(rows[i]!==0n);assert((rows[i]&(rows[i]-1n))===0n);sliceChecks++}}
  return {portfolios,thresholdChecks,queryChecks,balanced,maxRankOnlyMiss,completionRescues,qbf,sliceChecks};
}
console.log(JSON.stringify(run(),null,2));
