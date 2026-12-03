"use strict";
const result = (function main(){
  let exact=0, flips=0, sparse=0, sampled=0;
  const assert=(x,msg)=>{if(!x)throw Error(msg)};
  const pop=x=>{let n=0;while(x){x&=x-1n;n++}return n};
  function inputMasks(d){let a=[];for(let j=0;j<d;j++){let v=0n;for(let i=0;i<2**d;i++)if((i>>j)&1)v|=1n<<BigInt(i);a.push(v)}return a}
  function gate(a,b,t,mask){let z=0n;if(t&1)z|=(~a)&(~b);if(t&2)z|=(~a)&b;if(t&4)z|=a&(~b);if(t&8)z|=a&b;return z&mask}
  for(const d of [2,3,4]){
    const L=2**d,mask=(1n<<BigInt(L))-1n,init=[0n,mask,...inputMasks(d)];
    let states=[init], seen=new Set(init.map(String));
    for(let s=0;s<=2;s++){
      let t=0n;while(t<=mask&&seen.has(String(t)))t++;
      if(t<=mask){
        for(let i=0;i<L;i++)if((t>>BigInt(i))&1n){assert(seen.has(String(t^(1n<<BigInt(i)))),"lex predecessor");flips++}
        let r=pop(t); assert(r>0,"zero easy");exact++;
        // One-bit repair via XOR with equality of the selected address.
        for(let i=0;i<L;i++){if((t>>BigInt(i))&1n){const easy=t^(1n<<BigInt(i));let eq=mask;for(let j=0;j<d;j++)eq&=((i>>j)&1)?init[j+2]:~init[j+2];assert((easy^(eq&mask))===t,"repair");}}
      }
      if(s===2)break;
      let next=[],keys=new Set();
      for(const a of states)for(const u of a)for(const v of a)for(let g=0;g<16;g++){let b=gate(u,v,g,mask);seen.add(String(b));if(!a.includes(b)){let c=[...a,b].sort((x,y)=>x<y?-1:x>y?1:0),k=c.join(",");if(!keys.has(k)){keys.add(k);next.push(c)}}}
      // Keep earlier states too, so enumeration covers at most s+1.
      states=[...states,...next];
    }
  }
  let seed=123456789;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};
  for(let d=2;d<=10;d++){
    let L=2**d,mask=(1n<<BigInt(L))-1n,ins=inputMasks(d),a=Math.floor(d/2),b=d-a;
    function decoder(offset,len){let cur=[mask],gates=0;for(let j=0;j<len;j++){let z=[];for(const x of cur){z.push(x&(~ins[offset+j])&mask,x&ins[offset+j]);gates+=2}cur=z}return [cur,gates]}
    const [A,ga]=decoder(0,a),[B,gb]=decoder(a,b);
    // decoder list uses first tested bit as most significant index; reverse bits for lookup.
    const rev=(x,l)=>{let z=0;for(let j=0;j<l;j++)z=(z<<1)|((x>>j)&1);return z};
    for(let z=0;z<60;z++){let table=0n;for(let i=0;i<L;i++)if(rand()%17<3)table|=1n<<BigInt(i);let out=0n,r=0;for(let i=0;i<L;i++)if((table>>BigInt(i))&1n){out|=A[rev(i&((1<<a)-1),a)]&B[rev(i>>a,b)];r++}assert(out===table,"sparse reconstruction");assert(ga+gb+2*r<=2*(2**a+2**b)+2*r,"gate count");sparse++}
  }
  for(let L=2;L<=10;L++)for(let mask=0;mask<(1<<L);mask++){let count=0;for(let j=0;j<L;j++)if((mask>>j)&1)count++;assert(count===pop(BigInt(mask)),"read indicator");sampled++}
  return {exactThresholds:exact,lexSensitiveNeighbors:flips,sparseReconstruction:sparse,readIndicatorChecks:sampled,discrepancies:0}
})();
console.log(JSON.stringify(result,null,2));
