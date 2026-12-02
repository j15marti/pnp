function run(){
  function ok(b){if(!b)throw new Error("check failed");}
  function respond(M, seq){
    const table=new Map(), out=[];
    for(const x of seq){
      if(!table.has(x)){
        if(table.size===M-1)return null;
        table.set(x,table.size);
      }
      out.push(table.get(x));
    }
    return out;
  }
  let sequences=0,pairs=0,firstMaps=0,collisionChecks=0,full=0,random=0;
  function verify(M,seq){
    const out=respond(M,seq);
    ok((out!==null)===(new Set(seq).size<M));
    if(out!==null){
      for(let i=0;i<seq.length;i++){
        ok(out[i]>=0&&out[i]<M-1);
        for(let j=0;j<i;j++){ok((seq[i]===seq[j])===(out[i]===out[j]));pairs++;}
      }
    }
    sequences++;
  }
  for(const M of [2,4,8]){
    const max=Math.min(M,5);
    function walk(seq){
      verify(M,seq);
      if(seq.length<max)for(let x=0;x<M;x++)walk([...seq,x]);
    }
    walk([]);
  }
  for(const M of [2,4]){
    function maps(f){
      if(f.length<M){for(let a=0;a<M-1;a++)maps([...f,a]);return;}
      firstMaps++;
      let found=false;
      for(let x=0;x<M;x++)for(let y=x+1;y<M;y++){
        if(f[x]===f[y]){
          found=true;
          // If a pair is injective, keeping both reset outputs is impossible.
          for(let a=0;a<M-1;a++)for(let b=0;b<M-1;b++)if(a!==b){
            ok(a!==f[x]||b!==f[y]);collisionChecks++;
          }
        }
      }
      ok(found);
    }
    maps([]);
  }
  let seed=20261202;
  function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed;}
  for(const M of [4,8,16,32,64,128,256]){
    const seq=Array.from({length:M},(_,i)=>i);
    ok(respond(M,seq.slice(0,-1))!==null);ok(respond(M,seq)===null);full++;
    for(let j=0;j<100;j++){
      const s=Array.from({length:1+rand()%(M-1)},()=>rand()%M);
      verify(M,s);random++;
    }
  }
  return {sequences,pairs,firstMaps,collisionChecks,full,random,failures:0};
}
console.log(JSON.stringify(run()));
