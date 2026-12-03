// node research/agents/nonrelativizing/2026-12-03_0821Z_strategy_sparse_bellman_defect_check.js
function run(){
  const out={games:0,candidates:0,defects:0,corrected:0,sharp:0,failures:0};
  let seed=123456789; const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};
  function check(n,owners,M,C,sharp=false){
    const leaf=1<<n, count=2*leaf;
    const val=new Uint8Array(count), bad=[], patch=new Set(), fixed=new Uint8Array(C);
    for(let j=count-1;j>=1;j--){
      const depth=31-Math.clz32(j);
      const op=(a,b)=>owners[depth]?(a|b):(a&b);
      val[j]=j>=leaf?M[j-leaf]:op(val[2*j],val[2*j+1]);
      const expected=j>=leaf?M[j-leaf]:op(C[2*j],C[2*j+1]);
      if(C[j]!==expected){bad.push(j);for(let p=j;p;p>>=1)patch.add(p);}
    }
    for(const j of [...patch].sort((a,b)=>b-a)){
      const depth=31-Math.clz32(j);
      fixed[j]=j>=leaf?M[j-leaf]:owners[depth]?(fixed[2*j]|fixed[2*j+1]):(fixed[2*j]&fixed[2*j+1]);
    }
    let err=0;
    for(let j=1;j<count;j++){
      if(C[j]!==val[j])err++;
      if(fixed[j]!==val[j] || (!patch.has(j)&&C[j]!==val[j]))throw Error("repair failed");
    }
    if(patch.size>bad.length*(n+1)||err>patch.size)throw Error("bound failed");
    if(sharp){if(bad.length!==1||err!==n+1||C[1]===val[1])throw Error("sharp failed");out.sharp++;}
    out.candidates++;out.defects+=bad.length;out.corrected+=patch.size;
  }
  for(let n=1;n<=3;n++){
    const leaf=1<<n,count=2*leaf;
    for(let o=0;o<leaf;o++){
      const owners=Array.from({length:n},(_,i)=>(o>>i)&1);
      for(let m=0;m<(1<<leaf);m++){
        const M=Array.from({length:leaf},(_,i)=>(m>>i)&1);out.games++;
        const trials=n<=2?(1<<(count-1)):32;
        for(let c=0;c<trials;c++){
          const x=n<=2?c:rnd();const C=Uint8Array.from({length:count},(_,j)=>j?((x>>(j-1))&1):0);
          check(n,owners,M,C);
        }
      }
    }
  }
  // Every target path is pivotal for every owner sequence; zero target path used.
  for(let n=1;n<=10;n++)for(let o=0;o<(1<<n);o++){
    const owners=Array.from({length:n},(_,i)=>(o>>i)&1), leaf=1<<n;
    const base=j=>{
      let d=31-Math.clz32(j);for(let i=0;i<d;i++)if((j>>(d-1-i))&1)return owners[i]?0:1;return 0;
    };
    const C=Uint8Array.from({length:2*leaf},(_,j)=>j?base(j):0);
    const M=Array.from({length:leaf},(_,i)=>i?base(leaf+i):1);
    check(n,owners,M,C,true);
  }
  return out;
}
console.log(JSON.stringify(run(),null,2));
