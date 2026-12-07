// Finite controls, not a formal verifier of the asymptotic theorem.
function checker() {
  const count={cylinder:0,cover:0,block:0,linear:0,syndrome:0};
  const assert=(ok,k)=>{if(!ok)throw Error("failed "+k);count[k]++};
  const par=x=>{let p=0;while(x){p^=1;x&=x-1}return p};
  const wt=x=>{let p=0;while(x){p++;x&=x-1}return p};
  let seed=11235813;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};
  const binom=(n,d)=>{let z=1;for(let i=0;i<d;i++)z=z*(n-i)/(i+1);return Math.round(z)};
  for(let n=1;n<=5;n++){
    const N=1<<n;
    const cases=n<=3?1<<N:200;
    for(let c=0;c<cases;c++){
      const col=Array.from({length:N},(_,x)=>n<=3?(c>>x)&1:rand()%4);
      const S=Array.from({length:N},(_,x)=>x).filter(x=>n<=3||rand()%5!==0);
      if(!S.length)continue;
      const G=new Set(S.map(x=>col[x])).size;
      for(let d=0;d<=n;d++){
        let covered=[new Set(),new Set()];
        for(let mask=0;mask<N;mask++)if(wt(mask)===d){
          const groups=new Map();
          for(const x of S){const key=col[x]*N+(x&mask);if(!groups.has(key))groups.set(key,[]);groups.get(key).push(x)}
          for(const xs of groups.values()){
            let pair=[0,0];
            for(let y=0;y<N;y++){
              const h=par(xs[0]&y);
              if(xs.every(x=>par(x&y)===h)){
                pair[h]+=xs.length;
                for(const x of xs)covered[h].add(x*N+y);
              }
            }
            assert(pair[0]<=N,"cylinder");
            assert(pair[1]<=N/2,"cylinder");
          }
        }
        const M=G*binom(n,d)*2**d;
        assert(covered[0].size<=M*N,"cover");
        assert(covered[1].size<=M*N/2,"cover");
      }
      for(let L=1;L<=n;L++)for(let start=0;start+L<=n;start++){
        const mask=((1<<L)-1)<<start, groups=new Map();
        for(const x of S){const key=col[x]*N+(x&~mask);groups.set(key,(groups.get(key)||0)+1)}
        let bad=0;for(const v of groups.values())if(v<=2)bad+=v;
        assert(bad<=2*G*2**(n-L),"block");
      }
    }
  }
  for(let n=1;n<=7;n++)for(let rep=0;rep<100;rep++){
    const N=1<<n, rows=Array.from({length:rand()%(n+1)},()=>rand()%N);
    let span=new Set([0]);for(const a of rows)span=new Set([...span,...[...span].map(x=>x^a)]);
    const ker=Array.from({length:N},(_,x)=>x).filter(x=>rows.every(a=>par(a&x)===0));
    for(let y=0;y<N;y++){
      let best=n;for(const a of span)best=Math.min(best,wt(y^a));
      let cert=n;for(let mask=0;mask<N;mask++)if(wt(mask)<cert&&ker.every(x=>(x&mask)!==0||par(y&x)===0))cert=wt(mask);
      assert(cert===best,"linear");
    }
  }
  // GF(8) using X^3+X+1, Vandermonde syndrome for eight binary positions.
  const mul=(a,b)=>{let out=0;while(b){if(b&1)out^=a;b>>=1;a<<=1;if(a&8)a^=11;}return out};
  for(let D=2;D<=8;D++)for(let x=1;x<256;x++){
    let z=0;const v=Array.from({length:8},(_,i)=>1);
    for(let j=0;j<D-1;j++){let s=0;for(let i=0;i<8;i++){if(x&(1<<i))s^=v[i];v[i]=mul(v[i],i)}z|=s}
    assert(z!==0||wt(x)>=D,"syndrome");
  }
  return count;
}
console.log(checker());
