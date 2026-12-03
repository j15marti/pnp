"use strict";
// Finite semantic checks; materialized arrays, not a physical space benchmark.
const run = function(){
  const assert=(x,m)=>{if(!x)throw Error(m)};
  let seed=20261203; const rnd=n=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n};
  const ids=n=>Array.from({length:n},(_,i)=>i);
  const parity=x=>{let p=0;while(x){p^=1;x&=x-1;}return p};
  const rank=(v)=>{let b=[];for(let x of v){while(x){let p=31-Math.clz32(x);if(b[p])x^=b[p];else{b[p]=x;break}}}return b.filter(Boolean).length};
  const dense=(H,cols,extra)=>rank(H.map((row,j)=>cols.reduce((a,i,k)=>a|((row>>i&1)<<k),0)|((extra===null?0:extra>>j&1)<<cols.length)));
  function components(H,n,Z){
    let out=[],seen=new Set();const m=H.length;
    for(let v=0;v<m+n;v++){
      if(seen.has(v)||(v>=m&&(Z>>>(v-m)&1)))continue;
      let a=[v];seen.add(v);
      for(let j=0;j<a.length;j++){let u=a[j],nb=u<m?ids(n).filter(i=>(H[u]>>i&1)&&!(Z>>i&1)).map(i=>m+i):ids(m).filter(i=>H[i]>>(u-m)&1);
        for(let x of nb)if(!seen.has(x)){seen.add(x);a.push(x)}}
      out.push({rows:a.filter(i=>i<m),cols:a.filter(i=>i>=m).map(i=>i-m)});
    }return out;
  }
  function bordered(H,n,Z,cols,extra=null){
    const border=cols.filter(i=>Z>>i&1), residual=[];let total=0;
    for(const g of components(H,n,Z)){
      const loc=g.cols.filter(i=>cols.includes(i)),a=loc.length;
      let v=g.rows.map(j=>[...loc,...border].reduce((z,i,k)=>z|((H[j]>>i&1)<<k),0)|((extra===null?0:extra>>j&1)<<(a+border.length)));
      let rr=0;
      for(let i=0;i<a;i++){let j=v.findIndex((x,k)=>k>=rr&&(x>>i&1));if(j<0)continue;[v[rr],v[j]]=[v[j],v[rr]];
        for(let k=rr+1;k<v.length;k++)if(v[k]>>i&1)v[k]^=v[rr];rr++}
      total+=rr;for(let j=rr;j<v.length;j++)residual.push(v[j]>>>a);
    }return total+rank(residual);
  }
  const column=(H,i)=>H.reduce((x,r,j)=>x|((r>>i&1)<<j),0);
  function evalgame(q,leaf){
    function rec(i,a){if(i===q.length)return +leaf(a);let x=rec(i+1,a),y=rec(i+1,a|(1<<i));return q[i]?x|y:x&y}return rec(0,0)
  }
  const c={rankChecks:0,games:0,substitutions:0,accepted:0,rejected:0,leafBoundChecks:0};
  function verify(H,B,n,Z,rhs,owners,table){
    const all=ids(n),R=(a,e=null)=>bordered(H,n,Z,a,e),r=R(all),truth=evalgame(owners,a=>H.every((row,j)=>parity(row&a)===(rhs>>j&1))&&table[B.reduce((z,row,b)=>z|(parity(row&a)<<b),0)]);
    if(R(all,rhs)!==r){assert(!truth,"inconsistent");c.rejected++;return}
    const J=all.filter(i=>R(all.slice(i))>R(all.slice(i+1)));
    assert(J.length===r,"pivot count");
    if(J.some(i=>!owners[i])){assert(!truth,"universal pivot");c.rejected++;return}
    const solve=(e)=>J.reduce((a,j)=>a|((+(R(J.filter(i=>i!==j),e)===r))<<j),0);
    const x0=solve(rhs),F=all.filter(i=>!J.includes(i)),V=F.map(i=>(1<<i)^solve(column(H,i)));
    const obs=a=>B.reduce((z,row,b)=>z|(parity(row&a)<<b),0);
    for(let f=0;f<(1<<F.length);f++){
      let x=x0;V.forEach((v,i)=>{if(f>>i&1)x^=v});
      assert(H.every((row,j)=>parity(row&x)===(rhs>>j&1)),"substitution");
      J.forEach(j=>V.forEach((v,k)=>{if(v>>j&1)assert(F[k]<j,"causality")}));
      c.substitutions++;
    }
    const C=V.map(obs),keep=ids(F.length).filter(i=>rank(C.slice(i))>rank(C.slice(i+1)));
    assert(keep.length===rank(H.concat(B))-r,"rank diff");
    let leaves=0;const out=evalgame(keep.map(i=>owners[F[i]]),a=>{leaves++;let y=obs(x0);keep.forEach((i,j)=>{if(a>>j&1)y^=C[i]});return table[y]});
    assert(out===truth,"game");assert(leaves===2**keep.length,"leaf bound");c.accepted++;c.leafBoundChecks++;
  }
  for(let n=1;n<=3;n++)for(let m=0;m<=3;m++)for(let z=0;z<(1<<n);z++)for(let v=0;v<(1<<(n*m));v++){
    const H=ids(m).map(i=>(v>>(n*i))&((1<<n)-1)),cols=ids(n).filter(i=>rnd(2)),extra=rnd(1<<m);
    for(let e of [null,extra]){assert(bordered(H,n,z,cols,e)===dense(H,cols,e),"rank exhaustive");c.rankChecks++}
  }
  for(let t=0;t<5000;t++){
    let n=1+rnd(8),m=rnd(8),b=rnd(5),Z=rnd(1<<n),groups=ids(n).map(()=>rnd(3));
    let H=ids(m).map(()=>{let g=rnd(3);return ids(n).reduce((x,i)=>x|(((Z>>i&1)||groups[i]===g?rnd(2):0)<<i),0)});
    let B=ids(b).map(()=>rnd(1<<n)),rhs=t%2?rnd(1<<m):H.reduce((x,r,j)=>x|(parity(r&((1<<n)-1))<<j),0);
    let owners=ids(n).map(()=>t%3?rnd(2):1),table=ids(1<<b).map(()=>rnd(2)),cols=ids(n).filter(()=>rnd(2));
    assert(bordered(H,n,Z,cols,rhs)===dense(H,cols,rhs),"rank random");c.rankChecks++;
    verify(H,B,n,Z,rhs,owners,table);c.games++;
  }
  // Shared variable s occurs in two grains; moving it before u is unsound.
  const H=[3,6], leaf=a=>H.every(r=>parity(r&a)===0);
  assert(evalgame([0,1,1],leaf)===1,"original prefix");
  assert(evalgame([1,0,1],a=>leaf(((a&1)<<1)|((a&2)>>1)|(a&4)))===0,"moved border");
  return {...c,prefixControls:2,discrepancies:0};
};
console.log(JSON.stringify(run(),null,2));
