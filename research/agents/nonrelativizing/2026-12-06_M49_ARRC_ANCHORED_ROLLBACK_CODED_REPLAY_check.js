function checker(){
  let seed=0x6f19c91b, stats={fiberCases:0,anchorCases:0,boundaryCases:0,greedyBlockers:0,projectionChecks:0,roundingChecks:0,codeCases:0,codeBitChecks:0,rollbackQueries:0,rollbackWrites:0};
  const rng=n=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n};
  const assert=(x,m)=>{if(!x)throw Error(m)};
  const parity=x=>{let z=0;while(x){z^=1;x&=x-1}return z};
  function basis(xs,n){let a=Array(n).fill(0);for(let x of xs){for(let j=n-1;j>=0&&x;j--)if(x&(1<<j)){if(a[j])x^=a[j];else{a[j]=x;break}}}return a.filter(Boolean)}
  function masks(m,b,q){let a=[];for(let j=0;j<(1<<m);j++)if(j.toString(2).replace(/0/g,"").length===q){let z=0;for(let i=0;i<m;i++)if(j&(1<<i))z|=((1<<b)-1)<<(b*i);a.push(z)}return a}
  function test(S,m,b,q){let n=m*b,N=1<<n,B=masks(m,b,q),C=B.length;if(!S.length)return;
    stats.fiberCases++;
    let sums=Array(S.length).fill(0), cache=S.map(x=>B.map(z=>basis(S.filter(y=>(x&z)===(y&z)).map(y=>x^y),n)));
    for(let j=0;j<C;j++){let a=cache.reduce((s,v)=>s+(N>>v[j].length),0),pi=new Set(S.map(x=>x&B[j])).size;assert(a<=N*pi,"projection bound");stats.projectionChecks++;for(let i=0;i<S.length;i++)sums[i]+=N>>cache[i][j].length}
    let thetaNumer=C*(1<<(b*q));assert(sums.reduce((a,b)=>a+b,0)<=N*thetaNumer,"anchor mean");
    if(S.length<thetaNumer)return;
    stats.anchorCases++;if(S.length===thetaNumer)stats.boundaryCases++;
    assert(sums.filter(v=>v<N).length>=S.length-thetaNumer,"sampling probability");
    let i=sums.findIndex(v=>v<=N);assert(i>=0,"anchor exists");
    let W=cache[i];let mult=y=>{let c=W.filter(w=>w.every(v=>!parity(v&y))).length;return c===C?1:c};
    let all=Array.from({length:N},(_,i)=>i),total=a=>a.reduce((s,y)=>s+mult(y),0);
    assert(total(all)<N,"corrected mean");
    for(let j=0;j<n;j++){let a=all.filter(y=>!(y&(1<<j))),d=all.filter(y=>y&(1<<j));all=total(a)<=total(d)?a:d}
    let y=all[0],x=S[i];assert(mult(y)===0,"greedy zero");
    for(let z of B)assert(S.some(u=>(u&z)===(x&z)&&parity((x^u)&y)),"actual anchored alternative");
    stats.greedyBlockers++;
  }
  for(let b of [1,2])for(let q of [1,2]){let m=3,N=1<<(m*b);for(let k=0;k<250;k++){let density=rng(101),S=Array.from({length:N},(_,i)=>i).filter(()=>rng(100)<density);test(S,m,b,q)}}
  test([...Array.from({length:16},(_,i)=>i*4),1],3,2,1);
  for(let m=2;m<=15;m++)for(let q=1;q<m;q++){let C=1n;for(let i=1;i<=q;i++)C=C*BigInt(m-i+1)/BigInt(i);for(let b=1;b<=20;b++){let A=1n<<BigInt(b);if(A<BigInt(q)*C)continue;let M=0n,c=1n;for(let j=0;j<=q;j++){if(j)c=c*BigInt(m-j+1)/BigInt(j);M+=c*(A-1n)**BigInt(j)}for(let s=b*q;s<=m*b;s++){let size=1n<<BigInt(s);if(size>M){assert(size>=C*A**BigInt(q),"wide rounding");stats.roundingChecks++}}}}
  for(let [m,poly] of [[2,7],[3,11],[4,19],[5,37]]){
    let Q=1<<m,k=Q/2,t=Q/4;
    function mul(a,b){let c=0;while(b){if(b&1)c^=a;b>>=1;a<<=1;if(a&Q)a^=poly}return c}
    function pow(a,n){let r=1;while(n){if(n&1)r=mul(r,a);a=mul(a,a);n>>=1}return r}
    for(let a=1;a<Q;a++)assert(mul(a,pow(a,Q-2))===1,"field inverse");
    function ev(a,x){let r=0;for(let i=a.length-1;i>=0;i--)r=mul(r,x)^a[i];return r}
    function solve(M){let n=M[0].length-1, piv=[],r=0;for(let c=0;c<n;c++){let j=M.findIndex((row,i)=>i>=r&&row[c]);if(j<0)continue;[M[r],M[j]]=[M[j],M[r]];let z=pow(M[r][c],Q-2);M[r]=M[r].map(v=>mul(v,z));for(let i=0;i<M.length;i++)if(i!==r&&M[i][c]){let s=M[i][c];M[i]=M[i].map((v,l)=>v^mul(s,M[r][l]))}piv.push(c);r++}
      for(let i=r;i<M.length;i++)assert(!M[i][n],"inconsistent BW");let v=Array(n).fill(0);piv.forEach((c,i)=>v[c]=M[i][n]);return v;
    }
    function decode(bits){let sym=[];for(let i=0;i<Q;i++){let best=-1,score=-1;for(let a=0;a<Q;a++){let s=0;for(let j=0;j<Q;j++)s+=bits[i*Q+j]===parity(a&j);if(s>score){best=a;score=s}}sym.push(best)}
      let M=sym.map((a,x)=>[...Array.from({length:k+t},(_,i)=>pow(x,i)),...Array.from({length:t},(_,i)=>mul(a,pow(x,i))),mul(a,pow(x,t))]);
      let v=solve(M),r=v.slice(0,k+t),E=v.slice(k+t).concat(1),P=Array(k).fill(0);
      for(let i=r.length-1;i>=t;i--){let a=r[i];P[i-t]=a;for(let j=0;j<=t;j++)r[i-t+j]^=mul(a,E[j])}assert(r.every(v=>v===0),"division remainder");return P;
    }
    for(let c=0;c<80;c++){let p=Array.from({length:k},()=>rng(Q)),bits=[];for(let x=0;x<Q;x++)for(let y=0;y<Q;y++)bits.push(parity(ev(p,x)&y));let faults=new Set(),cnt=rng(Math.floor(Q*Q/32)+1);while(faults.size<cnt)faults.add(rng(Q*Q));for(let i of faults)bits[i]^=1;let decoded=decode(bits);assert(decoded.every((v,i)=>v===p[i]),"coded recovery");stats.codeCases++;stats.codeBitChecks+=Q*Q}
  }
  for(let r=0;r<50;r++){let state=new Map();for(let j=0;j<100;j++)state.set(rng(500),rng(100000));let baseline=new Map(state);for(let q=0;q<50;q++){let log=[],len=1+rng(100);for(let j=0;j<len;j++){let a=rng(500),had=state.has(a),old=state.get(a);log.push([a,had,old]);if(rng(4))state.set(a,rng(100000));else state.delete(a)}for(let j=log.length-1;j>=0;j--){let [a,had,old]=log[j];if(had)state.set(a,old);else state.delete(a)}assert(state.size===baseline.size&&[...baseline].every(([k,v])=>state.get(k)===v),"rollback");stats.rollbackQueries++;stats.rollbackWrites+=len}}
  return stats;
}
console.log(JSON.stringify(checker()));
