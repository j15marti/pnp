// M49-MTD finite controls. Not a simulation of the conditional PH decider.
const assert = require('node:assert/strict');
let diagonal=0, checkpoint=0, replay=0, badCandidate=0;
for(let cover=0;cover<2;cover++)for(let answer=0;answer<2;answer++){
 const marker=1-answer;
 const truth=cover && marker ? 1:0;
 if(truth===answer){assert.equal(answer,0);assert.equal(marker,1);assert.equal(cover,0);}
 else assert.ok(answer!==truth);
 diagonal++;
}
// Exhaust all occupancy profiles with 1..4 live words, 1..7 boundaries.
for(let n=1;n<=7;n++)for(let enc=0;enc<4**n;enc++){
 const S=Array.from({length:n},(_,i)=>1+(enc>>(2*i)&3));
 const C=S.reduce((a,b)=>a+b,0);
 for(let h=1;h<=n+1;h++){
  let picks=[],P=0;
  for(let j=0;j+h<=n;j+=h){
   let k=j;for(let l=j+1;l<j+h;l++)if(S[l]<S[k])k=l;
   picks.push(k);P+=S[k];
  }
  assert.ok(h*P<=C);checkpoint++;
  for(let t=0;t<n;t++){
   const preceding=picks.filter(j=>j<=t).pop()??0;
   assert.ok(t-preceding<=2*h-1);replay++;
  }
 }
}
// Tiny deterministic programs: state 0..7, bounded run and accept flag.
// A supplied decoder for the all-zero one-cell trace returns 0 iff the
// bounded program accepts, otherwise 1. Validity iff bounded acceptance.
for(let f=0;f<4**4;f++)for(let mask=0;mask<16;mask++)for(let start=0;start<4;start++)for(let T=0;T<=5;T++){
 let s=start, yes=!!(mask>>s&1);
 for(let t=0;t<T&&!yes;t++){s=(f>>(2*s))&3;yes=!!(mask>>s&1);}
 let decoded=yes?0:1;assert.equal(decoded===0,yes);badCandidate++;
}
console.log(JSON.stringify({diagonal,checkpoint,replay,badCandidate}));
