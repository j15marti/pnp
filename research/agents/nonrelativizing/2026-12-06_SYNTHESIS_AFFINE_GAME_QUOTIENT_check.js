function verify() {
  let seed=20261206>>>0;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
  const parity=x=>{let p=0;while(x){p^=1;x&=x-1}return p};
  const image=cols=>Array.from({length:1<<cols.length},(_,x)=>cols.reduce((s,c,i)=>s^(((x>>i)&1)?c:0),0));
  const basis=cols=>{let a=[];for(let c of cols){for(const v of a)c=Math.min(c,c^v);if(c){a.push(c);a.sort((x,y)=>y-x)}}return a};
  const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
  let games=0,states=0,minima=0,policies=0,rankcases=0;
  for(let trial=0;trial<1200;trial++){
    const r=1+rnd(5),k=1+rnd(4),M=1<<r,cols=Array.from({length:k},()=>Array.from({length:rnd(4)},()=>rnd(M)));
    const ex=Array.from({length:k},()=>!!rnd(2)),h=Array.from({length:M},()=>rnd(2));
    let dp=h.slice();
    const brute=(j,s)=>j===k?h[s]:image(cols[j]).map(v=>brute(j+1,s^v)).reduce((a,b)=>ex[j]?a|b:a&b,ex[j]?0:1);
    for(let j=k-1;j>=0;j--)for(const v of basis(cols[j])){const old=dp;dp=old.map((x,s)=>ex[j]?x|old[s^v]:x&old[s^v])}
    for(let s=0;s<M;s++){assert(dp[s]===brute(0,s),"quotient DP");states++}
    games++;
  }
  // For at most two input coordinates, all vector functions need 0 or 1 AND:
  // all affine => 0; otherwise the only possible nonlinear monomial is x1*x2.
  const mc=(arr,dim)=>dim<2?0:((arr[0]^arr[1]^arr[2]^arr[3])===0?0:1);
  const optimum=(aa,bb,R)=>{let best=Infinity;const f=Array(aa.length).fill(0);const visit=i=>{if(i===aa.length){policies++;best=Math.min(best,mc(f,Math.log2(aa.length)));return}for(let v=0;v<bb.length;v++)if(!R[aa[i]^bb[v]]){f[i]=v;visit(i+1)}};visit(0);return best};
  for(let trial=0;trial<1000;trial++){
    const M=8,A=[rnd(M),rnd(M)],B=[rnd(M),rnd(M)],h=Array.from({length:M},()=>rnd(2));
    const a=image(A),b=image(B),qa=image(basis(A)),qb=image(basis(B));
    const x=optimum(a,b,h),y=optimum(qa,qb,h);
    assert(x===y,"minimum AND cost differs");minima++;
  }
  for(let k=1;k<=7;k++){
    const m=2*k,mask=(1<<m)-1;
    const ip=x=>parity((x&((1<<k)-1))&(x>>k));
    for(let v=1;v<=mask;v++){let isPeriod=true;for(let x=0;x<=mask;x++)if(ip(x)!==ip(x^v)){isPeriod=false;break}assert(!isPeriod,"inner product nonzero period");rankcases++}
  }
  return {games,states,minima,policies,rankcases};
}
console.log(JSON.stringify(verify()));
