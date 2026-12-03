function check() {
  let total=0,minimal=0,weighted=0,random=0,tight=0,adjacent=0;
  let seed=123456789;
  const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};
  function run(q,table) {
    const n=q.length,U=q.filter(x=>x==="A").length,M=1<<U;
    const B=Array(M).fill(0), hOf=Array(1<<n).fill(0);
    for(let a=0;a<(1<<n);a++){
      let h=0,j=0;for(let i=0;i<n;i++)if(q[i]==="A")h|=((a>>i)&1)<<j++;
      hOf[a]=h;B[h]+=table[a];
    }
    const value=(mask)=>{
      function rec(i,a){
        if(i===n)return !(mask&(1<<hOf[a]))||!!table[a];
        const l=rec(i+1,a);
        return q[i]==="A"?(l&&rec(i+1,a|(1<<i))):(l||rec(i+1,a|(1<<i)));
      }return rec(0,0)
    };
    // Limit exhaustive subset checks to <=8 complete universal histories.
    if(M>8)return;
    const truth=Array.from({length:1<<M},(_,mask)=>value(mask)); total+=truth.length;
    for(let mask=1;mask<truth.length;mask++)if(!truth[mask]){
      let isMin=true;for(let h=0;h<M;h++)if((mask&(1<<h))&&!truth[mask^(1<<h)])isMin=false;
      if(isMin){minimal++;const k=Math.max(...B);let sum=0,size=0;for(let h=0;h<M;h++)if(mask&(1<<h)){sum+=Math.pow(2,-B[h]);size++;}
        if(sum>1||size>2**k)throw Error("weighted bound");weighted++;
      }
    }
  }
  for(let n=1;n<=3;n++)for(let qmask=0;qmask<1<<n;qmask++){
    const q=Array.from({length:n},(_,i)=>qmask&(1<<i)?"A":"E");
    for(let t=0;t<2**(1<<n);t++)run(q,Array.from({length:1<<n},(_,i)=>(t>>i)&1));
  }
  for(let r=0;r<1000;r++){
    const n=4+(rng()%3);let q=Array.from({length:n},(_,i)=>((rng()>>>16)&1)?"A":"E");
    if(q.filter(x=>x==="A").length>3)continue;
    const table=Array.from({length:1<<n},()=>((rng()>>>15)&1));run(q,table);random++;
  }
  // Test tight family: for each u exactly B vectors e, mirror strategy loses,
  // and for every omitted history t the explicit causal strategy wins all others.
  for(let b=1;b<=8;b++){
    const M=1<<b;
    function F(u,e){let mismatch=false;for(let i=0;i<b;i++){const a=(e>>i)&1,v=(u>>i)&1;if(mismatch&&a)return false;if(a!==v)mismatch=true;}return mismatch;}
    for(let u=0;u<M;u++){
      let cnt=0;for(let e=0;e<M;e++)cnt+=+F(u,e);
      if(cnt!==b||F(u,u))throw Error("tight count");tight++;
      for(let t=0;t<M;t++){
        let e=0,matched=true;
        for(let i=0;i<b;i++){const bit=matched?((t>>i)&1):0;e|=bit<<i;if(bit!==((u>>i)&1))matched=false;}
        if(F(u,e)!==(u!==t))throw Error("missing history strategy");tight++;
      }
    }
  }
  // Adjacent prefix equalities are equivalent to all pair equalities.
  for(let trial=0;trial<2000;trial++){
    const bits=1+rng()%5,M=1<<bits;
    let arr=Array.from({length:M},(_,i)=>i).filter(()=>((rng()>>>16)&1)).sort((a,b)=>a-b);
    const vals=arr.map(()=>((rng()>>>16)&1));
    for(let j=0;j<=bits;j++){
      const p=x=>x>>(bits-j);let all=true,adj=true;
      for(let a=0;a<arr.length;a++)for(let b=a+1;b<arr.length;b++)if(p(arr[a])===p(arr[b])&&vals[a]!==vals[b])all=false;
      for(let a=1;a<arr.length;a++)if(p(arr[a-1])===p(arr[a])&&vals[a-1]!==vals[a])adj=false;
      if(all!==adj)throw Error("adjacent prefix");adjacent++;
    }
  }
  return {restricted_truth_values:total,minimal_false_sets:minimal,weighted_checks:weighted,random_games:random,tight_family_checks:tight,adjacent_prefix_checks:adjacent,discrepancies:0};
}
console.log(JSON.stringify(check(), null, 2));
