"use strict";
console.log(JSON.stringify((function main(){
  let seed=0x2e5b77, checks={tables:0,orientations:0,pairTests:0,joins:0,pinCalls:0,railAssignments:0,clauseCases:0,hardnessFlagCases:0};
  const rnd=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed};
  const assert=(b,msg)=>{if(!b)throw Error(msg)};
  const bit=(v,i)=>(v>>>i)&1;
  function conflicts(rows,d){
    let out=new Map(), mask=(1<<d)-1;
    for(let a of rows)for(let b of rows){
      const diff=a^b, common=mask^diff;
      for(let i=0;i<d;i++)if(bit(diff,i))for(let j=i+1;j<d;j++)if(bit(diff,j)){
        const p=bit(a,i),q=bit(b,j);checks.pairTests++;
        if(!rows.some(c=>(c&common)===(a&common)&&bit(c,i)===p&&bit(c,j)===q))
          out.set(`${i},${p},${j},${q}`,[i,p,j,q]);
      }
    }
    return [...out.values()];
  }
  function compare(rows,d){
    checks.tables++;const C=conflicts(rows,d),S=new Set(rows);
    for(let f=0;f<(1<<d);f++){
      const pred=C.every(([i,p,j,q])=>bit(f,i)!==p||bit(f,j)!==q);
      const actual=rows.every(a=>rows.every(b=>S.has(((a^f)&(b^f))^f)));
      assert(pred===actual,"orientation discrepancy");checks.orientations++;
    }
  }
  for(let m=0;m<256;m++)compare(Array.from({length:8},(_,i)=>i).filter(i=>bit(m,i)),3);
  for(let k=0;k<250;k++){const d=4+k%3, rows=Array.from({length:1<<d},(_,i)=>i).filter(()=>rnd()>>>29<3);compare(rows,d)}
  // Generate meet-closed local relations by random Horn constraints in oriented coordinates.
  for(let k=0;k<400;k++){
    const n=5, regs=[];
    for(let r=0;r<3;r++){
      const ids=[r,(r+1)%5,(r+3)%5], clauses=[];
      for(let j=0;j<4;j++){let premise=(rnd()>>>16)&7, head=(rnd()>>>16)%4;clauses.push([premise,head])}
      let rows=Array.from({length:8},(_,i)=>i).filter(v=>clauses.every(([p,h])=>(v&p)!==p||(h<3&&bit(v,h))));
      regs.push({ids,rows});
    }
    function project(v,ids){return ids.reduce((s,i,j)=>s|(bit(v,i)<<j),0)}
    const models=Array.from({length:1<<n},(_,i)=>i).filter(v=>regs.every(r=>r.rows.includes(project(v,r.ids))));
    let U=0,fail=false;
    for(let round=0;round<=n;round++){
      let old=U;
      for(let r of regs){
        const p=project(U,r.ids);
        const feasible=(zero=-1)=>{checks.pinCalls++;return r.rows.some(a=>(a&p)===p&&(zero<0||!bit(a,zero)))};
        if(!feasible()){fail=true;break}
        for(let j=0;j<r.ids.length;j++)if(!bit(p,j)&&!feasible(j))U|=1<<r.ids[j];
      }
      if(fail||U===old)break;
    }
    assert(fail===(models.length===0),"join status");
    if(!fail)assert(models.includes(U)&&models.every(v=>(v&U)===U),"join least model");checks.joins++;
  }
  const up=(a,b,c)=>a>b||a>c,down=(a,b,c)=>a<b||a<c;
  for(let a=1;a<=3;a++)for(let p=1;p<=3;p++)for(let b=1;b<=3;b++){
    assert((up(p,a,b)&&down(p,a,b)&&up(b,p,a))===(a===1&&p===2&&b===3),"anchors");
  }
  const rails=[];
  for(let l=1;l<=3;l++)for(let ln=1;ln<=3;ln++)for(let h=1;h<=3;h++)for(let hn=1;hn<=3;hn++){
    const good=down(l,3,1)&&down(ln,3,1)&&up(h,1,3)&&up(hn,1,3)&&up(2,l,ln)&&down(1,l,ln)&&up(3,h,hn)&&down(2,h,hn)&&down(l,h,1)&&down(ln,hn,1);
    const expected=(l===1&&ln===2&&h===2&&hn===3)||(l===2&&ln===1&&h===3&&hn===2);
    assert(good===expected,"rails");if(good)rails.push([l,ln,h,hn]);checks.railAssignments++;
  }
  for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let c=0;c<2;c++)assert(down(2-a,2+b,2+c)===!!(a||b||c),"clause"),checks.clauseCases++;
  // For every relation E(u) on 2 bits, R(u,z)=E(u) OR exactly-one(z).
  for(let E=0;E<16;E++){
    const rows=Array.from({length:32},(_,i)=>i).filter(v=>bit(E,v&3)||[1,2,4].includes(v>>>2));
    const C=conflicts(rows,5);
    const any=Array.from({length:32},(_,i)=>i).some(f=>C.every(([i,p,j,q])=>bit(f,i)!==p||bit(f,j)!==q));
    assert(any===(E===15),"hardness flag relation");checks.hardnessFlagCases++;
  }
  return checks;
})(),null,2));
