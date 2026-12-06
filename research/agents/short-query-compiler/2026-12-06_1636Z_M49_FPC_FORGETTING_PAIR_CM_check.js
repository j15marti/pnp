// M49-FPC finite controls; not asymptotic proof verification.
const checks = (function checker(){
  let checks=0;const A=(x)=>{checks++;if(!x)throw Error("assertion "+checks)};
  const wt=x=>{let r=0;for(;x;x&=x-1)r++;return r};
  const mul=(n,s,u,tr=false)=>{let v=0;for(let i=0;i<n;i++){let b=0;for(let j=0;j<n;j++)b^=((s>>(n-1+(tr?j-i:i-j)))&1)*((u>>j)&1);v|=b<<i}return v};
  for(let n=1;n<=5;n++)for(let u=1;u<(1<<n);u++)for(let tr of [false,true]){
    let counts=Array(1<<n).fill(0);for(let s=0;s<(1<<(2*n-1));s++)counts[mul(n,s,u,tr)]++;
    for(let c of counts)A(c===(1<<(n-1)));
  }
  for(let n=1;n<=4;n++)for(let s=0;s<(1<<(2*n-1));s++){
    let C=Array.from({length:1<<n},(_,u)=>u|(mul(n,s,u)<<n));
    let D=Array.from({length:1<<n},(_,v)=>mul(n,s,v,true)|(v<<n));
    for(let x of C)for(let y of D)A((wt(x&y)&1)===0);
    let dd=Math.min(...D.slice(1).map(wt));let d=Math.min(...C.slice(1).map(wt));
    for(let mask=0;mask<(1<<(2*n));mask++)if(wt(mask)<dd){
      let k=wt(mask);let freq=new Map();for(let x of C)freq.set(x&mask,(freq.get(x&mask)||0)+1);
      A(freq.size===1<<k);for(let f of freq.values())A(f===1<<(n-k));
    }
    for(let x of C)for(let j=1;j<(1<<(2*n));j++)if(wt(j)<d)A(!C.includes(x^j));
  }
  // Variable-length states: exact minimum average length over 2^j distinct strings.
  for(let j=1;j<=14;j++){let count=0,sum=0;for(let l=0;count<2**j;l++){let q=Math.min(2**l,2**j-count);sum+=q*l;count+=q}A(sum/2**j>=j-2);A(sum/2**j>=(j-1)/2)}
  // Adaptive address model: next address in a disjoint pair depends on prior state.
  // Enumerate paths and check collision extension on union of queried sets.
  for(let m=2;m<=8;m++)for(let mode of ["forget","keep"]){
    let paths=[{state:0,assign:new Map(),history:[]}];
    for(let j=0;j<m;j++){
      let nxt=[];for(let p of paths){let addr=2*j+(p.state&1);for(let bit of [0,1]){let assign=new Map(p.assign);assign.set(addr,bit);nxt.push({state:mode==="forget"?(p.state^bit):2*p.state+bit,assign,history:[...p.history,bit]})}}paths=nxt;
      let buckets=new Map();for(let p of paths){let a=buckets.get(p.state)||[];a.push(p);buckets.set(p.state,a)}
      if(mode==="keep")A(buckets.size===2**(j+1));
      else if(j>=1)A(buckets.size<2**(j+1));
      for(let bucket of buckets.values())if(bucket.length>1){
        let p=bucket[0],q=bucket[1],u=new Map(p.assign),v=new Map(q.assign);
        for(let [i,b] of p.assign)if(!v.has(i))v.set(i,b);
        for(let [i,b] of q.assign)if(!u.has(i))u.set(i,b);
        let diff=[...u.keys()].filter(i=>u.get(i)!==v.get(i));
        A(diff.length>0);A(diff.every(i=>p.assign.has(i)&&q.assign.has(i)));A(u.size<=2*(j+1));
        for(let [w,orig] of [[u,p],[v,q]]){let st=0;for(let k=0;k<=j;k++){let a=2*k+(st&1),b=w.get(a);A(b===orig.history[k]);st=mode==="forget"?(st^b):2*st+b}A(st===orig.state)}
      }
    }
  }
  // Quantitative budget and high-block constants.
  for(let D=33;D<=400;D++)for(let R=0;R<=Math.floor((D-1)/32)-1;R++){let K=2*(R+1),m=Math.floor((D-1)/(2*K));A(m>=8);A(2*K*m<D);A(K-R>=R+1);A((K-R)*m*m/16>=(D-1)**2/(1024*(R+1)))}
  return checks;
})();
console.log({checks, failures:0});
