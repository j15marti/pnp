"use strict";
function check(){
  const assert=(v,s)=>{if(!v)throw Error(s)};
  let subcubes=0,completions=0,constantTests=0,modelTests=0,circuitPairs=0,fallbackTests=0;
  const pop=x=>{let r=0;while(x){r+=x&1;x>>>=1}return r};
  const parity=x=>pop(x)&1;
  for(let K=2;K<=5;K++){
    const M=2*K, all=(1<<M)-1,block=(1<<K)-1;
    for(let fixed=0;fixed<=all;fixed++){
      if(pop(fixed)>=K)continue;
      for(let a=fixed;;a=(a-1)&fixed){
        let cover=0,free=all^fixed;
        for(let b=free;;b=(b-1)&free){
          const c=a|b;cover|=1<<(2*parity(c&block)+parity(c>>K));completions++;
          if(b===0)break;
        }
        assert(cover===15,"parity support lost");subcubes++;
        if(a===0)break;
      }
    }
  }
  for(let g=0;g<=1;g++){
    const K=g+3,M=2*K,N=1<<M,all=(1n<<BigInt(N))-1n,block=(1<<K)-1;
    let z=0n,t=0n;const input=Array(M).fill(0n);
    for(let x=0;x<N;x++){
      const b=1n<<BigInt(x);if(parity(x&block))z|=b;if(parity(x>>K))t|=b;
      for(let j=0;j<M;j++)if((x>>j)&1)input[j]|=b;
    }
    const base=[0n,all,...input],pairs=new Set();
    const add=(v)=>{for(let b of v)for(let y of v)pairs.add(b.toString(16)+":"+y.toString(16))};
    add(base);
    if(g===1){
      const gate=new Set();
      for(const a of base)for(const b of base){
        const atoms=[all^(a|b),(all^a)&b,a&(all^b),a&b];
        for(let f=0;f<16;f++){let w=0n;for(let j=0;j<4;j++)if((f>>j)&1)w|=atoms[j];gate.add(w)}
      }
      for(let w of gate)add([...base,w]);
    }
    const candidates=[...pairs].map(s=>s.split(":").map(a=>BigInt("0x"+a)));
    circuitPairs+=candidates.length;
    const evaluate=(f,b,y)=>{
      const atoms=[(all^y)&(all^z),(all^y)&z,y&(all^z),y&z];
      let truth=0n;for(let j=0;j<4;j++)if((f>>j)&1)truth|=atoms[j];
      return ((all^b)&truth)|(b&(all^(y^t)));
    };
    for(let f=0;f<16;f++){
      const q=(f&3)===3||(f&12)===12;
      let found=false;
      for(const [b,y] of candidates){
        if(evaluate(f,b,y)===all)found=true;
        modelTests++;
      }
      assert(found===q,"gate-gap mismatch");
      for(let b of [0n,all])for(let y of [0n,all]){
        const valid=evaluate(f,b,y)===all;
        if(b===all)assert(!valid,"constant fallback accepted");
        constantTests++;
      }
      assert(evaluate(f,all,t)===all,"fallback invalid");fallbackTests++;
    }
  }
  return {subcubes,completions,constantTests,modelTests,circuitPairs,fallbackTests,discrepancies:0};
}
console.log(JSON.stringify(check()));
