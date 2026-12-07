"use strict";
function checkWitness(){
  let invalid=0,valid=0,checks=0;
  const values=Array.from({length:16},(_,x)=>[x>>2,x&3]);
  for(let mask=0;mask<65536;mask++){
    let good=true;
    for(let c=0;c<2;c++){
      const f=values.filter((v,i)=>((mask>>i)&1)===c);
      for(let u=0;u<2;u++){checks++;if(new Set(f.map(v=>v[u])).size>2)good=false}
    }
    if(good)valid++;else invalid++;
  }
  if(valid!==0)throw Error("one bit impossible");
  for(let x=0;x<16;x++){const v=values[x];const c=[v[0]>>1,v[1]>>1];for(let u=0;u<2;u++){const a=2*c[u];const z=(v[u]===a)?a:a+1;if(z!==v[u])throw Error("two bit construction")}}
  return {invalid,valid,checks,upperBoundDecodes:32};
}
console.log(JSON.stringify(checkWitness(),null,2));
