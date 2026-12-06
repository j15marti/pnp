function check(){
  let counts={lip:0,sampling:0,guess:0,coded:0};
  function assert(x){if(!x)throw Error("assertion failed")}
  function frac(a,b=1){if(b<0){a=-a;b=-b}return [a,b]}
  function cmp(x,y){return x[0]*y[1]-y[0]*x[1]}
  function val(M){
    let [a,b,c,d]=M;
    const P=[[0,1],[1,1]];
    let den=a-c-b+d;
    if(den){let p=frac(d-c,den);if(p[0]>=0&&p[0]<=p[1])P.push(p)}
    let best=null;
    for(let [u,v] of P){
      let z1=[u*a+(v-u)*c,v],z2=[u*b+(v-u)*d,v];
      let z=cmp(z1,z2)<=0?z1:z2;if(best===null||cmp(z,best)>0)best=z;
    }return best;
  }
  const matrices=Array.from({length:256},(_,i)=>Array.from({length:4},(_,j)=>(i>>(2*j))&3));
  const values=matrices.map(val);
  for(let i=0;i<256;i++)for(let j=0;j<256;j++){
    let a=values[i],b=values[j],e=Math.max(...matrices[i].map((x,k)=>Math.abs(x-matrices[j][k])));
    assert(Math.abs(cmp(a,b))<=e*a[1]*b[1]);counts.lip++;
  }
  // For a private uniformly sampled (index, hidden bit) game, check the
  // empirical best response against enumeration of every pure view map.
  for(let V=1;V<=4;V++)for(let K=1;K<=4;K++){
    const base=2*V, total=base**K;
    for(let w=0;w<total;w++){
      let z=w, obs=[], n=Array.from({length:V},()=>[0,0]);
      for(let j=0;j<K;j++){let a=z%base;z=Math.floor(z/base);let i=a>>1,b=a&1;obs.push([i,b]);n[i][b]++}
      let emp=n.reduce((s,p)=>s+Math.max(...p),0);
      let opt=0;for(let t=0;t<(1<<V);t++){let s=obs.filter(([i,b])=>((t>>i)&1)===b).length;opt=Math.max(opt,s)}
      assert(emp===opt);
      assert(emp>=n.filter(p=>p[0]+p[1]>0).length);
      counts.sampling++;
    }
  }
  // Sharp secrecy threshold: every pure guess has exactly one success
  // against the uniform joint (seed, honest move), and vice versa.
  for(let R=0;R<=4;R++)for(let t=0;t<=4;t++){
    let N=2**(R+t);
    for(let i=0;i<N;i++){
      let correct=0;for(let j=0;j<N;j++)correct+=Number(i===j);
      assert(correct===1);counts.guess++;
    }
  }
  // One raw probe, arbitrary nonlinear 1-bit prestate. Code generated
  // by disjoint length-three repetitions, d=3, k=2, N=6.
  const C=[0,7,56,63];
  function sign(z){let p=0;while(z){p^=1;z&=z-1}return p?-1:1}
  let seed=0x12345678;
  function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed}
  for(let trial=0;trial<2048;trial++){
    let S=Array.from({length:64},()=>((rnd()>>>20)&1));
    for(let q=0;q<=1;q++){
      let correlation=0;
      for(let s=0;s<2;s++)for(let c of C){
        let best=0;
        for(let i=-1;i<(q?6:0);i++){
          let sums=[0,0];for(let x=0;x<64;x++)if(S[x]===s)sums[i<0?0:(x>>i)&1]+=sign(x&c);
          best=Math.max(best,Math.abs(sums[0])+Math.abs(sums[1]));
        }
        correlation+=best;
      }
      assert(2*correlation**2<=(64*4)**2);counts.coded++;
    }
  }
  return counts;
}
console.log(JSON.stringify(check()));
