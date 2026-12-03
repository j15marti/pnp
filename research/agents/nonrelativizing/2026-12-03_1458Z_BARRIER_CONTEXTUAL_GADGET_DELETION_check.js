'use strict';
function check(){
  let seed=123456789; const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};
  let graphs=0,contexts=0,singletons=0,projection=0,canonical=0,flips=0;
  const assert=(x,msg)=>{if(!x)throw Error(msg)};
  function test(n,edgeMask,exhaustive){
    const E=Array.from({length:n},()=>Array(n).fill(false));let bit=0;
    for(let a=0;a<n;a++)for(let b=a+1;b<n;b++){E[a][b]=E[b][a]=!!(edgeMask&(1<<bit++));}
    const B=(a,b,c)=>E[a][b]||(a===b&&c===3);
    function checkH(H){
      const total=H.every(x=>x!==0);
      let joint=false;
      for(let a=0;a<n;a++)for(let b=0;b<n;b++)for(let c=0;c<4;c++){
        let ok=true;
        for(let u=0;u<n;u++){
          let exists=false;
          for(let j=0;j<4;j++)if((H[u]&(1<<j))&&B(a,b,c)&&((u!==a&&u!==b)||j===c))exists=true;
          if(!exists){ok=false;break;}
        }
        if(ok)joint=true;
      }
      const bad=H.some(x=>!!(x&8))||E.some((row,a)=>row.some((e,b)=>e&&!!(H[a]&H[b])));
      assert(joint===(total&&bad),"projection");
      assert(!joint||total,"false core");
      projection++;contexts++;
      if(total&&!joint){
        const c=H.map(x=>[0,1,2,3].find(j=>x&(1<<j)));
        assert(c.every(x=>x<3)&&E.every((row,a)=>row.every((e,b)=>!e||c[a]!==c[b])),"canonical coloring");
        canonical++;
      }
      return total&&!joint;
    }
    let counter=false,proper=false;
    for(let code=0;code<4**n;code++){
      let c=Array.from({length:n},(_,u)=>(code>>(2*u))&3);
      const p=c.every(x=>x<3)&&E.every((row,a)=>row.every((e,b)=>!e||c[a]!==c[b]));
      const x=checkH(c.map(j=>1<<j));
      assert(x===p,"singleton coloring equivalence");
      counter||=x;proper||=p;singletons++;
    }
    for(let z=0;z<(exhaustive?16**n:128);z++){
      const H=Array.from({length:n},(_,u)=>exhaustive?(z>>(4*u))&15:rand()>>>28);
      assert(!checkH(H)||proper,"countercontext with no coloring");
    }
    assert(counter===proper,"colorability");
    assert(!checkH(Array(n).fill(15)),"tautology context");
    graphs++;
    return !proper;
  }
  for(let e=0;e<2;e++)test(2,e,true);
  for(let e=0;e<64;e++)test(4,e,false);
  const complete=test(4,63,false),minus=test(4,62,false);
  assert(complete&&!minus,"edge edit changes universal deletion");flips++;
  return {graphs,contexts,singletons,projection,canonical,flips,discrepancies:0};
}
console.log(JSON.stringify(check(),null,2));
