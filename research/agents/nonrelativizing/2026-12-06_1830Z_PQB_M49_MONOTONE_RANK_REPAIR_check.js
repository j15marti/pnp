function checker(){
  const stats={instances:0,roundtrip:0,decoder:0,repair:0,minimum:0,rotations:0,orderBits:0,sentinels:0,tagCounterexample:0};
  const assert=(v,msg)=>{if(!v)throw Error(msg)};
  const range=n=>Array.from({length:n},(_,i)=>i);
  function selectComplement(j,k,holes){
    let lo=0,hi=k-1;
    while(lo<hi){const mid=Math.floor((lo+hi)/2);const count=mid+1-holes.filter(h=>h<=mid).length;if(count>j)hi=mid;else lo=mid+1;}
    return lo;
  }
  function check(A,k,F,G){
    const N=A.length, xs=range(N).filter(x=>A[x]), ys=range(k);
    const ra=xs.filter(x=>!(F[x]<k&&G[F[x]]===x));
    const rb=ys.filter(y=>!(A[G[y]]&&F[G[y]]===y));
    const ma=xs.filter(x=>xs.some(z=>x<z&&F[x]>=F[z]));
    const ea=[...new Set([...ra,...ma])].sort((a,b)=>a-b);
    const eb=[...new Set([...rb,...ea.filter(x=>F[x]<k&&G[F[x]]===x).map(x=>F[x])])].sort((a,b)=>a-b);
    assert(xs.length-k===ra.length-rb.length,"roundtrip difference");stats.roundtrip++;
    const predicted=range(N).map(x=>F[x]<k&&G[F[x]]===x);
    const dist=range(N).filter(x=>Boolean(A[x])!==predicted[x]).length;
    assert(dist<=ra.length+rb.length,"decoder bound");stats.decoder++;
    const H=k-eb.length;
    const clean=range(H).map(j=>G[selectComplement(j,k,eb)]);
    assert(clean.every((x,j)=>A[x]&&!ea.includes(x)&&(j===0||clean[j-1]<x)),"good order");
    assert(clean.length+ea.length===xs.length,"partition");
    for(let x=0;x<=N;x++){
      let lo=0,hi=H;
      while(lo<hi){const mid=Math.floor((lo+hi)/2);if(G[selectComplement(mid,k,eb)]<x)lo=mid+1;else hi=mid;}
      const prefix=lo+ea.filter(a=>a<x).length;
      assert(prefix===xs.filter(a=>a<x).length,"prefix repair");stats.repair++;
    }
    stats.instances++;return {ra,rb,ma,ea,eb};
  }
  for(let N=1;N<=3;N++){
    const maps=range(N**N).map(code=>range(N).map(()=>{const a=code%N;code=Math.floor(code/N);return a;}));
    for(let mask=0;mask<2**N;mask++){
      const A=range(N).map(x=>Boolean(mask>>x&1));
      for(let k=0;k<=N;k++){
        let min=Infinity;
        for(const F of maps)for(const G of maps){
          const z=check(A,k,F,G);
          min=Math.min(min,z.ea.length+z.rb.length);
        }
        assert(min===Math.abs(A.filter(Boolean).length-k),"minimum");
        stats.minimum++;
      }
    }
  }
  let seed=92831;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
  for(let it=0;it<1500;it++){
    const N=4+rand(61),k=rand(N+1),A=range(N).map(()=>Boolean(rand(17)%2)),F=range(N).map(()=>rand(N)),G=range(N).map(()=>rand(N));
    check(A,k,F,G);
    const xs=range(N).filter(x=>A[x]),rank=range(N).map(x=>Math.max(0,xs.indexOf(x))),inv=range(N).map(y=>xs[y]??0);
    const z=check(A,k,rank,inv);
    assert(z.ea.length+z.rb.length===Math.abs(xs.length-k),"sorted min");stats.minimum++;
  }
  for(let N=2;N<=64;N++){
    const A=range(N).map(()=>true),F=range(N).map(x=>(x+N-1)%N),G=range(N).map(y=>(y+1)%N);
    const z=check(A,N,F,G);
    assert(z.ra.length===0&&z.rb.length===0&&z.ma.length===1&&F.every((y,x)=>y!==x),"rotation");stats.rotations++;
  }
  for(let mask=0;mask<256;mask++){
    const set=range(8).filter(x=>mask>>x&1);
    for(let j=1;j<=9;j++)for(let b=0;b<3;b++){
      const admissible=range(8).filter(x=>set.includes(x)&&set.filter(y=>y<x).length>=j-1&&set.filter(y=>y<x).length<j);
      assert(admissible.length===(j<=set.length?1:0),"order existence");
      assert(admissible.some(x=>x>>b&1)===Boolean(j<=set.length&&(set[j-1]>>b&1)),"order bit");
      stats.orderBits++;
    }
  }
  for(let it=0;it<512;it++){
    const labels=4,witnesses=8, counts=range(labels).map(()=>rand(witnesses+1)),table=[];
    for(let z=0;z<labels;z++){table.push(2*witnesses*z);for(let x=0;x<counts[z];x++)table.push(2*witnesses*z+witnesses+x);}
    for(let z=0;z<labels;z++){
      const r=table.indexOf(2*witnesses*z),s=z+1<labels?table.indexOf(2*witnesses*(z+1)):table.length;
      assert(s-r-1===counts[z],"sentinel");stats.sentinels++;
    }
  }
  // A={0,1}, B={0}, two tags; global pairs match A tag 0 with both B tags.
  const F=[[0,0],[0,1]],G=[[0,0],[1,0]]; // F[x] is (y,tag), G[tag] is (x,tag)
  assert(F.every(([y,t],x)=>y===0&&G[t][0]===x&&G[t][1]===0),"mixed source slice");
  assert(F[G[0][0]][1]===0,"mixed target slice");
  assert(2!==1,"unequal base counts");stats.tagCounterexample++;
  return stats;
}
console.log(JSON.stringify(checker(),null,2));
