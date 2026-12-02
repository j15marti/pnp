function checkCMC(){
  let cuts=0, orders=0, pairs=0;
  function span(c){let s=[0];for(const v of c){s=[...new Set([...s,...s.map(w=>w^v)])]}return s}
  function synd(c,a){let s=0;for(let i=0;i<c.length;i++)if((a>>i)&1)s^=c[i];return s}
  function perm(a){return a.length===0?[[]]:a.flatMap((x,i)=>perm(a.filter((_,j)=>j!==i)).map(p=>[x,...p]))}
  function test(c,pi){orders++;c=pi.map(i=>c[i]);const n=c.length,rank=Math.log2(span(c).length);
    for(let i=0;i<=n;i++){
      const l=c.slice(0,i),r=c.slice(i),rl=span(l),rr=span(r);
      const d=Math.log2(rl.length)+Math.log2(rr.length)-rank;
      const classes=new Map(),counts=new Map();
      for(let a=0;a<2**i;a++){
        const s=synd(l,a);let mask=0;
        for(let b=0;b<2**(n-i);b++)if(s===synd(r,b)){mask+=2**b;counts.set(s,(counts.get(s)||0)+1);pairs++}
        if(mask){if(classes.has(s)&&classes.get(s)!==mask)throw Error("same syndrome different residual");classes.set(s,mask)}
      }
      if(classes.size!==2**d||new Set(classes.values()).size!==classes.size||new Set(counts.values()).size!==1||classes.size!==rl.filter(x=>rr.includes(x)).length)throw Error("rank, distinctness, or balance");
      let cost=0;for(let j=1;j<=2**d;j++)cost+=Math.floor(Math.log2(j));
      if(cost!==(d-2)*2**d+d+2)throw Error("encoding cost");
      cuts++;
    }
  }
  for(const [n,h,allOrders] of [[4,2,true],[5,3,false]]){
    const base=2**h, ps=allOrders?perm(Array.from({length:n},(_,i)=>i)):[Array.from({length:n},(_,i)=>i)];
    for(let code=0;code<base**n;code++){let z=code,c=[];for(let i=0;i<n;i++){c.push(z%base);z=Math.floor(z/base)}for(const p of ps)test(c,p)}
  }
  return {orders,cuts,acceptingPairsAcrossCuts:pairs,discrepancies:0};
}
console.log(JSON.stringify(checkCMC()));
