// M49-QSL finite checker; run: node <file>
console.log(JSON.stringify((function checker(){
  "use strict";
  const pop=x=>{let r=0;while(x){x&=x-1;r++}return r;};
  const quad=(x,h)=>{let z=0;for(let i=0;i<h;i++)z^=((x>>(2*i))&1)&((x>>(2*i+1))&1);return z;};
  const assert=(v,m)=>{if(!v)throw Error(m);};
  const rank=xs=>{const piv=new Map();for(let x of xs){while(x){let j=x.toString(2).length-1;if(piv.has(j))x^=piv.get(j);else{piv.set(j,x);break;}}}return piv.size;};
  const feat=(x,m,d=2)=>{let z=0n;for(let i=0;i<m;i++)if((x>>BigInt(i))&1n)z|=1n<<BigInt(i);
    if(d===2){let k=m;for(let i=0;i<m;i++)for(let j=i+1;j<m;j++,k++)if(((x>>BigInt(i))&1n)&&((x>>BigInt(j))&1n))z|=1n<<BigInt(k);}
    return z;};
  const counts={subspaces:0,parameterization:0,obstruction:0,feature_consistency:0,cegis_rounds:0};
  for(let h=1;h<=3;h++){
    const d=2*h, N=1<<d, V=Array.from({length:N},(_,i)=>i);
    let seen=new Map([["0",[0]]]), layer=[[0]], max=0, maxRankAvoid=0;
    while(layer.length){let next=[];for(const S of layer){
      const dim=Math.log2(S.length), avoids=S.every(x=>quad(x,h)===0);
      if(avoids){assert(dim<=h,"isotropic dimension");max=Math.max(max,dim);}
      if(dim>=h+1)assert(S.some(x=>quad(x,h)===1),"zero-path consistency");
      counts.subspaces++;
      for(let x=1;x<N;x++)if(!S.includes(x)){const T=[...S,...S.map(y=>x^y)].sort((a,b)=>a-b),key=T.join(",");
        if(!seen.has(key)){seen.set(key,T);next.push(T);}}
    }layer=next;}
    assert(max===h,"tight kernel bound");
    const target=V.filter(x=>quad(x,h)), generated=new Set();
    for(let i=0;i<h;i++)for(let x=0;x<N;x++){
      let y=x&~(3<<(2*i)); y|=1<<(2*i); y|=(1^quad(y,h))<<(2*i+1);
      assert(quad(y,h)===1,"generator soundness");generated.add(y);counts.parameterization++;
    }
    assert(generated.size===target.length&&target.every(x=>generated.has(x)),"surjectivity");
    assert(target.length===2**(2*h-1)-2**(h-1),"quadratic level count");
    for(let x of target){const idx=Array.from({length:h},(_,i)=>i).find(i=>(x>>(2*i))&1);assert(idx!==undefined,"nonlinear cache witness");}
  }
  for(let m=4;m<=64;m+=4){
    const pairs=[];for(let i=0;i<m;i++)for(let j=i+1;j<m;j++)pairs.push(feat((1n<<BigInt(i))|(1n<<BigInt(j)),m));
    const dense=feat((1n<<BigInt(m))-1n,m), L=pairs.length;
    assert(rank(pairs)===L,"pair independence");
    assert(pairs.reduce((a,b)=>a^b,0n)===dense,"unique dense dependence");
    assert((L+1)%2===1,"odd dependence");
    const rows=[...pairs,dense]; assert(rank(rows.map(x=>(x<<1n)|1n))===L+1,"inconsistency");
    counts.obstruction++;
    if(m<=12)for(let i=0;i<rows.length;i++){
      let sub=rows.filter((_,j)=>i!==j);assert(rank(sub)===sub.length,"minimal obstruction");counts.obstruction++;
    }
  }
  // Exhaust all ranges in F2^3 and check consistency and CEGIS bounds for degree 1,2.
  for(let d=1;d<=2;d++)for(let mask=1;mask<256;mask++){
    const m=3, M=d===1?3:6, V=Array.from({length:8},(_,i)=>i).filter(i=>mask>>i&1), rows=V.map(x=>feat(BigInt(x),m,d));
    const feasible=rank(rows)===rank(rows.map(x=>(x<<1n)|1n));
    const evalRow=(c,r)=>pop(Number(BigInt(c)&r))%2;
    let good=[];for(let c=0;c<(1<<M);c++)if(rows.every(r=>evalRow(c,r)===1))good.push(c);
    assert(feasible===(good.length>0),"affine rank vs brute");
    let known=[], rounds=0,result=false;
    while(true){let c=-1;for(let v=0;v<(1<<M);v++)if(known.every(r=>evalRow(v,r)===1)){c=v;break;}
      if(c<0)break;const bad=rows.find(r=>evalRow(c,r)!==1);
      if(bad===undefined){result=true;break;}known.push(bad);rounds++;
      assert(rounds<=M+1,"CEGIS rounds");
    }
    assert(result===feasible,"CEGIS exact");counts.feature_consistency++;counts.cegis_rounds+=rounds;
  }
  return counts;
})(),null,2));
