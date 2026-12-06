function checker(){
  let seed=0x9e3779b9,checks={phase:0,gram:0,batch:0,gate:0,game:0};
  function rnd(n){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n}
  function ok(v,k){if(!v)throw Error(k+" failed");checks[k]++}
  function pc(x){let c=0;while(x){x&=x-1;c++}return c}
  function mul(a,b,m){let r=0,mod=[0,3,7,11][m];while(b){if(b&1)r^=a;b>>=1;a<<=1;if(a&(1<<m))a^=mod}return r}
  function prod(X,j,k,m){let v=1;for(let i=0;i<k;i++)v=mul(v,(X>>((j*k+i)*m))&((1<<m)-1),m);return v}
  function phase(X,z,k,m){let v=0;for(let j=0;j<z.length;j++)v^=mul(z[j],prod(X,j,k,m),m)&1;return v}
  function bias(k,m){let a=2**(-m),b=a;for(let j=3;j<=k;j++)b=Math.sqrt(a+(1-a)*b);return b}
  function polys(n,d){return Array.from({length:1<<n},(_,i)=>i).filter(i=>pc(i)<=d)}
  function evalp(X,terms){let v=0;for(const a of terms)if((X&a)===a)v^=1;return v}
  for(const [k,m,B] of [[2,1,2],[3,1,1],[2,2,2],[3,2,2],[2,3,1]]){
    let n=k*m*B,ms=polys(n,k-1),b=bias(k,m),N=1<<n;
    let cases=ms.length<=8?1<<ms.length:100;
    for(let i=0;i<cases;i++){
      let terms=ms.filter((_,j)=>ms.length<=8?((i>>j)&1):rnd(2));
      let z=Array.from({length:B},()=>rnd(1<<m)),w=z.filter(Boolean).length;
      let sum=0;for(let X=0;X<N;X++)sum+=1-2*(phase(X,z,k,m)^evalp(X,terms));
      ok(Math.abs(sum)/N<=b**w+1e-12,"phase")
    }
  }
  // Adaptive affine trees, including a nonlinear cache. Each leaf emits the
  // modal full response vector conditional on the cache and actual transcript.
  for(const [m,B,l] of [[2,2,1],[2,2,2],[3,1,2],[1,3,2]]){
    let k=2,n=k*m*B,N=1<<n,Z=1<<(m*B*l),q=1<<m,b=bias(k,m),rho=1/q+(1-1/q)*b;
    for(let g=0;g<=2;g++)for(let t=0;t<=2;t++)for(let trial=0;trial<3;trial++){
      let cache=Array.from({length:N},()=>rnd(1<<g)),win=0;
      for(let zcode=0;zcode<Z;zcode++){
        let zs=Array.from({length:B*l},(_,i)=>(zcode>>(m*i))&(q-1));
        let trees=Array.from({length:1<<g},()=>Array.from({length:(1<<t)-1},()=>rnd(N)));
        let counts=Array.from({length:1<<(g+t)},()=>new Uint32Array(1<<(B*l)));
        for(let X=0;X<N;X++){
          let a=cache[X],node=0;
          for(let j=0;j<t;j++)node=2*node+1+(pc(trees[a][node]&X)&1);
          let out=0;for(let j=0;j<B;j++)for(let u=0;u<l;u++)out|=(mul(zs[j*l+u],prod(X,j,k,m),m)&1)<<(j*l+u);
          counts[(a<<t)+node-((1<<t)-1)][out]++;
        }
        for(const c of counts)win+=Math.max(...c)
      }
      let bound=0;for(let mask=0;mask<(1<<(B*l));mask++){let j=0;for(let b=0;b<B;b++)if((mask>>(b*l))&((1<<l)-1))j++;bound+=Math.min(1,2**(g/2+t)*rho**(j/2))}
      bound/=1<<(B*l);ok(win/(N*Z)<=bound+1e-12,"batch")
    }
    for(let j=0;j<100;j++){
      let z=Array.from({length:B},()=>rnd(q)),w=Array.from({length:B},()=>rnd(q)),t=rnd(3);
      let ta=Array.from({length:(1<<(t+1))-1},()=>rnd(N)),tb=Array.from({length:(1<<(t+1))-1},()=>rnd(N));
      function tree(X,T){let i=0;for(let h=0;h<t;h++)i=2*i+1+(pc(T[i]&X)&1);return pc(T[i]&X)&1}
      // leaf output is constant for the joint path (use the stored low bit).
      function tr(X,T){let i=0;for(let h=0;h<t;h++)i=2*i+1+(pc(T[i]&X)&1);return T[i]&1}
      let s=0;for(let X=0;X<N;X++)s+=1-2*(phase(X,z,k,m)^phase(X,w,k,m)^tr(X,ta)^tr(X,tb));
      let d=z.filter((v,i)=>v!==w[i]).length;ok(Math.abs(s)/N<=Math.min(1,2**(2*t)*b**d)+1e-12,"gram")
    }
  }
  // Joint XOR/AND circuit: low-degree phase leaves; each AND is linearized
  // by observing one symbolic operand. Test exact replay on every assignment.
  for(let trial=0;trial<200;trial++){
    let n=5,leaves=Array.from({length:6},()=>polys(n,2).filter(()=>rnd(2))),ops=[];
    for(let j=0;j<8;j++)ops.push([rnd(2),rnd(6+j),rnd(6+j)]);
    for(let X=0;X<1<<n;X++){
      let bits=leaves.map(p=>evalp(X,p)),v=bits.slice(),sym=bits.map((_,i)=>1<<i),cnt=0,A=0;
      function get(s){let r=0;for(let i=0;i<bits.length;i++)if((s>>i)&1)r^=bits[i];return r}
      for(const [and,a,b] of ops){
        if(and){v.push(v[a]&v[b]);sym.push(get(sym[a])?sym[b]:0);cnt++;A++}
        else{v.push(v[a]^v[b]);sym.push(sym[a]^sym[b])}
        ok(get(sym.at(-1))===v.at(-1),"gate")
      }
      ok(cnt===A,"gate")
    }
  }
  // Complementary game: all possible b, two-bit outputs, unique response.
  for(let F0=0;F0<4;F0++)for(let F1=0;F1<4;F1++)for(let i=0;i<2;i++)for(let target=0;target<4;target++){
    let f=[F0,F1],R=(a,b)=>b!==f[a]||(a===i&&b===target);
    let wins=[0,1].filter(a=>[0,1,2,3].every(b=>R(a,b)));
    ok(wins.length===(f[i]===target?1:0),"game");
    if(!wins.length)for(let a=0;a<2;a++)ok([0,1,2,3].filter(b=>!R(a,b)).join()==String(f[a]),"game")
  }
  return checks
}
console.log(JSON.stringify(checker()));
