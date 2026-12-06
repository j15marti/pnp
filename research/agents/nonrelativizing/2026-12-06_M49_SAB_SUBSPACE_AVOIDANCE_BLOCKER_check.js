/* M49-SAB finite checker. Exhaustive small fibers; does not implement NSR counting. */
function checker(){
  let checks=0,globalCases=0,localCases=0,globalGreedy=0,localGreedy=0,spectralCases=0,wideCases=0,rankCases=0,anchorCertificates=0;
  const ok=(v,msg)=>{checks++;if(!v)throw Error(msg)};
  const pc=x=>{let n=0;for(;x;x&=x-1)n++;return n};
  const dot=(x,y)=>pc(x&y)&1;
  const range=n=>Array.from({length:n},(_,i)=>i);
  const basis=xs=>{let a=[];for(let x of xs){for(let v of a)x=Math.min(x,x^v);if(x){a.push(x);a.sort((a,b)=>b-a)}}return a};
  const comb=(m,q)=>{let out=[];for(let x=0;x<2**m;x++)if(pc(x)===q)out.push(x);return out};
  const masks=(m,b,q)=>comb(m,q).map(j=>range(m).reduce((a,i)=>a|(((j>>i)&1)?((2**b-1)<<(i*b)):0),0));
  const inU=(y,W)=>W.every(w=>!dot(y,w));
  const spanPairs=(S,B)=>{let reps=new Map(),a=[];for(let x of S){let z=x&B;if(reps.has(z))a.push(x^reps.get(z));else reps.set(z,x)}return basis(a)};
  const localSpan=(S,B,x)=>basis(S.filter(z=>(z&B)===(x&B)).map(z=>z^x));
  const ccount=(n,p,k,W)=>{let rows=W.map(w=>[w,0]);for(let i=0;i<k;i++)rows.push([1<<i,(p>>i)&1]);let R=new Map();for(let [x,v] of rows){while(x){let j=31-Math.clz32(x);if(!R.has(j)){R.set(j,[x,v]);break}let [u,t]=R.get(j);x^=u;v^=t}if(!x&&v)return 0}return 2**(n-R.size)};
  const corrected=(n,p,k,Ws)=>Ws.reduce((a,W)=>a+ccount(n,p,k,W),0)-(Ws.length-1)*ccount(n,p,k,basis(Ws.flat()));
  const greedy=(n,Ws)=>{let p=0;ok(corrected(n,0,0,Ws)<2**n,"greedy precondition");for(let k=0;k<n;k++){let a=corrected(n,p,k+1,Ws),b=corrected(n,p|(1<<k),k+1,Ws);if(b<a)p|=1<<k;ok(corrected(n,p,k+1,Ws)<2**(n-k-1),"prefix invariant")}ok(Ws.every(W=>!inU(p,W)),"missing frequency");return p};
  let seed=0x1495abcd;
  const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  const checkFiber=(n,b,q,S)=>{
    const m=n/b,C=masks(m,b,q),N=2**n,Ws=C.map(B=>spanPairs(S,B));
    const M=range(N).filter(y=>C.some(B=>(y&B)===y)).length;
    const covered=range(N).filter(y=>Ws.some(W=>inU(y,W)));
    globalCases++;
    for(let y=0;y<N;y++){let direct=C.some(B=>{let labels=new Map();for(let x of S){let a=x&B,d=dot(x,y);if(labels.has(a)&&labels.get(a)!==d)return false;labels.set(a,d)}return true});ok(direct===Ws.some(W=>inU(y,W)),"global span exact")}
    ok(covered.length*S.length<=M*N,"spectral covered fraction");
    if(S.length>M){spectralCases++;ok(covered.length<N,"spectral missing")}
    let count=corrected(n,0,0,Ws);ok(count>=covered.length,"corrected multiplicity upper");
    if(count<N){let y=greedy(n,Ws);globalGreedy++;for(let B of C){let found=S.some(x=>S.some(z=>(x&B)===(z&B)&&dot(x^z,y)));ok(found,"global pair certificate")}}
    if(2**b>=q*C.length){let s=Math.floor(Math.log2(S.length));if(2**s>M){wideCases++;ok(C.length*2**(b*q)<=2**s,"wide rounding");ok(count<N,"wide corrected coverage");}}
    for(let x of S.slice(0,8)){let Ls=C.map(B=>localSpan(S,B,x));localCases++;let local=corrected(n,0,0,Ls);if(local<N){let y=greedy(n,Ls);localGreedy++;for(let B of C)ok(S.some(z=>(x&B)===(z&B)&&dot(x^z,y)),"anchored blocker");anchorCertificates++}}
  };
  for(let mask=1;mask<256;mask++){let S=range(8).filter(x=>(mask>>x)&1);checkFiber(3,1,1,S);checkFiber(3,1,2,S)}
  for(let b of [1,2,3,4])for(let m of [2,3]){let n=b*m;if(n>8)continue;for(let i=0;i<35;i++){let S=range(2**n).filter(()=>rand()<.65);if(S.length)for(let q=1;q<m;q++)checkFiber(n,b,q,S)}}
  // Exact counterexamples to two tempting converses.
  const shell=[1,2,4,8],y=3;ok(shell.every(x=>masks(4,1,1).some(B=>inU(y,localSpan(shell,B,x)))),"pointwise local coverage");
  ok(masks(4,1,1).every(B=>!inU(y,spanPairs(shell,B))),"no common first probe");
  const mux=[0,2,1,5];ok(masks(3,1,2).every(B=>!inU(7,spanPairs(mux,B))),"no fixed two-probe set");
  ok(mux.every(x=>dot(x,7)===(((x&1)?1+((x>>2)&1):((x>>1)&1))&1)),"adaptive multiplexer");
  // Formal syndrome rank controls on a one-layer masked quadratic circuit.
  function rankBig(xs){let piv=new Map();for(let x of xs){while(x){let j=x.toString(2).length-1;if(!piv.has(j)){piv.set(j,x);break}x^=piv.get(j)}}return piv.size}
  function syndrome(rows,n){let mask=(1n<<BigInt(n))-1n;return [rankBig(rows.map(v=>v&mask)),rankBig(rows)-rankBig(rows.map(v=>v&mask))]}
  for(let g=1;g<=14;g++){
    let n=2*g+1,rows=range(2*g).map(i=>1n<<BigInt(i));let out=1n<<BigInt(n-1);for(let i=0;i<g;i++)out|=1n<<BigInt(n+i);rows.push(out);
    let [r,h]=syndrome(rows,n);ok(r===n&&h===0,"full rank masked encoder");
    for(let i=0;i<Math.min(n,5);i++){
      let B=range(n).filter(j=>(j+i)%3===0),bb=B.reduce((a,j)=>a|(1n<<BigInt(j)),0n);
      let [rf,hf]=syndrome(rows.map(v=>v&~bb),n);ok(rf===n-B.length&&hf<=1,"restriction rank");
      let pair=[];for(let copy=0;copy<2;copy++)for(let v of rows){let row=0n;for(let j=0;j<n+g;j++)if((v>>BigInt(j))&1n){let k=j<n?(copy===0||B.includes(j)?j:n+j):2*n+copy*g+(j-n);row|=1n<<BigInt(k)}pair.push(row)}
      let [rp,hp]=syndrome(pair,2*n);ok(rp===2*n-B.length&&hp<=2,"pair rank");rankCases++;
    }
  }
  // Pure integer rounding checks, independent of finite fiber sampling.
  const bin=(n,k)=>{let v=1n;for(let j=1;j<=k;j++)v=v*BigInt(n-j+1)/BigInt(j);return v};
  let rounding=0;for(let m=2;m<=18;m++)for(let q=1;q<m;q++)for(let b=1;b<=18;b++){
    let C=bin(m,q),A=1n<<BigInt(b);if(A<BigInt(q)*C)continue;let M=0n;for(let j=0;j<=q;j++)M+=bin(m,j)*(A-1n)**BigInt(j);
    let s=M.toString(2).length;ok(C*A**BigInt(q)<=1n<<BigInt(s),"integer wide rounding");rounding++;
  }
  return {checks,globalCases,localCases,globalGreedy,localGreedy,spectralCases,wideCases,rankCases,anchorCertificates,rounding};
}
console.log(JSON.stringify(checker(), null, 2));
