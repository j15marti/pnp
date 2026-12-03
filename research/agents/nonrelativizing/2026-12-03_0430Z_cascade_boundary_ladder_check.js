function check(){
  let seed=123456789, cases=0, comparisons=0, local=0, maxwidth=0;
  const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed>>>16};
  const bit=(n,i)=>(n>>i)&1;
  function ladder(cols){
    const memo=new Map();
    function best(mask){if(memo.has(mask))return memo.get(mask);let r=[];
      for(let i=0;i<cols.length;i++){let m=mask|cols[i];if(m!==mask){let q=[i,...best(m)];if(q.length>r.length)r=q}}
      memo.set(mask,r);return r}
    return best(0);
  }
  function eliminate(fs,order){
    for(const v of order){
      const bucket=fs.filter(f=>f.s.includes(v));fs=fs.filter(f=>!f.s.includes(v));
      if(!bucket.length)continue;
      const u=[...new Set(bucket.flatMap(f=>f.s))].filter(x=>x!==v).sort((a,b)=>a-b);
      maxwidth=Math.max(maxwidth,u.length);
      const val=[];
      for(let x=0;x<(1<<u.length);x++){
        let env=Array(6).fill(0);u.forEach((j,k)=>env[j]=bit(x,k));
        let ok=0;
        for(let b=0;b<2;b++){env[v]=b;if(bucket.every(f=>f.val[f.s.reduce((r,j,k)=>r+(env[j]<<k),0)]))ok=1}
        val.push(ok)
      }
      fs.push({s:u,val});
    }
    return Number(fs.every(f=>f.val[0]));
  }
  for(let k=0;k<1000;k++){
    const tbl=Array.from({length:3},()=>rnd()&65535);
    const ht=rnd()&255; // arbitrary combiner on three local output bits
    const ladders=[];
    const D=(i,a,s,z)=>bit(tbl[i],a+4*s+8*z);
    for(let i=0;i<3;i++){
      const by=[];
      for(let b=0;b<2;b++){
        const cols=[0,1].map(z=>Array.from({length:8},(_,q)=>q).reduce((r,q)=>r+((D(i,q%4,q>>2,z)===b?1:0)<<q),0));
        const l=ladder(cols);by.push(l);
        for(let q=0;q<8;q++){const e=[0,1].some(z=>D(i,q%4,q>>2,z)===b);if(e!==l.some(z=>D(i,q%4,q>>2,z)===b))throw Error("local");local++}
      } ladders.push(by)
    }
    for(let a=0;a<4;a++){
      let fs=[{s:[3,4,5],val:Array.from({length:8},(_,x)=>bit(ht,x))}];
      for(let i=0;i<3;i++)fs.push({s:[i,3+i],val:Array.from({length:4},(_,x)=>Number(ladders[i][bit(x,1)].some(z=>D(i,a,bit(x,0),z)===bit(x,1))))});
      const got=eliminate(fs,[0,1,2,3,4,5]);let exp=0;
      for(let s=0;s<8;s++)for(let z=0;z<8;z++){let y=0;for(let i=0;i<3;i++)y|=D(i,a,bit(s,i),bit(z,i))<<i;exp|=bit(ht,y)}
      if(got!==exp)throw Error("composition");comparisons++;
      // correlate every local factor on the same shared variable s0
      fs=[{s:[3,4,5],val:Array.from({length:8},(_,x)=>bit(ht,x))}];
      for(let i=0;i<3;i++)fs.push({s:[0,3+i],val:Array.from({length:4},(_,x)=>Number(ladders[i][bit(x,1)].some(z=>D(i,a,bit(x,0),z)===bit(x,1))))});
      const got2=eliminate(fs,[3,4,5,0,1,2]);let exp2=0;
      for(let s=0;s<2;s++)for(let z=0;z<8;z++){let y=0;for(let i=0;i<3;i++)y|=D(i,a,s,bit(z,i))<<i;exp2|=bit(ht,y)}
      if(got2!==exp2)throw Error("correlation");comparisons++;
    }cases++;
  }
  return {cases,local,comparisons,maxwidth};
}
console.log(JSON.stringify(check()));
