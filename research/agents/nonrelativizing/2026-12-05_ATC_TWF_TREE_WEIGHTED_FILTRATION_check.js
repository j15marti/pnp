"use strict";
console.log((function(){
  let seed=20261205;
  const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
  const assert=(x,m)=>{if(!x)throw Error(m)};
  const bit=(v,i)=>Number((v>>BigInt(i))&1n);
  function basis(c,desc){
    const piv=new Map(),out=[];
    c.sort((a,b)=>desc?b[1]-a[1]:a[1]-b[1]);
    for(const [u,k] of c){
      let v=u;
      while(v){
        const p=v.toString(2).length-1;
        if(piv.has(p))v^=piv.get(p);else{piv.set(p,v);out.push([u,k]);break}
      }
    }
    return out;
  }
  function solve(ids,M,v,beta,a,guard,cost,tree,desc){
    const R=ids.length;
    const boundary=S=>Array.from({length:R-1},(_,e)=>e).filter(e=>S.has(ids[e])!==S.has(ids[e+1]));
    function leaf(j,x,B){
      let ans=0n;
      // Deliberately exhaustive finite leaf reference; production uses run products.
      for(let q=0;q<1<<(R-1);q++){
        let z=1;
        for(let i=0;i<R;i++)if(ids[i]===j){
          let l=i?[(q>>(i-1))&1]:[0,1],r=i<R-1?[(q>>i)&1]:[0,1];
          let t=0;for(let s of l)for(let t0 of r)t^=M[i][x][t0][s]*(i?1:v[s])*(i<R-1?1:beta[t0]);
          z&=t;
        }
        // Sum only internal edges owned by this leaf; fix unrelated edges to zero.
        for(let e=0;e<R-1;e++)if(ids[e]!==j&&ids[e+1]!==j&&((q>>e)&1))z=0;
        if(z){let k=0;B.forEach((e,i)=>k|=((q>>e)&1)<<i);ans^=1n<<BigInt(k)}
      }
      return ans;
    }
    function join(u,A,vv,B,C){
      let out=0n;
      for(let i=0;i<1<<A.length;i++)if(bit(u,i))
      for(let j=0;j<1<<B.length;j++)if(bit(vv,j)){
        if(A.some((e,k)=>B.includes(e)&&((i>>k)&1)!==((j>>B.indexOf(e))&1)))continue;
        let t=0;C.forEach((e,k)=>{let p=A.indexOf(e);t|=(p>=0?((i>>p)&1):((j>>B.indexOf(e))&1))<<k});
        out^=1n<<BigInt(t);
      }
      return out;
    }
    function rec(t){
      if(typeof t==="number"){
        const S=new Set([t]),B=boundary(S),u=leaf(t,a[t],B),v0=leaf(t,1-a[t],B);
        return {S,B,L:basis(guard[t]?[[u,0]]:[[u,0],[u^v0,cost[t]]],desc)};
      }
      const l=rec(t[0]),r=rec(t[1]),S=new Set([...l.S,...r.S]),B=boundary(S),c=[];
      for(const [u,k] of l.L)for(const [v0,h] of r.L)c.push([join(u,l.B,v0,r.B,B),k+h]);
      return {S,B,L:basis(c,desc)};
    }
    const res=rec(tree).L.filter(([x])=>x!==0n);
    return res.length?res[0][1]:null;
  }
  let checks=0;
  for(let rep=0;rep<350;rep++){
    const n=1+rnd(5),R=n+rnd(4),ids=Array.from({length:R},(_,i)=>i<n?i:rnd(n));
    for(let i=R-1;i>0;i--){let j=rnd(i+1);[ids[i],ids[j]]=[ids[j],ids[i]]}
    const M=ids.map(()=>Array.from({length:2},()=>Array.from({length:2},()=>[rnd(2),rnd(2)])));
    const v=[rnd(2),rnd(2)],beta=[rnd(2),rnd(2)],a=Array.from({length:n},()=>rnd(2)),guard=Array.from({length:n},()=>rnd(4)===0),cost=Array.from({length:n},()=>1+rnd(4));
    function evalAt(mask){
      let y=v.slice();for(let i=0;i<R;i++){let j=ids[i],x=a[j]^(guard[j]?0:((mask>>j)&1)),A=M[i][x];y=A.map(row=>(row[0]&y[0])^(row[1]&y[1]))}
      return (y[0]&beta[0])^(y[1]&beta[1]);
    }
    let coeff=Array.from({length:1<<n},(_,s)=>evalAt(s));
    for(let j=0;j<n;j++)for(let s=0;s<1<<n;s++)if(s&(1<<j))coeff[s]^=coeff[s^(1<<j)];
    const weight=s=>cost.reduce((acc,c,j)=>acc+(((s>>j)&1)?c:0),0);
    let nonzero=coeff.map((c,s)=>c?weight(s):null).filter(x=>x!==null);
    let min=nonzero.length?Math.min(...nonzero):null,max=nonzero.length?Math.max(...nonzero):null;
    let tree=Array.from({length:n},(_,i)=>i);
    while(tree.length>1){let l=tree.splice(rnd(tree.length),1)[0],r=tree.splice(rnd(tree.length),1)[0];tree.push([l,r])}
    assert(solve(ids,M,v,beta,a,guard,cost,tree[0],false)===min,"min");checks++;
    assert(solve(ids,M,v,beta,a,guard,cost,tree[0],true)===max,"max");checks++;
    const evals=Array.from({length:1<<n},(_,s)=>evalAt(s)?weight(s):null).filter(x=>x!==null);
    assert((evals.length?Math.min(...evals):null)===min,"min deviation");checks++;
  }
  return {checks,randomControllers:350,failures:0};
})());
