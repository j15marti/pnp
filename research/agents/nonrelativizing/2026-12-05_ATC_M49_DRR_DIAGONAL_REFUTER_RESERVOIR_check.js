// Finite controls, synthetic code bank, not a SAT or asymptotic benchmark.
function check(){
  const counts={families:0,identity:0,canonical:0,recovery:0,gram:0,adaptiveRank:0};
  const parity=n=>{let p=0;while(n){p^=n&1;n>>>=1;}return p;};
  for(let w=2;w<=6;w++){
    const cap=1<<(w-1),m=Math.min(cap,7),K=1<<m;
    const f=(a,b)=>a%5===0?0:a%5===1?1:a%5===2?(b>>(a%w))&1:a%5===3?1^((b>>(a%w))&1):parity(b&(a|1));
    const prefix=Array.from({length:cap},(_,a)=>1^f(a,a));
    const lex=Array.from({length:cap},(_,a)=>prefix.findIndex((v,b)=>v!==f(a,b)));
    for(let y=0;y<K;y++){
      counts.families++;
      const H=prefix.concat(Array.from({length:cap},(_,j)=>j<m?(y>>j)&1:0));
      for(let a=0;a<2*cap;a++){
        const good=b=>a<cap&&f(a,b)===H[b];
        if(good(a))throw Error("identity");
        counts.identity++;
        const first=H.findIndex((_,b)=>!good(b));
        if(first!==(a<cap?lex[a]:0))throw Error("lex");
        counts.canonical++;
      }
      let guess=0;
      for(let j=0;j<=m;j++){
        const h=H.findIndex((v,i)=>v!==(i<cap?prefix[i]:i-cap<m?(guess>>(i-cap))&1:0));
        if(h<0)break;
        if(h<cap||h>=cap+m)throw Error("free location");
        guess^=1<<(h-cap);
      }
      if(guess!==y)throw Error("recovery");
      counts.recovery++;
    }
    for(let x=0;x<K;x++)for(let y=0;y<K;y++){
      let sum=0;for(let z=0;z<K;z++)sum+=parity(z&(x^y))?-1:1;
      if(sum!==(x===y?K:0))throw Error("gram");
      counts.gram++;
    }
    // Adaptive decision masks: first answer selects second mask, then a dependent third.
    let groups=new Map();
    for(let y=0;y<K;y++){
      const z1=1,b1=parity(y&z1),z2=b1?3:2,b2=parity(y&z2),z3=z1^z2,b3=parity(y&z3);
      const key=[b1,b2,b3].join("");groups.set(key,(groups.get(key)||0)+1);
    }
    for(const v of groups.values()){if(v!==K/4)throw Error("fiber rank");counts.adaptiveRank++;}
  }
  return counts;
}
console.log(JSON.stringify(check()));
