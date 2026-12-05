// CLOCK-SOI-ORBIT-1/2 finite controls. Run: node clock_soi_orbit_check.js
const assert = (x) => {if(!x) throw Error("assertion failed")};
let local=0,paths=0,global=0,batch=0;
for(let map=0;map<256;map++){
 const F=Array.from({length:4},(_,s)=>(map>>(2*s))&3);
 const succ=x=>x<4?x:4*(Math.floor(x/4)-1)+F[x%4];
 const R=(a,b)=>a===b||succ(a)===b||succ(b)===a;
 for(let T=0;T<=4;T++){
  const states=Array.from({length:4*(T+1)},(_,i)=>i);
  for(const a of states){assert(states.find(b=>R(a,b))===succ(a));local++;}
  assert(states.find(a=>states.some(b=>R(a,b)))===0&&R(0,0));global++;
  for(let s=0;s<4;s++){
   let a=4*T+s,b=a,last=a,expected=s,updates=0;
   for(let i=0;i<T;i++){
    if(i%2===0)b=states.find(x=>R(a,x));else a=states.find(x=>R(x,b));
    expected=F[expected];last=i%2===0?b:a;
    assert(last===4*(T-i-1)+expected);assert(R(a,b));updates++;paths++;
   }
   if(T>0){if(T%2===1)a=succ(b);else b=succ(a);updates++;}
   assert(a===expected&&b===expected);assert(updates===(T===0?0:T+1));paths++;
  }
 }
}
// Toy batched orbit, one observable gives arbitrary truth table at known indices.
for(let table=0;table<256;table++){
 const B=4;let x=0,phase=0,bit=0;
 for(let time=0;time<8*B;time++){
  if(time%B===B-1){assert(x===Math.floor(time/B));assert(bit===((table>>x)&1));batch++;}
  if(phase===B-1){x=(x+1)%8;phase=0;bit=0;}
  else {phase++;bit=(table>>x)&1;}
 }
}
console.log(JSON.stringify({local,paths,global,batch,total:local+paths+global+batch,failures:0}));
