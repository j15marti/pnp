// PDT addendum exact non-saturated public-prefix checker.
function checker(){
  const assert=x=>{if(!x)throw Error("assertion failed")};
  let local=0,unique=0,subsets=0,vulnerableChecks=0;
  // At ancestor with true parent count 2h, each child capacity 2h.
  for(let h=1;h<=128;h++)for(const sign of [1,-1]){
    let allowed=0;
    for(let u=0;u<=2*h;u++){
      const v=2*h-u;
      const a=[u,v];
      const pick=(b)=>sign===1?(a[0]>b[0]?0:a[1]>b[1]?1:-1):(b[0]>a[0]?0:b[1]>a[1]?1:-1);
      const left=[h-sign,h],right=[h,h-sign];
      const good=pick(left)===0&&pick(right)===1;
      assert(good===(u===h&&v===h));local++;
      if(good)allowed++;
    }
    assert(allowed===1);unique++;
  }
  // For every subset of target successes up to 16 leaves, vulnerable successes <= failures.
  for(let m=1;m<=4;m++){
    const K=1<<m;
    for(let S=0;S<(1<<K);S++){
      let good=0,bad=0;
      const contains=(lo,size)=>{for(let x=lo;x<lo+size;x++)if((S>>>x)&1)return true;return false};
      for(let i=0;i<K;i++)if((S>>>i)&1){
        let vulnerable=false;
        for(let size=K;size>=2;size>>=1){
          let lo=Math.floor(i/size)*size,h=size/2;
          if(!contains(lo,h)||!contains(lo+h,h))vulnerable=true;
        }
        if(vulnerable)bad++;else good++;
      }
      let successes=0;for(let i=0;i<K;i++)successes+=(S>>>i)&1;
      assert(bad<=K-successes);assert(good>=2*successes-K);subsets++;vulnerableChecks+=2;
    }
  }
  return {local,unique,subsets,vulnerableChecks};
}
console.log(JSON.stringify(checker(),null,2));
