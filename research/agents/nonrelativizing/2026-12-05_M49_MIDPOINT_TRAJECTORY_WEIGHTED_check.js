"use strict";
function checkM49MTC3(){
  const counts={global:0,falsePins:0,weightedOptima:0,minimalInconsistentSubsets:0};
  const ok=(c,m)=>{if(!c)throw Error(m)};
  for(let code=0;code<4;code++){
    const F=[code&1,(code>>1)&1];
    for(let L=1;L<=3;L++){
      const id=(t,z)=>2*t+z;
      for(let x=0;x<2;x++)for(let y=0;y<2;y++){
        let E=[];
        for(let t=0;t<L;t++)for(let z=0;z<2;z++)E.push([id(t,z),id(t+1,F[z]),0]);
        for(let z=0;z<2;z++)E.push([id(L,z),-1,+(z===y)]);
        E.push([id(0,x),-1,1]);
        let z=x,path=[];
        for(let t=0;t<L;t++){path.push(2*t+z);z=F[z]}
        path.push(2*L+z,E.length-1);
        const badMasks=[];
        for(let a=0;a<2**(2*(L+1));a++){
          let mask=0;
          E.forEach(([u,v,b],i)=>{let lhs=((a>>u)&1)^(v===-1?0:(a>>v)&1);if(lhs!==b)mask|=1<<i});
          badMasks.push(mask);counts.global++;
        }
        ok(badMasks.includes(0)===(z===y),"global equivalence");
        if(z!==y){
          counts.falsePins++;
          const fullPath=path.reduce((a,i)=>a|(1<<i),0);
          for(let sub=0;sub<2**E.length;sub++){
            const unsat=!badMasks.some(m=>(m&sub)===0);
            ok(unsat===((sub&fullPath)===fullPath),"minimal inconsistent path");
            counts.minimalInconsistentSubsets++;
          }
          for(let t=0;t<25;t++){
            const w=E.map((_,i)=>((t+1)*(i+3)+i*i+3*t*i)%17);
            const cost=m=>w.reduce((s,v,i)=>s+(((m>>i)&1)?v:0),0);
            const best=Math.min(...badMasks.map(cost));
            ok(best===Math.min(...path.map(i=>w[i])),"weighted sharp gap");
            counts.weightedOptima++;
          }
        }
      }
    }
  }
  return counts;
}
console.log(JSON.stringify(checkM49MTC3(),null,2));
