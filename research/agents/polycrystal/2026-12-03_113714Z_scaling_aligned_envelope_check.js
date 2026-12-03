function checker(){
  let seed=20261203, next=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed}, rand=n=>next()%n;
  let systems=0, comparisons=0, cuts=0, maxLines=0, exposed=0, adapter=0;
  const assert=(a,m)=>{if(!a)throw Error(m)};
  for(let rep=0;rep<128;rep++){
    const n=6, a=Array.from({length:n},()=>1+rand(17)), h=Array.from({length:n},()=>rand(81)-40), J=[];
    for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(rand(3))J.push([i,j,1+rand(12)]);
    const lines=[];
    for(let mask=0;mask<1<<n;mask++){
      let x=Array.from({length:n},(_,i)=>mask>>i&1);
      let c=J.reduce((s,[i,j,w])=>s+w*(x[i]^x[j]),0)+h.reduce((s,z,i)=>s+z*x[i],0);
      let m=-a.reduce((s,z,i)=>s+z*x[i],0);
      lines.push({c:BigInt(c),m:BigInt(m),mask});
    }
    const cmp=(p,q)=>p[0]*q[1]<q[0]*p[1]?-1:p[0]*q[1]>q[0]*p[1]?1:0;
    const score=(l,t)=>l.c*t[1]+l.m*t[0];
    let seen=new Map(),queries=[];
    const oracle=t=>{
      cuts++;let best=null,mask=(1<<n)-1;
      for(const l of lines){let s=score(l,t);if(best===null||s<best){best=s;mask=l.mask}else if(s===best)mask&=l.mask}
      let l=lines[mask];assert(score(l,t)===best,"lattice minimum");seen.set(l.c+","+l.m,l);queries.push([t,l]);return l;
    };
    let lo=[-20n,1n],hi=[20n,1n],stack=[[lo,oracle(lo),hi,oracle(hi)]];
    while(stack.length){
      let [l,P,r,Q]=stack.pop();if(P.c===Q.c&&P.m===Q.m)continue;
      assert(P.m>Q.m,"slopes");let t=[Q.c-P.c,P.m-Q.m];
      assert(cmp(l,t)<=0&&cmp(t,r)<=0,"cross inside");
      let V=oracle(t);assert(score(V,t)<=score(P,t),"optimum");
      if(score(V,t)<score(P,t))stack.push([l,P,t,V],[t,V,r,Q]);
    }
    queries.sort((u,v)=>cmp(u[0],v[0]));
    for(let i=1;i<queries.length;i++)assert((queries[i-1][1].mask&queries[i][1].mask)===queries[i-1][1].mask,"nested");
    assert(seen.size<=n+1,"size");
    for(let t=-60;t<=60;t++){
      let z=[BigInt(t),3n];let all=lines.reduce((v,l)=>v===null||score(l,z)<v?score(l,z):v,null);
      let sub=[...seen.values()].reduce((v,l)=>v===null||score(l,z)<v?score(l,z):v,null);
      assert(all===sub,"envelope");comparisons++;
    }
    maxLines=Math.max(maxLines,seen.size);systems++;
  }
  for(let n=2;n<=7;n++)for(let y=0;y<1<<n;y++){
    const energy=x=>{let e=0;for(let i=0;i<n;i++)e+=3*((x>>i&1)^(y>>i&1));for(let i=0;i<n-1;i++)e+=(x>>i&1)^(x>>(i+1)&1);return e};
    for(let x=0;x<1<<n;x++)if(x!==y){assert(energy(x)>energy(y),"essential");exposed++}
  }
  for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let c=0;c<2;c++){
    const E=(a,b,c)=>+(a===b&&b===c);
    assert(Math.min(E(a,b,0)+E(1,c,0),E(a,b,1)+E(0,c,0))===+(a===0&&b===0&&c===0),"adapter");adapter++;
  }
  return {systems,comparisons,cuts,maxLines,exposed,adapter,discrepancies:0};
}
console.log(JSON.stringify(checker()));
