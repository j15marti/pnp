// M49-EIC finite semantic checker. Node.js, no dependencies.
function verify() {
  let affine=0,minFail=Infinity,rankTests=0,padChecks=0,finite=0;
  const parity=x=>{let p=0;while(x){p^=1;x&=x-1;}return p};
  const S=Array.from({length:16},(_,i)=>i).filter(i=>parity((i>>2)&(i&3))===0);
  for(let mat=0;mat<65536;mat++){
    const a=S.map(x=>{let y=0;for(let j=0;j<4;j++) y|=parity(x&((mat>>(4*j))&15))<<j;return y;});
    for(let b=0;b<16;b++){
      let mask=0;for(const v of a) if((v^b)<S.length)mask|=1<<(v^b);
      let cnt=0;for(let q=mask;q;q&=q-1)cnt++;
      const failures=S.length-cnt;
      if(failures<2)throw Error("affine bound");
      minFail=Math.min(minFail,failures);affine++;
    }
  }
  for(let m=2;m<=7;m++){
    const M=1<<m, C=M+(M-1)*(M>>1),seen=new Set();
    for(let x=0;x<M;x++)for(let y=0;y<M;y++)if(!parity(x&y)){
      let r=y;
      if(x){let j=0;while(!(x&(1<<j)))j++;
        const compressed=(y&((1<<j)-1))|((y>>(j+1))<<j);
        r=M+(x-1)*(M>>1)+compressed;
        if(r<M||r>=C)throw Error("rank range");
      }
      if(seen.has(r))throw Error("rank collision");
      seen.add(r);rankTests++;
    }
    if(seen.size!==C)throw Error("rank coverage");
  }
  for(let n=1;n<=8;n++)for(let C=0;C<=1<<n;C++)for(let c=0;c<=1<<n;c++){
    const N=(n+2)**2, h=N-(n+2),scale=1n<<BigInt(N-n),D=1n<<BigInt(h);
    const delta=BigInt(C-c)*scale;
    if(c<C&&delta<=D)throw Error("padding");
    if(c===C&&delta!==0n)throw Error("coverage");
    padChecks++;
  }
  for(let a=0;a<16;a++)for(let c=0;c<=4;c++)for(let h=0;h<=2;h++){
    const src=Array.from({length:4},(_,i)=>i).filter(i=>a&(1<<i));
    const seen=new Set();
    for(let i=0;i<src.length;i++){
      const tag=i<c?0:1,index=i<c?i:i-c;
      seen.add(`${tag}:${index}`);
    }
    const admissible=src.length<=c+(1<<h);
    const valid=seen.size===src.length&&src.every((x,i)=>i<c||i-c<(1<<h));
    if(admissible!==valid)throw Error("capacity");
    finite++;
  }
  return {affine,minFail,rankTests,padChecks,finite};
}
console.log(verify());
