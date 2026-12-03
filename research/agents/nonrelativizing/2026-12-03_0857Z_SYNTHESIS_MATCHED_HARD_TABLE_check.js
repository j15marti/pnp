"use strict";
function checker(){
  const stats={circuitTuples:0,hardnessChecks:0,minimalityChecks:0,forcedBits:0,countingInequalities:0};
  function assert(a,b){if(!a)throw Error(b)}
  for(let d=1;d<=3;d++){
    const L=1<<d, mask=(1<<L)-1, vars=[0,mask];
    for(let j=0;j<d;j++){let v=0;for(let x=0;x<L;x++)if((x>>j)&1)v|=1<<x;vars.push(v)}
    let sets=[new Set(vars),new Set(vars),new Set(vars)];
    function go(ports,depth){
      for(const v of ports)sets[depth].add(v);
      if(depth===2)return;
      for(const a of ports)for(const b of ports)for(let f=0;f<16;f++){
        let out=0;
        for(let x=0;x<L;x++)out|=((f>>((((a>>x)&1)<<1)|((b>>x)&1)))&1)<<x;
        stats.circuitTuples++;
        go([...ports,out],depth+1);
      }
    }
    go(vars,0);
    for(let s=0;s<=2;s++){
      const S=sets[s], all=[...S], first=Array.from({length:mask+1},(_,i)=>i).find(t=>!S.has(t));
      let admitted=[];
      for(let t=0;t<=mask;t++){
        const hard=all.every(c=>{stats.hardnessChecks++;return Array.from({length:L},(_,i)=>i).some(i=>((c>>i)&1)!==((t>>i)&1))});
        assert(hard===!S.has(t),"hardness");
        let minimal=true;
        for(let u=0;u<t;u++){stats.minimalityChecks++; if(!all.some(c=>c===u)){minimal=false;break}}
        if(hard&&minimal)admitted.push(t);
      }
      assert(admitted.length===(first===undefined?0:1),"unique");
      if(first!==undefined){
        assert(admitted[0]===first,"lex");
        for(let i=0;i<L;i++){const b=(first>>i)&1;assert(admitted.some(t=>((t>>i)&1)===b)&&!admitted.some(t=>((t>>i)&1)!==b),"forced");stats.forcedBits++}
      }
    }
  }
  for(let s=16;s<=100000;s++){
    const L0=16*s*Math.ceil(Math.log2(s+2)),d=Math.ceil(Math.log2(L0)), L=2**d,w=Math.ceil(Math.log2(s+d+2)),K=s*(4+2*w)+w;
    assert(K<L && d<=s,"count");
    stats.countingInequalities++;
  }
  return stats;
}
console.log(JSON.stringify(checker(),null,2));
