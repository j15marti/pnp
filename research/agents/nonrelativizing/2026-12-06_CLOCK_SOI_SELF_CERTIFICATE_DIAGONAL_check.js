// Finite controls only: sparse event lookup and odd admission cycles.
function run() {
  let sparseChecks=0, cycleChecks=0, failures=0;
  function check(ok) { if(!ok) { failures++; throw Error("control failed"); } }
  for(let init=0;init<8;init++) {
    const start=[0,1,2].map(j=>(init>>j)&1);
    for(let schedule=0;schedule<4**6;schedule++) {
      const state=start.slice(), events=[], rows=[state.slice()];
      let code=schedule;
      for(let time=1;time<=6;time++){
        const action=code%4; code=Math.floor(code/4);
        if(action<3){ state[action]^=1; events.push([time,action,state[action]]); }
        rows.push(state.slice());
      }
      for(let time=0;time<=9;time++) for(let j=0;j<3;j++){
        let bit=start[j];
        for(const [when,pos,value] of events) if(when<=time&&pos===j) bit=value;
        check(bit===rows[Math.min(time,6)][j]); sparseChecks++;
      }
    }
  }
  for(let m=1;m<=6;m++) for(let sign=0;sign<2**m;sign++){
    const neg=Array.from({length:m},(_,i)=>(sign>>i)&1);
    if(neg.reduce((a,b)=>a+b,0)%2!==1) continue;
    for(let cov=0;cov<2**m;cov++) for(let bits=0;bits<2**m;bits++){
      const c=Array.from({length:m},(_,i)=>(cov>>i)&1);
      const b=Array.from({length:m},(_,i)=>(bits>>i)&1);
      const consistent=b.every((v,i)=>v===((c[(i+1)%m]&b[(i+1)%m])^neg[i]));
      check(!consistent||cov!==2**m-1);
      if(m===1) check(consistent===(cov===0&&bits===1));
      cycleChecks++;
    }
  }
  return {sparseChecks,cycleChecks,failures,total:sparseChecks+cycleChecks};
}
console.log(JSON.stringify(run()));
