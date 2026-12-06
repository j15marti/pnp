function check(){
  const assert=(b)=>{if(!b)throw Error("assertion failed")};
  const pc=x=>{let c=0;while(x){x&=x-1;c++}return c};
  const counts={circuits:0,positive_correlation:0,exact_minimum:0,game_pairs:0,game_roots:0,slack_counterexample:0,coded_footprints:0,stopping:0,catalytic_moment:0,rank_recovery:0};
  let rng=0x9e3779b9; const rand=n=>{rng^=rng<<13;rng^=rng>>>17;rng^=rng<<5;return (rng>>>0)%n};
  // Exhaust all fan-in <=2 circuits over all binary functions, including constants and dead gates.
  const n=3,N=1<<n,full=(1<<N)-1;
  const truth=Array.from({length:N},(_,a)=>Array.from({length:N},(_,x)=>pc(a&x)%2).reduce((t,v,i)=>t|(v<<i),0));
  const initial=Array.from({length:n},(_,i)=>({v:truth[1<<i],supp:1<<i,cone:0})).concat([{v:0,supp:0,cone:0},{v:full,supp:0,cone:0}]);
  const evalGate=(op,u,v)=>{let out=0;for(let a=0;a<N;a++)out|=((op>>((((u>>a)&1)<<1)|((v>>a)&1)))&1)<<a;return out};
  function visit(nodes,refs,g){
    for(let o=0;o<nodes.length;o++){
      const O=nodes[o],all=refs.slice();if(o<n)all[o]++;
      counts.circuits++;
      for(let x=1;x<N;x++){
        const w=pc(x),agr=N-pc(O.v^truth[x]);
        if(agr<=N/2)continue;
        const delta=g-w+1, gc=pc(O.cone);
        assert(delta>=0&&gc>=w-1&&((O.supp&x)===x));
        assert(pc(O.supp)-w<=delta);
        assert(all.every((v,i)=>!(x>>i&1)||v>=1));
        assert(all.reduce((a,b)=>a+b,0)-w<=2*delta);
        counts.positive_correlation++;
        if(delta===0){assert(O.supp===x&&all.every((v,i)=>v===(x>>i&1)));counts.exact_minimum++;}
      }
    }
    if(g===2)return;
    for(let i=0;i<nodes.length;i++)for(let j=i;j<nodes.length;j++)for(let op=0;op<16;op++){
      const u=nodes[i],v=nodes[j],r=refs.slice();if(i<n)r[i]++;if(j<n)r[j]++;
      visit(nodes.concat([{v:evalGate(op,u.v,v.v),supp:u.supp|v.supp,cone:u.cone|v.cone|(1<<g)}]),r,g+1);
    }
  }
  visit(initial,[0,0,0],0);
  // General bilateral game: T(a) excludes all masks of weight <2.
  for(let n=4;n<=5;n++)for(let x=1;x<1<<n;x++)for(let j=0;j<1<<n;j++){
    const par=(a,b)=>pc(a&b)%2;
    let winners=0;
    for(let a=0;a<1<<n;a++){
      const R=b=>(par(j,x)===1&&a===x)||(pc(a)>=2&&b!==par(a,x));
      let r0=R(0),r1=R(1);
      counts.game_pairs+=2;
      if(r0&&r1){winners++;assert(a===x&&par(j,x)===1)}
      if(!par(j,x)){assert(!(r0&&r1));assert(!R(par(a,x)));if(pc(a)>=2)assert(R(1-par(a,x)));}
    }
    assert(winners===par(j,x));counts.game_roots++;
  }
  // One extra gate can make the very same nonunique valid policy fit two sources.
  for(let x of [3,5]){
    let agree=0;for(let a=0;a<8;a++){const common=(a&1)^(((a>>1)&1)&((a>>2)&1));const p=pc(a&x)%2;const T=common===p;agree+=T;assert(!(T&&common!==p));counts.slack_counterexample++;}
    assert(agree===6);
  }
  // Repeated complementary blocks withstand <=2 Delta total extra input occurrences.
  for(let delta=0;delta<=4;delta++)for(let D=1;D<=8;D++)for(let trial=0;trial<100;trial++){
    const r=2*delta+1, len=2*r*D, v=rand(1<<D), countsInput=Array(len).fill(0);
    for(let i=0;i<D;i++)for(let j=0;j<r;j++)countsInput[(2*i+((v>>i)&1))*r+j]=1;
    const extras=rand(2*delta+1);for(let j=0;j<extras;j++)countsInput[rand(len)]++;
    let u=0;for(let i=0;i<D;i++){let c0=0,c1=0;for(let j=0;j<r;j++){c0+=countsInput[2*i*r+j];c1+=countsInput[(2*i+1)*r+j];}assert(c0!==c1);if(c1>c0)u|=1<<i;}
    assert(u===v);counts.coded_footprints++;
  }
  // Zero clean state: earliest stop for exact support is when all ones or all zeros are read.
  for(let n=2;n<=12;n++)for(let w=1;w<n;w++){
    let sum=0,c=0;for(let x=0;x<1<<n;x++)if(pc(x)===w){
      let k=0,z=0,q=0;while(k<w&&z<n-w){if((x>>q)&1)k++;else z++;q++;}
      sum+=q;c++;counts.stopping++;
    }
    // exact rational comparison
    const a=n-w+1,b=w+1;
    assert(sum*a*b===c*(n*a*b-w*b-(n-w)*a));
  }
  // Variable-length prefix-free state map, arbitrary adaptive raw trees, arbitrary restoration,
  // success lists of size <=L. Integer scaled exponential-moment inequality.
  for(let trial=0;trial<3000;trial++){
    const xs=[3,5,6,9,10,12],M=xs.length,C=1,L=1+rand(3),depth=4;
    const lens=[1,2,2], states=6;
    function tree(d){if(d===0||rand(3)===0){let s=new Set();while(s.size<L)s.add(rand(M));return {s};}return {i:rand(4),left:tree(d-1),right:tree(d-1)};}
    const trees=Array.from({length:states},()=>tree(depth));
    const map=xs.map(()=>[rand(states),rand(states)]),restore=xs.map(()=>Array.from({length:states},()=>rand(2)));
    let sum=0;
    for(let xi=0;xi<M;xi++)for(let u=0;u<2;u++){
      const z=map[xi][u];let t=trees[z],q=0;while(!t.s){t=xs[xi]>>t.i&1?t.right:t.left;q++;}
      if(t.s.has(xi)&&restore[xi][z]===u)sum+=2**(depth+2-lens[z>>1]-q);
    }
    assert(sum<=L*2**(C+depth+2));counts.catalytic_moment++;
  }
  // Every >half subset of masks spans: exhaustive at n=3, sampled at n=4,5.
  function rank(xs){let basis=[];for(let x of xs){for(let b of basis)x=Math.min(x,x^b);if(x)basis.push(x),basis.sort((a,b)=>b-a);}return basis.length;}
  for(let n=1;n<=5;n++){let N=1<<n;for(let trial=0;trial<(n<=3?1<<N:1000);trial++){
    let F=[];for(let a=0;a<N;a++)if(n<=3?(trial>>a)&1:rand(4)!==0)F.push(a);
    if(F.length>N/2){assert(rank(F)===n);counts.rank_recovery++;}
  }}
  return counts;
}
const result=check();
console.log(JSON.stringify(result,null,2));
