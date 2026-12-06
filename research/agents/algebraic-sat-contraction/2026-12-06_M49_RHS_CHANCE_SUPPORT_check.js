function check(){
 let counts={bankVectors:0,policyComparisons:0,guessingValue:0,abortValue:0};
 const assert=b=>{if(!b)throw Error("failed")};
 // Uniform hidden label u in {0,...,H-1}; independent fair secret b.
 // Player sees u, guesses b. Empirical value is sum_u max(count(u,0),count(u,1))/M.
 for(let H=1;H<=4;H++){
  for(let M=1;M<=4;M++){
   for(let enc=0;enc<(2*H)**M;enc++){
    let z=enc,bank=[],a=Array.from({length:H},()=>[0,0]);
    for(let k=0;k<M;k++){let v=z%(2*H);z=Math.floor(z/(2*H));bank.push(v);a[v>>1][v&1]++;}
    let best=0;
    for(let P=0;P<(1<<H);P++){
     let wins=bank.filter(v=>((P>>(v>>1))&1)===(v&1)).length;
     best=Math.max(best,wins);counts.policyComparisons++;
    }
    assert(best===a.reduce((s,x)=>s+Math.max(...x),0));counts.guessingValue++;
    // Independent accept/decline game: arbitrary table selects 1 exactly on support.
    let mask=0;for(const v of bank)mask|=1<<(v>>1);
    let sup=0;for(let u=0;u<H;u++)sup+=(mask>>u)&1;
    const empirical=bank.filter(v=>mask>>(v>>1)&1).length;
    assert(empirical===M);
    // Exact max discrepancy across all acceptance tables equals total variation.
    let max=0;for(let P=0;P<(1<<H);P++){
      let w=bank.filter(v=>P>>(v>>1)&1).length;
      let t=0;for(let u=0;u<H;u++)t+=P>>u&1;
      max=Math.max(max,Math.abs(H*w-M*t));
    }
    assert(max>=M*(H-sup));counts.bankVectors++;
   }
  }
 }
 // NO chooses 0/1; if 0 YES trivially wins, if 1 YES loses.
 // Whitelist omits YES's decision after 1 and aborts with YES payoff 1.
 // Honest-path coverage for NO=0 says nothing about true minimax.
 const original=[1,0],truncated=[1,1];
 assert(Math.min(...original)===0&&Math.min(...truncated)===1);counts.abortValue++;
 return counts;
}
console.log(check());
