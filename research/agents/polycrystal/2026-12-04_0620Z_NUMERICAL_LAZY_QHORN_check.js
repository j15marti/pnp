"use strict";
function check() {
  const assert=(b)=>{if(!b)throw Error("assert")};
  let seed=628; const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  let ntest=0,terminal=0,forceChecks=0,recognition=0;
  function weight(w,l){return l>0?w[l-1]:2-w[-l-1]}
  function accept(w,C){return C.every(c=>c.reduce((s,l)=>s+weight(w,l),0)<=2)}
  function allW(n){return Array.from({length:3**n},(_,i)=>Array.from({length:n},(_,j)=>Math.floor(i/3**j)%3))}
  function canonical(n,C) {
    const L=Array.from({length:2*n},(_,i)=>i%2?((i+1)>>1):-(i/2+1));
    const idx=l=>2*(Math.abs(l)-1)+(l>0?1:0);
    const R=Array.from({length:2*n},(_,i)=>Array.from({length:2*n},(_,j)=>i===j));
    for(const c of C)for(let i=0;i<c.length;i++)for(let j=i+1;j<c.length;j++){
      R[idx(c[i])][idx(-c[j])]=true;R[idx(c[j])][idx(-c[i])]=true;
    }
    for(let k=0;k<2*n;k++)for(let i=0;i<2*n;i++)if(R[i][k])for(let j=0;j<2*n;j++)R[i][j]||=R[k][j];
    // number of reachable vertices decreases along arcs, except within SCC.
    // Break ties via least SCC member; skew-symmetry then gives monotone literal order.
    const rank=L.map((l,i)=>-R[i].filter(Boolean).length*(2*n+1)+R[i].findIndex((x,j)=>x&&R[j][i]));
    const w=Array.from({length:n},(_,i)=>1+Math.sign(rank[2*i+1]-rank[2*i]));
    return {w,valid:accept(w,C),R,idx};
  }
  for(let n=2;n<=6;n++)for(let i=0;i<400;i++){
    const C=Array.from({length:1+Math.floor(rand()*12)},()=>{
      const vs=Array.from({length:n},(_,j)=>j+1);
      for(let j=n-1;j>0;j--){let k=Math.floor(rand()*(j+1));[vs[j],vs[k]]=[vs[k],vs[j]]}
      return vs.slice(0,1+Math.floor(rand()*Math.min(4,n))).map(v=>rand()<.5?v:-v)
    });
    const valid=allW(n).some(w=>accept(w,C));const got=canonical(n,C);assert(valid===got.valid);ntest++;
    if(!got.valid){const c=C.find(c=>c.reduce((s,l)=>s+weight(got.w,l),0)>2);
      assert(c.filter(l=>weight(got.w,l)===1).length>=3);
      for(const l of c.filter(l=>weight(got.w,l)===1))assert(got.R[got.idx(l)][got.idx(-l)]&&got.R[got.idx(-l)][got.idx(l)]);
      terminal++;
    }
  }
  // x, x' and y, y' are complementary rails; guard h is unconstrained.
  const force=[[1,2],[-1,-2],[3,4],[-3,-4]];
  for(const a of [1,2])for(const b of [3,4])force.push([-5,-a,-b]);
  const ws=allW(5).filter(w=>accept(w,force));assert(ws.length>0);
  for(const w of ws){assert(w.slice(0,4).every(x=>x===1));forceChecks++}
  assert(!allW(5).some(w=>w.every(x=>x!==1)&&accept(w,force)));
  assert(!accept([1,1,1,1,1],force));
  assert(accept([1,1,1,1,2],force));
  // Monotone bad support reduction: exhaustive all source formulas over 2 variables,
  // selected arbitrary 2CNF clauses; same rail argument works for 3CNF.
  const source=[[1,2],[1,-2],[-1,2],[-1,-2]];
  for(let mask=0;mask<16;mask++){
    const F=source.filter((_,j)=>(mask>>j)&1);
    const sat=[0,1,2,3].some(a=>F.every(c=>c.some(l=>Boolean((a>>(Math.abs(l)-1))&1)===(l>0))));
    function bad(a){const b=i=>Boolean((a>>i)&1);let H=(b(0)&&b(1))||(b(2)&&b(3));
      let G=(b(0)||b(1))&&(b(2)||b(3))&&F.every(c=>c.some(l=>b(2*(Math.abs(l)-1)+(l<0?1:0))));
      return H||(b(4)&&b(5)&&G);
    }
    const min=Array.from({length:64},(_,i)=>i).filter(a=>bad(a)&&[0,1,2,3,4,5].every(j=>!((a>>j)&1)||!bad(a^(1<<j))));
    assert(sat===min.some(a=>a.toString(2).replace(/0/g,"").length>2));recognition++;
  }
  return {explicitRoleSystems:ntest,terminalHalfObstructions:terminal,guardWeightings:forceChecks,railSupportChecks:recognition};
}
console.log(JSON.stringify(check()));
