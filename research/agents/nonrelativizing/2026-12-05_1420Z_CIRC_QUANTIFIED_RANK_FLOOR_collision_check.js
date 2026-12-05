"use strict";
function checkCollision(){
  let st=20261205,rand=n=>{st=(Math.imul(st,1664525)+1013904223)>>>0;return st%n};
  let counts={games:0,rootChecks:0,collisionDecodes:0,defaultDecodes:0,firstHitRanks:0};
  const ok=(p,m)=>{if(!p)throw Error(m)};
  function makeTree(d,r,k){if(k===0||rand(4)===0)return {value:rand(2)};let perm=Array.from({length:d},(_,i)=>i);for(let i=d-1;i>0;i--){let j=rand(i+1);[perm[i],perm[j]]=[perm[j],perm[i]]}let rank=r+rand(d-r+1),mask=0;for(let i=0;i<rank;i++)mask|=1<<perm[i];let val=rand(1<<d)&mask;return {mask,val,yes:makeTree(d,r,k-1),no:makeTree(d,r,k-1)}}
  function play(t,z,allNo){while(t.value===undefined)t=!allNo&&(z&t.mask)===t.val?t.yes:t.no;return t.value}
  function hit(t,z){let j=0;while(t.value===undefined){j++;if((z&t.mask)===t.val)return {t,j};t=t.no}return null}
  function root(G,z,allNo){return +G.some(row=>row.every(t=>play(t,z,allNo)===1))}
  for(let d=2;d<=7;d++)for(let r=1;r<=d;r++)for(let trial=0;trial<40;trial++){
    let k=1+rand(4),E=1<<rand(3),F=1<<rand(3);
    let G=Array.from({length:E},()=>Array.from({length:F},()=>makeTree(d,r,k)));
    let D=root(G,0,true);counts.games++;
    for(let z=0;z<1<<d;z++){let aroot=root(G,z,false);counts.rootChecks++;
      if(aroot===D)continue;
      let a,b;
      if(D===0){a=G.findIndex(row=>row.every(t=>play(t,z,false)===1));b=G[a].findIndex(t=>play(t,0,true)===0)}
      else{a=G.findIndex(row=>row.every(t=>play(t,0,true)===1));b=G[a].findIndex(t=>play(t,z,false)===0)}
      ok(a>=0&&b>=0,"opposite winning moves");
      let H=hit(G[a][b],z);ok(H!==null&&H.j<=k,"missing first hit");counts.firstHitRanks++;
      // recover from first-hit query and free-coordinate assignment
      let fixed=H.t.mask,v=H.t.val,free=z&~fixed;
      let flatSize=1;for(let j=0;j<d;j++)if(!(fixed>>j&1))flatSize*=2;
      ok(flatSize<=2**(d-r),"rank floor");
      ok((free|v)===z,"affine certificate replay");counts.collisionDecodes++;
    }
    // A coordinate bank of these independent games: if every all-NO root
    // equals the target bit, assembling the defaults recovers the target.
    let bank=Array.from({length:d},()=>Array.from({length:E},()=>Array.from({length:F},()=>makeTree(d,r,k))));
    let defaultWord=bank.reduce((n,g,i)=>n|(root(g,0,true)<<i),0);
    for(let z=0;z<1<<d;z++){let w=bank.reduce((n,g,i)=>n|(root(g,z,false)<<i),0);
      if(w!==z)continue;
      if(defaultWord===z){counts.defaultDecodes++;continue;}
      let i=0;while(((z^defaultWord)>>i&1)===0)i++;
      ok(root(bank[i],z,false)!==root(bank[i],0,true),"disagreeing coordinate");
    }
  }
  return counts;
}
console.log(JSON.stringify(checkCollision(),null,2));
