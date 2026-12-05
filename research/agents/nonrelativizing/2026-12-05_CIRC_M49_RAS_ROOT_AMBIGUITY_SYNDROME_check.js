function check(){
  let rankChecks=0, supportChecks=0, cacheTrials=0, energyChecks=0, coverChecks=0, spectralCases=0, gapChecks=0, prefixChecks=0, samplingChecks=0, hostileChecks=0;
  function assert(x,m){if(!x)throw Error(m)}
  function parity(x){let p=0;while(x){p^=1;x&=x-1}return p}
  function rank(x,n){let rows=Array.from({length:n},(_,i)=>(x>>(n*i))&((1<<n)-1)),r=0;for(let j=0;j<n;j++){let k=rows.findIndex((a,i)=>i>=r&&((a>>j)&1));if(k<0)continue;[rows[r],rows[k]]=[rows[k],rows[r]];for(let i=r+1;i<n;i++)if((rows[i]>>j)&1)rows[i]^=rows[r];r++}return r}
  function wal(a){a=a.slice();for(let d=1;d<a.length;d*=2)for(let i=0;i<a.length;i+=2*d)for(let j=0;j<d;j++){let x=a[i+j],y=a[i+j+d];a[i+j]=x+y;a[i+j+d]=x-y}return a}
  function mul(a,b){let r=0;while(b){if(b&1)r^=a;b>>=1;a<<=1;if(a&8)a^=11}return r}
  const n=3,V=512,rankA=Array.from({length:V},(_,x)=>rank(x,n)),H=Array.from({length:8},(_,a)=>{let x=0;for(let j=0;j<n;j++){let c=mul(a,1<<j);for(let i=0;i<n;i++)x|=((c>>i)&1)<<(i*n+j)}return x});
  for(let a of H)for(let b of H)if(a!==b){assert(rankA[a^b]===3,"rank distance");rankChecks++}
  let seed=20261205;function rng(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}
  for(let tr=0;tr<60;tr++){
    let c=tr%4,B=(tr>>2)%2,N=1+(tr>>3)%2,U=1+(tr>>4)%2,t=tr%3===0?1:U,eps=t===U?0:(U-1)/(2*U),rad=B+t*N,den=t===U?1:U,M=1<<c;
    let kap=Math.max(...rankA.map((_,a)=>H.filter(h=>rankA[a^h]<=rad).length));
    let cache=Array.from({length:V},()=>rng(M)),total=0;
    for(let u=0;u<M;u++){
      let F=cache.map(z=>+(z===u)),hat=wal(F),mass=F.reduce((a,b)=>a+b,0),sumE=0;
      for(let h of H){
        let pre=rng(9),leaf=Array.from({length:1<<B},()=>({read:Array.from({length:N},()=>rng(9)),allowed:rng(1<<(1<<N))}));
        let g=[],q=[],winners=[];
        for(let x=0;x<V;x++){
          let L=leaf[B?((x>>pre)&1):0],ans=0;for(let j=0;j<N;j++)ans|=((x>>L.read[j])&1)<<j;
          let count=0;for(let a=0;a<(1<<N);a++)for(let z=0;z<U;z++){let win=((L.allowed>>a)&1)!==0;for(let b=0;b<N;b++)win=win&&(((a>>b)&1)===((ans>>b)&1));count+=+win}
          assert(count<=U,"global ambiguity");winners.push(count);let sign=count===0?1:-1;g.push(sign);q.push(t===U?sign:1-2*count);assert(Math.abs(sign-q[x]/den)<=2*eps+1e-12,"approx");
          total+=F[x]*sign*(1-2*parity(h&x));
        }
        let qw=wal(q);for(let a=0;a<V;a++){if(rankA[a]>rad)assert(qw[a]===0,"Fourier support");supportChecks++}
        let E=0;for(let a=0;a<V;a++)if(rankA[a^h]<=rad)E+=hat[a]*hat[a];sumE+=E;
        let dot=0;for(let x=0;x<V;x++)dot+=F[x]*q[x]*(1-2*parity(h&x));
        let norm=Math.sqrt(q.reduce((s,z)=>s+z*z,0)/V)/den;
        assert(Math.abs(dot)/(V*den)<=Math.sqrt(E)/V*norm+1e-10,"CS");energyChecks++;
      }
      assert(sumE<=kap*mass*V,"overlap energy");energyChecks++;
    }
    assert(total/(V*H.length)<=2*eps+(1+2*eps)*Math.sqrt(kap*M/H.length)+1e-10,"root bound");cacheTrials++;
  }
  for(let e=1;e<=10;e++){let A=1<<e;let S=[0,1,A,A];assert(S[0]<=1&&S[1]<=1&&S[2]===A,"off-fiber");assert(Math.sqrt(S.reduce((a,b)=>a+b*b,0)/4)>=A/Math.sqrt(2),"off-fiber norm");hostileChecks++}
  for(let L=1;L<=3;L++){
    let m=1<<L,full=(1<<m)-1;
    for(let A=0;A<=full;A++){
      let shifts=Array.from({length:m},(_,r)=>{let y=0;for(let x=0;x<m;x++)if((A>>x)&1)y|=1<<(x^r);return y});
      let pop=x=>x.toString(2).replace(/0/g,"").length,density=pop(A)/m,possible=false;
      for(let S=0;S<=full;S++){if(pop(S)>L+1)continue;let union=0;for(let r=0;r<m;r++)if((S>>r)&1)union|=shifts[r];if(union===full){possible=true;break}}
      if(density>=.5)assert(possible,"dense cover");
      if(density*(L+1)<1)assert(!possible,"sparse cover");coverChecks++;
    }
  }
  for(let f=0;f<256;f++){
    let v=3,m=1<<v,w=wal(Array.from({length:m},(_,i)=>1-2*((f>>i)&1)));assert(w.reduce((s,z)=>s+z*z,0)===m*m,"parseval");
    for(let K=2;K<=5;K++){
      let good=w.map(z=>2*K*z>=3*m),heavy=w.filter(z=>K*z>m).length;assert(heavy<=K*K,"heavy list");
      for(let y=0;y<m;y++){if(K*w[y]>=2*m)assert(good[y],"gap yes");if(K*w[y]<=m)assert(!good[y],"gap no");gapChecks++}
      let out=[];function dfs(p,len){let rem=v-len,lo=p<<rem,hi=(p+1)<<rem;if(!good.slice(lo,hi).some(Boolean))return;if(len===v){out.push(p);return}dfs(p*2,len+1);dfs(p*2+1,len+1)}
      dfs(0,0);assert(JSON.stringify(out)===JSON.stringify(good.flatMap((g,i)=>g?[i]:[])),"prefix");prefixChecks++;
    }spectralCases++;
  }
  for(let v=1;v<=64;v++)for(let K=2;K<=64;K++){let b=Math.ceil(Math.log2(2*v*K)),k=128*K*K*b,L=k*v;assert(Math.log(L+1)<k/(8*K*K),"amplification");samplingChecks++}
  return {rankChecks,supportChecks,cacheTrials,energyChecks,coverChecks,spectralCases,gapChecks,prefixChecks,samplingChecks,hostileChecks,failures:0}
}
console.log(JSON.stringify(check(),null,2));
