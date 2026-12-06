function check(){
  const assert=b=>{if(!b)throw Error("assertion failed")};
  const pc=x=>{let c=0;while(x){x&=x-1;c++}return c};
  const dot=(a,b)=>pc(a&b)%2;
  const cnt={systems:0,support_factorizations:0,minimum_footprints:0,game_instances:0,game_pairs:0,row_parity_moment:0};
  let rng=0xf00d1234;const rand=n=>{rng^=rng<<13;rng^=rng>>>17;rng^=rng<<5;return (rng>>>0)%n};
  function mat(rows,x){return rows.reduce((s,r,i)=>s|(dot(r,x)<<i),0)}
  function span(rows){return Array.from({length:1<<rows.length},(_,v)=>rows.reduce((s,r,i)=>s^((v>>i&1)?r:0),0))}
  for(let n=1;n<=4;n++)for(let m=1;m<=Math.min(3,n);m++){
    let rowSets=[];
    function rec(r){if(r.length===m){const U=span(r);if(new Set(U).size===U.length)rowSets.push(r);return;}for(let a=r.length?r[r.length-1]+1:1;a<1<<n;a++)rec(r.concat(a));}
    rec([]);
    for(let H of rowSets){
      const U=span(H),index=new Map(U.map((a,i)=>[a,i]));
      for(let t=1;t<1<<m;t++){
        cnt.systems++;
        const sols=Array.from({length:1<<n},(_,x)=>x).filter(x=>mat(H,x)===t);
        const d=Math.min(...sols.map(pc));
        assert(d>=1&&d<=m);
        for(let S=0;S<1<<n;S++){
          let labels=new Map(),consistent=true;
          for(let v=0;v<U.length;v++){
            const k=U[v]&S,b=dot(v,t);
            if(labels.has(k)&&labels.get(k)!==b){consistent=false;break;}
            labels.set(k,b);
          }
          const completions=sols.filter(x=>(x&S)===x);
          assert(consistent===(completions.length>0));cnt.support_factorizations++;
          if(consistent){assert(pc(S)>=d);if(pc(S)===d){assert(completions.length===1&&completions[0]===S);cnt.minimum_footprints++;}}
        }
        for(let q=0;q<=n;q++){
          let any=false;
          for(let a=0;a<1<<n;a++){
            let R=b=>(mat(H,a)===t&&pc(a)<=q)||(index.has(a)&&b!==dot(index.get(a),t));
            any=any||(R(0)&&R(1));cnt.game_pairs+=2;
            if(q<d){assert(!(R(0)&&R(1)));const b=dot(sols.find(x=>pc(x)===d),a);assert(!R(b));}
          }
          assert(any===(d<=q));cnt.game_instances++;
        }
      }
    }
  }
  // Each ambient leaf constrains every completed row parity, but no incomplete row parity.
  // Random maps, adaptive probe trees, nonuniform NO promises, restoration at termination.
  const m=3,L=2,N=m*L,C=1,s=2;
  const syndrome=x=>Array.from({length:m},(_,i)=>pc((x>>(i*L))&((1<<L)-1))%2).reduce((a,b,i)=>a|(b<<i),0);
  for(let trial=0;trial<5000;trial++){
    const promise=1+rand((1<<(1<<m))-1);
    const xs=Array.from({length:1<<N},(_,x)=>x).filter(x=>promise>>syndrome(x)&1);
    const stateCount=1<<(C+s), maps=xs.map(()=>[rand(stateCount),rand(stateCount)]);
    function tree(d){if(!d||rand(4)===0)return {t:rand(1<<m)};return {i:rand(N),l:tree(d-1),r:tree(d-1)};}
    const trees=Array.from({length:stateCount},()=>tree(N)),restore=xs.map(()=>Array.from({length:stateCount},()=>rand(2)));
    let scaled=0;
    for(let j=0;j<xs.length;j++)for(let u=0;u<2;u++){
      const x=xs[j],z=maps[j][u];let p=trees[z],mask=0;
      while(p.t===undefined){mask|=1<<p.i;p=x>>p.i&1?p.r:p.l;}
      let r=0;for(let i=0;i<m;i++)if(((mask>>(i*L))&((1<<L)-1))===((1<<L)-1))r++;
      if(p.t===syndrome(x)&&restore[j][z]===u)scaled+=2**(m-r);
    }
    // E[1_E 2^(m-r-s)] <= 1/pi, pi = |xs|/2^N
    assert(scaled<=2**(N+C+s));cnt.row_parity_moment++;
  }
  return cnt;
}
console.log(JSON.stringify(check(),null,2));
