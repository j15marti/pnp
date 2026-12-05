function check() {
  let dpCases=0, dualCases=0, locatorCases=0, safetyCases=0;
  function brute(w,B) {
    let T=w.length+1,best=Infinity;
    for(let m=0;m<2**w.length;m++){
      let prev=0,c=0,ok=true;
      for(let i=1;i<T;i++) if((m>>(i-1))&1){if(i-prev>B)ok=false;prev=i;c+=w[i-1];}
      if(T-prev>B)ok=false;
      if(ok)best=Math.min(best,c);
    }return best;
  }
  function dual(w,B) {
    let T=w.length+1,L=Math.max(0,T-B), H=[0];
    for(let j=1;j<=L;j++){
      let best=Infinity;
      for(let t=j;t<=j+B-1;t++)best=Math.min(best,w[t-1]+H[Math.max(0,t-B)]);
      H[j]=best;
    }
    const y=H.slice(1).map((x,i)=>x-H[i]);
    const load=w.map((_,i)=>y.reduce((s,v,j)=>s+(j<=i&&i<j+B?v:0),0));
    return {cost:H[L],y,load};
  }
  function assert(x,msg){if(!x)throw Error(msg)}
  for(let T=1;T<=8;T++) for(let code=0;code<3**(T-1);code++){
    let v=code,w=Array.from({length:T-1},()=>{let x=v%3+1;v=Math.floor(v/3);return x});
    for(let B=1;B<=T;B++){
      const d=dual(w,B), opt=brute(w,B);
      assert(d.cost===opt,"opt");dpCases++;
      assert(d.y.every(x=>x>=0)&&d.load.every((x,i)=>x<=w[i])&&d.y.reduce((a,b)=>a+b,0)===opt&&d.load.reduce((a,b)=>a+b,0)===B*opt,"dual");dualCases++;
    }
  }
  let seed=173;
  function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
  for(let trial=0;trial<1000;trial++){
    let T=2+rnd(6), B=1+rnd(T-1), F=Array.from({length:4},()=>rnd(4)), cost=Array.from({length:4},()=>1+rnd(5)), init=rnd(4), trace=[init];
    for(let i=1;i<=T;i++)trace.push(F[trace[i-1]]);
    let w=trace.slice(1,T).map(s=>cost[s]), d=dual(w,B), W=d.cost-1;
    if(W<0)continue;
    // Invariant P(t,s): s equals the unique reachable state at t.
    for(let t=0;t<T;t++)assert(F[trace[t]]===trace[t+1],"induction");
    for(let mask=0;mask<2**(T-1);mask++){
      let grid=[0];
      for(let t=1;t<T;t++)if(mask>>(t-1)&1)grid.push(t);
      grid.push(T);
      if(grid.some((t,i)=>i>0&&t-grid[i-1]>B))continue;
      // Enumerate a few adversarial state lists per grid.
      for(let q=0;q<10;q++){
        let states=[init,...grid.slice(1,-1).map(()=>rnd(4)),trace[T]];
        let wt=states.slice(1,-1).reduce((a,b)=>a+cost[b],0);
        if(wt>W)continue;
        let bad=grid.findIndex((t,i)=>i>0&&states[i]!==trace[t]);
        assert(bad>0&&bad<grid.length-1,"missing violating checkpoint");
        let s=states[bad-1];for(let i=grid[bad-1];i<grid[bad];i++)s=F[s];
        assert(s!==states[bad],"wrong segment");locatorCases++;
      }
    }
    // Single window safety equivalence, weights 1 or 2.
    let w2=trace.slice(1,T).map(s=>s===0?1:2);
    assert((dual(w2,T-1).cost>1)===w2.every(x=>x===2),"single-window safety");safetyCases++;
  }
  const a=dual([1,3,1,3],2),b=dual([1,1,3,3],2);
  assert(a.cost===2&&b.cost===4,"profile counterexample");
  return {dpCases,dualCases,locatorCases,safetyCases,profile:[a.cost,b.cost]};
}
console.log(JSON.stringify(check(),null,2));
