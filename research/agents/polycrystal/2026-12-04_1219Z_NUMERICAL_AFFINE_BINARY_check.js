"use strict";
function check(){
  let seed=20261204,systems=0,hulls=0,rankOne=0,flipPairs=0,selector=0;
  const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
  const assert=(x,m)=>{if(!x)throw Error(m)};
  const bit=(a,i)=>(a>>i)&1;
  const good=(a,cs)=>cs.every(([p,q])=>bit(a,p>>1)!==(p&1)||bit(a,q>>1)!==(q&1));
  const span=vs=>{const s=new Set([0]);for(const v of vs)for(const w of [...s])s.add(v^w);return s};
  const syn=(a,cols)=>cols.reduce((v,c,i)=>bit(a,i)?v^c:v,0);
  const run=(n,cs,cols)=>{
    systems++;
    const models=Array.from({length:1<<n},(_,i)=>i).filter(a=>good(a,cs));
    if(!models.length)return;
    const reach=Array.from({length:2*n},(_,i)=>Array.from({length:2*n},(_,j)=>i===j));
    for(const [a,b] of cs){reach[a^1][b]=true;reach[b^1][a]=true;}
    for(let k=0;k<2*n;k++)for(let i=0;i<2*n;i++)if(reach[i][k])for(let j=0;j<2*n;j++)reach[i][j] ||= reach[k][j];
    const used=new Set(),ds=[];
    for(let i=0;i<n;i++){
      if(used.has(i))continue;
      const group=Array.from({length:n},(_,j)=>j).filter(j=>[2*j,2*j+1].some(l=>reach[2*i][l]&&reach[l][2*i]));
      group.forEach(j=>used.add(j));
      const flexible=models.some(a=>bit(a,i)!==bit(models[0],i));
      if(!flexible)continue;
      const mask=group.reduce((a,j)=>a^(1<<j),0);
      assert(models.some(a=>good(a^mask,cs)),"no adjacent pair");
      flipPairs++;
      ds.push(group.reduce((a,j)=>a^cols[j],0));
    }
    const actual=models.map(a=>syn(a,cols)^syn(models[0],cols));
    const s=span(ds),t=span(actual);
    assert(s.size===t.size&&[...s].every(v=>t.has(v)),"hull mismatch");hulls++;
    if(s.size<=2){assert(new Set(actual).size===s.size,"rank one gap");rankOne++;}
  };
  const cs2=[];for(let a=0;a<4;a++)for(let b=a;b<4;b++)if((a^1)!==b)cs2.push([a,b]);
  for(let m=0;m<1<<cs2.length;m++)run(2,cs2.filter((_,i)=>bit(m,i)),[rand(8),rand(8)]);
  for(let j=0;j<2500;j++){
    const n=2+rand(6),m=rand(3*n+1),cs=Array.from({length:m},()=>[rand(2*n),rand(2*n)]);
    run(n,cs,Array.from({length:n},()=>rand(16)));
  }
  for(let a=0;a<8;a++)for(let neg=0;neg<8;neg++){
    const t=a^neg;
    let exists=false;
    for(let s=0;s<8;s++)if((bit(s,0)^bit(s,1)^bit(s,2))===1&&(s&~t)===0)exists=true;
    assert(exists===(t!==0),"selector reduction");selector++;
  }
  return {systems,hulls,rankOne,flipPairs,selector};
}
console.log(check());
