function check() {
  let seed=1717987;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};const parity=x=>{let p=0;while(x){p^=1;x&=x-1}return p};
  const choose=(n,q)=>{let k=1,v=1;for(let i=1;i<=Math.min(n,q);i++){k=k*(n-i+1)/i;v+=k}return v};
  let controls=0,bounds=0,trees=0,codeChecks=0;
  for(let n=2;n<=6;n++)for(let rep=0;rep<30;rep++){
    const C=2,s=rep%3,B=rep%2?2:1,d=1+rep%n,M=n+(rep%3),D=1<<n,cap=1<<(C+s);
    let dict=Array.from({length:M},(_,i)=>i<n?Array.from({length:D},(_,x)=>(x>>i)&1):Array.from({length:D},()=>rnd(65536)>=32768?1:0));
    let weights=Array.from({length:cap},()=>Array(D).fill(0));
    for(let x=0;x<D;x++)for(let u=0;u<(1<<C);u++){
      let z=rnd(cap);while(weights[z][x]>=B)z=(z+1)%cap;weights[z][x]++;
    }
    const used=weights.filter(w=>w.some(Boolean));
    for(let q=0;q<=Math.min(M,3);q++){
      let early=0,corr=0;
      for(const w of used)for(let a=0;a<(1<<d);a++){
        const xs=Array.from({length:D},(_,x)=>x).filter(x=>w[x]);
        function opt(xs,k){
          let plus=0,minus=0;for(const x of xs){if(parity(x&a))minus+=w[x];else plus+=w[x]}
          let e=plus&&minus?0:plus+minus,b=Math.abs(plus-minus);
          if(k&&plus&&minus)for(let i=0;i<M;i++){
            let l=xs.filter(x=>!dict[i][x]),r=xs.filter(x=>dict[i][x]);if(!l.length||!r.length)continue;
            let p=opt(l,k-1),t=opt(r,k-1);e=Math.max(e,p[0]+t[0]);b=Math.max(b,p[1]+t[1]);
          }return [e,b];
        }
        const [e,b]=opt(xs,q);early+=e;corr+=b;trees++;
      }
      const denom=2**(n+C+d),v=choose(M,q),factor=B*used.length*v/2**(C+d);
      if(early/denom>factor+1e-10||(corr/denom)**2>factor+1e-10)throw Error("bound failure");
      bounds+=2;
    }controls++;
  }
  // Hamming/simplex cosets: arbitrary mask a decomposes as dual row-space plus <=1 coordinate.
  for(let r=1;r<=3;r++){
    const n=(1<<r)-1;
    const syn=x=>{let a=0;for(let i=0;i<n;i++)if((x>>i)&1)a^=i+1;return a};
    const ker=Array.from({length:1<<n},(_,x)=>x).filter(x=>syn(x)===0);
    for(let a=0;a<(1<<n);a++){
      const j=syn(a),h=a^(j?1<<(j-1):0);if(syn(h))throw Error("bad correction");
      for(let x=0;x<(1<<n);x++){if(parity(a&x)!==(parity(h&x)^(j?((x>>(j-1))&1):0)))throw Error("bad output");codeChecks++}
    }
    if(ker.length!==2**(n-r))throw Error("bad dimension");
  }
  return {controls,bounds,trees,codeChecks,failures:0};
}
console.log(JSON.stringify(check(),null,2));
