function check(){
  let comparisons=0, branches=0, naiveReads=0, memoReads=0, transcriptChecks=0, parityCases=0;
  function stage(x,seed,a,b,read){
    const z=read((seed+3*a+5*b)&7);
    return [z^((seed>>1)&1),z^((seed>>2)&1)];
  }
  function payoff(x,seed,a,b,c,d,read){
    const z=read((seed+3*a+5*b)&7);
    const w=read((seed+2*c+3*d+a+4*b)&7);
    return (z&w)^a^d^((seed>>3)&1);
  }
  for(let x=0;x<256;x++)for(let seed=0;seed<16;seed++){
    const cache=new Map(), read=i=>{if(!cache.has(i)){cache.set(i,(x>>i)&1);memoReads++;}return cache.get(i)};
    const tables={};
    for(let a=0;a<2;a++)for(let b=0;b<2;b++){
      const msgs=stage(x,seed,a,b,read);
      for(let c=0;c<2;c++)for(let d=0;d<2;d++){tables[`${a}${b}${c}${d}`]=[msgs,payoff(x,seed,a,b,c,d,read)];branches++;}
    }
    for(let py=0;py<8;py++)for(let pn=0;pn<8;pn++){
      const a=py&1,b=pn&1;
      const directRead=i=>{naiveReads++;return (x>>i)&1};
      const msgs=stage(x,seed,a,b,directRead);
      const c=(py>>(1+msgs[0]))&1,d=(pn>>(1+msgs[1]))&1;
      const direct=payoff(x,seed,a,b,c,d,directRead);
      const got=tables[`${a}${b}${c}${d}`];
      if(got[1]!==direct||got[0][0]!==msgs[0]||got[0][1]!==msgs[1])throw Error("policy mismatch");
      comparisons++;
    }
    transcriptChecks++;
  }
  const parity=(x,l,r)=>{let s=0;for(let i=l;i<r;i++)s^=(x>>i)&1;return s};
  for(const n of [1,2,4,8])for(let x=0;x<(1<<n);x++){
    const truth=parity(x,0,n), depth=Math.log2(n);
    for(let tape=0;tape<(1<<depth);tape++){
      let l=0,r=n,claim=1;
      for(let j=0;j<depth;j++){
        const mid=(l+r)>>1;
        const left=truth?parity(x,l,mid):((tape>>j)&1);
        const chooseRight=truth?((tape>>j)&1):+(left===parity(x,l,mid));
        if(chooseRight){claim^=left;l=mid;}else{claim=left;r=mid;}
      }
      if(+(((x>>l)&1)===claim)!==truth)throw Error("parity debate failure");
      parityCases++;
    }
  }
  const A=[[0,1,1],[1,0,1],[1,1,0]];
  if(A.some(r=>r.every(Boolean))||A.some(r=>r.reduce((s,v)=>s+v,0)!==2))throw Error("mixed yes");
  const B=A.map(r=>r.map(v=>1-v));
  if([0,1,2].some(j=>B.every(r=>!r[j]))||[0,1,2].some(j=>B.reduce((s,r)=>s+r[j],0)!==1))throw Error("mixed no");
  return {comparisons,branches,naiveReads,memoReads,transcriptChecks,parityCases,mixedYesValue:"2/3",mixedNoValue:"1/3"};
}
console.log(JSON.stringify(check(),null,2));
