// Exact finite controls; run with Node.js. Not an asymptotic benchmark.
function main(){
  const modpoly={2:7,3:11,4:19,5:37,6:67,7:131,8:283};
  function deg(x){return 31-Math.clz32(x)}
  function mul(a,b){let t=0;while(b){if(b&1)t^=a;a<<=1;b>>>=1}return t}
  function rem(a,f){while(a&&deg(a)>=deg(f))a^=f<<(deg(a)-deg(f));return a}
  function rev(a,k){let z=0;for(let i=0;i<=k;i++)z|=((a>>>i)&1)<<(k-i);return z}
  function parity(a){let p=0;while(a){a&=a-1;p^=1}return p}
  function invSeries(f,m){let u=1;for(let i=1;i<m;i++)if((mul(f,u)>>>i)&1)u|=1<<i;return u}
  let reduction=0, irreducibility=0,bias=0,trees=0,leaves=0,extension=0;
  for(let m=2;m<=8;m++){
    const f=modpoly[m],mask=(1<<(m-1))-1,u=invSeries(rev(f,m),m-1);
    for(let j=1;j<=Math.floor(m/2);j++)for(let g=1<<j;g<1<<(j+1);g++){if(!rem(f,g))throw Error("reducible");irreducibility++}
    for(let a=0;a<1<<m;a++)for(let b=0;b<1<<m;b++){
      const z=mul(a,b),q=rev(mul(rev(z,2*m-2),u)&mask,m-2),r=z^mul(q,f);
      if(r!==rem(z,f))throw Error("reciprocal reduction");reduction++;
    }
  }
  let state=123456789;function rnd(){state=(Math.imul(state,1664525)+1013904223)>>>0;return state}
  for(const m of [4,5,6,8]){
    const f=modpoly[m],M=1<<m,L=8,U=1<<L,hist=Array(U).fill(0);
    for(let b=0;b<M;b++){
      let v=1,pows=[];for(let i=0;i<L;i++){pows.push(v);v=rem(mul(v,b),f)}
      for(let a=0;a<M;a++){let t=0;for(let i=0;i<L;i++)t|=parity(a&pows[i])<<i;hist[t]++}
    }
    for(let w=1;w<U;w++){
      let sum=0;for(let t=0;t<U;t++)sum+=(parity(w&t)?-1:1)*hist[t];
      if(Math.abs(sum)>(L-1)*M)throw Error("bias");bias++;
    }
    for(let q=1;q<=5;q++)for(let trial=0;trial<100;trial++){
      const masks=Array.from({length:(1<<q)-1},()=>rnd()%U);
      const h=Array(1<<q).fill(0),g=Array(1<<q).fill(0);
      for(let t=0;t<U;t++){
        let node=0;for(let j=0;j<q;j++)node=2*node+1+parity(t&masks[node]);
        const leaf=node-((1<<q)-1);h[leaf]+=hist[t];g[leaf]++;
      }
      let tvnum=0;for(let j=0;j<h.length;j++){const diff=Math.abs(h[j]*U-g[j]*M*M);if(diff>(L-1)*M*U)throw Error("leaf");tvnum+=diff;leaves++}
      if(tvnum>(1<<q)*(L-1)*M*U)throw Error("tv");trees++;
    }
    // Dense multilinear evaluation over GF(2^m), coefficientwise linear.
    for(let trial=0;trial<250;trial++){
      const z=Array.from({length:3},()=>rnd()%M),a=rnd()%U,b=rnd()%U;
      const weights=Array.from({length:L},(_,i)=>{let w=1;for(let j=0;j<3;j++)w=rem(mul(w,((i>>>j)&1)?z[j]:(z[j]^1)),f);return w});
      const evalt=t=>weights.reduce((v,w,i)=>v^(((t>>>i)&1)?w:0),0);
      if(evalt(a^b)!==(evalt(a)^evalt(b)))throw Error("linearity");
      let coords=0;for(let j=0;j<m;j++){let mask=0;for(let i=0;i<L;i++)mask|=((weights[i]>>>j)&1)<<i;coords|=parity(mask&a)<<j}
      if(coords!==evalt(a))throw Error("coordinate decomposition");extension++;
    }
  }
  return {reduction,irreducibility,bias,trees,leaves,extension,discrepancies:0}
}
console.log(main());
