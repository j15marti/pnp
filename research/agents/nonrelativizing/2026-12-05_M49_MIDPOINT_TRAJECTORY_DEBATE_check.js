"use strict";
function checkM49MTC2(){
  const counts={debateValue:0,debateUnique:0,randomLeaf:0,identityDistortion:0};
  const ok=(c,m)=>{if(!c)throw Error(m)};
  const S=4;
  for(let code=0;code<S**S;code++){
    let v=code;const F=Array.from({length:S},()=>{let t=v%S;v=Math.floor(v/S);return t});
    const cube=fn=>Array.from({length:S},(_,x)=>Array.from({length:S},(_,a)=>Array.from({length:S},(_,b)=>fn(x,a,b))));
    let W=cube((x,a,b)=>a!==b&&F[x]===a);
    let count=Array.from({length:S},(_,x)=>Array.from({length:S},(_,y)=>+(F[x]===y)));
    let half=F.slice();
    for(let k=1;k<=4;k++){
      let prev=W,pc=count,L=2**k,full=half.map(t=>half[t]);
      W=cube((x,a,b)=>{
        if(a===b)return false;
        const wins=[];
        for(let u=0;u<S;u++){
          let win=true;
          for(let v=0;v<S;v++)if(!(u===v?prev[u][a][b]:prev[x][u][v]))win=false;
          if(win)wins.push(u);
        }
        if(a===full[x]||b===full[x]){
          ok((wins.length>0)===(a===full[x]),"promised debate value");counts.debateValue++;
          if(a===full[x]){ok(wins.length===1&&wins[0]===half[x],"unique truthful midpoint");counts.debateUnique++}
        }
        return wins.length>0;
      });
      count=Array.from({length:S},(_,x)=>Array.from({length:S},(_,y)=>{
        let best=0;for(let z=0;z<S;z++)best=Math.max(best,pc[x][z]+pc[z][y]);
        ok(best===L-(full[x]===y?0:1),"random leaf soundness");counts.randomLeaf++;return best;
      }));
      half=full;
    }
  }
  for(let k=1;k<=16;k++){
    const L=2**k, path=Array.from({length:L+1},(_,i)=>+(i>0&&i<L));
    let bad=0;for(let i=0;i<L;i++)bad+=+(path[i]!==path[i+1]);
    ok(bad===2&&path.reduce((x,y)=>x+y,0)===L-1,"identity fast-forward counterexample");counts.identityDistortion++;
  }
  return counts;
}
console.log(JSON.stringify(checkM49MTC2(),null,2));
