function check(){
  const out={range:0,cylinder:0,controllers:0,transcripts:0,partial:0,exact_threshold:0};
  function assert(x){if(!x)throw Error("check failed")}
  function pop(x){let c=0;while(x){x&=x-1;c++}return c}
  function choose(n,k){let c=1;for(let i=1;i<=k;i++)c=c*(n-i+1)/i;return Math.round(c)}
  for(let n=1;n<=4;n++)for(let r=1;r<=3;r++){
    const M=1<<n,U=1<<(n+r);
    for(let a=0;a<M;a++){
      const image=new Set(Array.from({length:M},(_,x)=>x===a?x^1:x));
      assert(image.size===M-1 && Array.from({length:U},(_,x)=>x).find(x=>!image.has(x))===a && !image.has(U-1));out.range++;
      for(let mask=0;mask<U;mask++)if(pop(mask)<=r-1)for(let b=0;b<U;b++)if((b&mask)===b){
        let total=0,bad=0;for(let x=0;x<U;x++)if((x&mask)===b){total++;bad+=Number(image.has(x))}
        assert(2*bad<=total);out.cylinder++;
      }
    }
  }
  for(const M of [2,4,8])for(let K=1;K<=3;K++)for(let q=0;q<=K*(M-1);q++)for(let policy=0;policy<6;policy++){
    let leaves=new Map(),success=0,partial=Array(K+1).fill(0);
    for(let id=0;id<M**K;id++){
      let a=Array.from({length:K},(_,j)=>Math.floor(id/M**j)%M);
      let cand=Array.from({length:K},()=>Array.from({length:M},(_,x)=>x)),history="",hits=0,hash=policy+1;
      for(let t=0;t<q;t++){
        const opts=[];for(let j=0;j<K;j++)if(cand[j].length>1)for(const x of cand[j])opts.push([j,x]);
        if(!opts.length)break;
        const [j,x]=opts[hash%opts.length], yes=a[j]===x;
        history+=yes?"1":"0";hits+=Number(yes);
        if(yes)cand[j]=[x];else cand[j]=cand[j].filter(y=>y!==x);
        hash=(hash*33+7*j+x+Number(yes)*13+1)>>>0;
      }
      assert(hits<=K);let key=history.padEnd(q,"0"), pred=cand.map(v=>v[0]),correct=pred.filter((x,j)=>x===a[j]).length;
      if(leaves.has(key))assert(leaves.get(key).join(",")===pred.join(","));else leaves.set(key,pred);
      success+=Number(correct===K);for(let c=1;c<=K;c++)partial[c]+=Number(correct>=c);
      out.transcripts++;
    }
    const bound=Array.from({length:Math.min(K,q)+1},(_,i)=>choose(q,i)).reduce((a,b)=>a+b,0);
    assert(leaves.size<=bound && success<=leaves.size);out.controllers++;
    for(let c=1;c<=K;c++){assert(partial[c]<=leaves.size*choose(K,c)*M**(K-c));out.partial++}
    assert((success===M**K)===(q===K*(M-1)));out.exact_threshold++;
  }
  return out
}
console.log(JSON.stringify(check()));
