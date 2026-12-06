function check(){
  let checks=0,cases=0,valid=0,lowSupport=0,common=0,raw=0;
  const assert=(b,msg)=>{checks++;if(!b)throw Error(msg)};
  function support(mask,N){let d=0;for(let j=0;j<N;j++){let dep=false;for(let a=0;a<2**N;a++){if(((mask>>>a)&1)!==((mask>>>(a^(1<<j)))&1)){dep=true;break}}if(dep)d++}return d}
  for(const [n,k] of [[1,2],[1,3],[1,4],[2,2]]){
    const N=n*k,A=2**N,full=(2**A)-1,blockMask=(1<<n)-1;
    const sup=Array.from({length:full+1},(_,f)=>support(f,N));
    for(let F=0;F<2**(2**n);F++){
      let force=0;
      for(let a=0;a<A;a++){for(let j=0;j<k;j++){const v=(a>>>(j*n))&blockMask;if((F>>>v)&1){force|=1<<a;break}}}
      for(let T=0;T<=full;T++){
        cases++;
        const ok=F===0?T===0:(T&force)===force;
        if(!ok)continue;
        valid++;
        if(sup[T]<=k-1){lowSupport++;assert(T===(F===0?0:full),"bounded tag");}
        if(F!==0&&T!==full)assert(sup[T]>=k,"wrong tag support");
      }
      assert(F===0?force===0:force!==0,"force mask");
      // Raw probe certificates at tag-zero input: every block must be touched
      if(F!==0)for(let a=0;a<A;a++)if(((force>>>a)&1)===0){
        for(let P=0;P<2**N;P++){
          let hasAll=true;for(let j=0;j<k;j++)if(((P>>>(j*n))&blockMask)===0)hasAll=false;
          if(!hasAll){let ext=false;for(let b=0;b<A;b++)if((a&P)===(b&P)&&((force>>>b)&1)){ext=true;break}
            raw++;assert(ext,"unprobed block permits witness");}
        }
      }
    }
  }
  for(let k=2;k<=4;k++){
    const A=2**k,full=2**A-1,andMask=2**(A-1);
    for(let T=0;T<=full;T++){
      const d=support(T,k);
      if(d<=k-1){assert(T!==andMask,"AND support gap");common++}
      if(T===andMask)assert(d===k,"AND exact support");
    }
  }
  // Pairwise refuter overlap criterion on all nonempty allowed subsets of a 2-response alphabet, for two rows.
  for(let a0=1;a0<4;a0++)for(let a1=1;a1<4;a1++)for(let b0=1;b0<4;b0++)for(let b1=1;b1<4;b1++){
    let overlap=false;for(let x=0;x<2;x++)for(let y=0;y<2;y++)if((a0&(1<<x))&&(b0&(1<<x))&&(a1&(1<<y))&&(b1&(1<<y)))overlap=true;
    assert(overlap===Boolean((a0&b0)&&(a1&b1)),"rowwise overlap");
  }
  return {checks,cases,valid,lowSupport,common,raw};
}
console.log(JSON.stringify(check()));
