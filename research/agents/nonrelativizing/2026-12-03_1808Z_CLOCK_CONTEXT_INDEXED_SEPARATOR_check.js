function check(){
  let seed=20261203, stats={masks:0,rows:0,properProjections:0,affineChecks:0,gateTruthChecks:0,distinctFamilies:0,queryChecks:0};
  const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed>>>31;};
  const parity=x=>{let p=0;while(x){p^=1;x&=x-1;}return p;};
  const assert=(x,msg)=>{if(!x)throw Error(msg);};
  // OR gate CNF: (not a or o),(not b or o),(a or b or not o).
  const gate=(a,b,o)=>(!a||o)&&(!b||o)&&(a||b||!o);
  for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let o=0;o<2;o++){assert(!!gate(a,b,o)===(o===(a|b)),"gate");stats.gateTruthChecks++;}
  for(let b=2;b<=8;b++){
    const n=1<<b, ev=Array.from({length:n},(_,i)=>i).filter(i=>i!==0&&!parity(i));
    const masks=b<=4?1<<ev.length:16, seen=new Set();
    for(let mi=0;mi<masks;mi++){
      const z=ev.map((_,i)=>b<=4?((mi>>i)&1):rand());
      const table=[];
      for(let x=0;x<n;x++){
        // Independent guard + mismatch OR-chain evaluation, all Tseitin gates assigned.
        let ok=true;
        for(let i=0;i<ev.length;i++){
          let prev=(x^ev[i])&1;
          for(let j=1;j<b;j++){let bit=((x^ev[i])>>j)&1, next=prev|bit;assert(gate(prev,bit,next),"chain");prev=next;}
          if(z[i]&&!prev)ok=false;
        }
        const idx=ev.indexOf(x), expected=idx<0||!z[idx];
        assert(ok===expected,"pointwise"); table.push(ok?1:0);stats.rows++;
        // Context-only lookup via parity and binary prefix; zero reserved.
        let lookup=true;
        if(x!==0&&!parity(x)){let ix=(x>>1)-1;assert(ev[ix]===x,"index");lookup=!z[ix];}
        assert(lookup===expected,"lookup");stats.queryChecks++;
      }
      for(let j=0;j<b;j++){
        const proj=new Set();
        for(let x=0;x<n;x++)if(table[x])proj.add((x&((1<<j)-1))|((x>>(j+1))<<j));
        assert(proj.size===n/2,"proper projection");stats.properProjections++;
      }
      for(let a=1;a<n;a++){
        let zero=false,one=false;
        for(let x=0;x<n;x++)if(table[x]){if(parity(a&x))one=true;else zero=true;}
        assert(zero&&one,"affine hull");stats.affineChecks++;
      }
      seen.add(table.join(""));stats.masks++;
    }
    if(b<=4){assert(seen.size===masks,"injectivity");stats.distinctFamilies+=seen.size;}
  }
  return stats;
}
console.log(JSON.stringify(check(), null, 2));
