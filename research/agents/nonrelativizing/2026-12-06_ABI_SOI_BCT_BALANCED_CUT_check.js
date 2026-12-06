// ABI-SOI-BCT finite checks; Node.js, no dependencies.
function matchings(n) {
  return Array.from({length:n-1},(_,j)=>[[n-1,j],...Array.from({length:(n-2)/2},(_,i)=>[(j+i+1)%(n-1),(j-i-1+n-1)%(n-1)])]);
}
function rank(rows) {
  const basis=new Map();
  for(let r of rows) while(r){const k=r.toString(2).length-1;if(basis.has(k))r^=basis.get(k);else{basis.set(k,r);break;}}
  return basis.size;
}
function scatter(x,ids){let y=0;ids.forEach((i,k)=>{if((x>>k)&1)y|=1<<i});return y;}
function flatRank(n,mask,f){
  const A=[],B=[];for(let i=0;i<n;i++)((mask>>i)&1?A:B).push(i);
  const rows=Array.from({length:1<<A.length},(_,a)=>{let row=0n;for(let b=0;b<(1<<B.length);b++)if(f(scatter(a,A)|scatter(b,B)))row|=1n<<BigInt(b);return row;});
  return rank(rows);
}
function sat(M,x){return M.every(([a,b])=>((x>>a)&1)===((x>>b)&1));}
function assert(x,msg){if(!x)throw Error(msg);}
function check(){
  let edges=0,matchingCuts=0,globalCuts=0,complementCuts=0,liftChecks=0;
  for(const n of [2,4,6,8]){
    const M=matchings(n),l=Math.ceil(Math.log2(M.length)),N=n+l;
    const seen=new Set();
    for(const m of M){assert(new Set(m.flat()).size===n,"not matching");for(let [a,b] of m){const e=[a,b].sort((x,y)=>x-y).join(",");assert(!seen.has(e),"duplicate");seen.add(e);edges++;}}
    assert(seen.size===n*(n-1)/2,"edge coverage");
    for(let mask=0;mask<(1<<n);mask++){
      for(const m of M){const k=m.filter(([a,b])=>((mask>>a)&1)!==((mask>>b)&1)).length;
        assert(flatRank(n,mask,x=>sat(m,x))===2**k,"exact matching rank");matchingCuts++;}
    }
    const f=x=>{let j=x>>n;return j<M.length&&sat(M[j],x);};
    for(let mask=0;mask<(1<<N);mask++){
      const s=Array.from({length:n},(_,i)=>(mask>>i)&1).reduce((a,b)=>a+b,0);
      if(s===0||s===n)continue;
      const r=flatRank(N,mask,f),rc=flatRank(N,mask,x=>!f(x));
      const k=Math.max(...M.map(m=>m.filter(([a,b])=>((mask>>a)&1)!==((mask>>b)&1)).length));
      assert(r>=2**k&&k>=Math.ceil(s*(n-s)/(n-1)),"global rank");
      assert(Math.abs(r-rc)<=1,"polarity rank difference");globalCuts++;complementCuts++;
    }
    // Exact lift evaluation via matching product versus enumeration, all masks for n<=4.
    if(n<=4)for(let z=0;z<(1<<(2*N));z++){
      const w=(i,b)=>(z>>(2*i+b))&1;let truth=0,formula=0;
      for(let x=0;x<(1<<N);x++)if(f(x)){let p=1;for(let i=0;i<N;i++)p&=w(i,(x>>i)&1);truth^=p;}
      M.forEach((m,j)=>{let p=1;for(let i=0;i<l;i++)p&=w(n+i,(j>>i)&1);for(const [a,b] of m)p&=(w(a,0)&w(b,0))^(w(a,1)&w(b,1));formula^=p;});
      assert(truth===formula,"lift formula");liftChecks++;
    }
  }
  return {edges,matchingCuts,globalCuts,complementCuts,liftChecks,failures:0};
}
console.log(JSON.stringify(check()));
