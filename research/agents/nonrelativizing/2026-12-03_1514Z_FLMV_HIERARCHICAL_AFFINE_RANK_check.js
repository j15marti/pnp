// Hierarchical affine rank, finite regression; run node <file>.js.
function run() {
  let seed=0x357246ab; function rnd(n){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n;}
  function basis(vs){let p=new Map(); for(let v of vs){while(v){let i=31-Math.clz32(v);if(p.has(i))v^=p.get(i);else{p.set(i,v);break;}}}return [...p.values()];}
  function rankDP(bags,parents,edges,active,ncols){
    let child=bags.map(()=>[]), local=bags.map(()=>[]);
    for(let i=1;i<bags.length;i++)child[parents[i]].push(i);
    for(const [r,c,t] of edges)if(active.has(c))local[t].push([r,c]);
    function dp(t){
      const B=t<0?[]:bags[t], kids=t<0?[0]:child[t], bcols=B.filter(x=>x<ncols&&active.has(x)), brows=B.filter(x=>x>=ncols), state=[...bcols,...brows], C=kids.map(i=>dp(i));
      let keys=[], columns=[];
      for(let j=0;j<C.length;j++)for(const x of C[j].state)if(x<ncols||!brows.includes(x))keys.push([j,x]);
      if(keys.length+state.length>=31)throw Error("mask overflow");
      function cm(j,x){let i=keys.findIndex(k=>k[0]===j&&k[1]===x);return i<0?0:1<<i;}
      function om(x){let i=state.indexOf(x);return i<0?0:1<<i;}
      for(const x of bcols){let a=0,o=om(x);for(let j=0;j<C.length;j++)a^=cm(j,x);for(const [r,c] of local[t]??[])if(c===x)o^=om(r);columns.push([a,o]);}
      // Child-only column coordinates are free, not compatibility equations.
      // Remove their compatibility bits from all subsequent child vectors.
      for(let j=0;j<C.length;j++)for(const v of C[j].basis){let a=0,o=0;for(let i=0;i<C[j].state.length;i++)if((v>>>i)&1){let x=C[j].state[i];if(x<ncols){if(bcols.includes(x))a^=cm(j,x);}else if(brows.includes(x))o^=om(x);else a^=cm(j,x);}columns.push([a,o]);}
      let piv=new Map(), out=[], free=0;
      for(let [a,o] of columns){while(a){let i=31-Math.clz32(a);if(!piv.has(i)){piv.set(i,[a,o]);break;}let [b,p]=piv.get(i);a^=b;o^=p;}if(!a){free++;out.push(o);}}
      let R=basis(out);return {state,basis:R,f:C.reduce((s,c)=>s+c.f,0)+free-R.length};
    }
    return active.size-dp(-1).f;
  }
  let tests=0, augmented=0, bagsCount=0;
  for(let trial=0;trial<1400;trial++){
    const nc=4+rnd(4), nr=3+rnd(4), bags=[[]], parents=[-1], unseen=Array.from({length:nc+nr},(_,i)=>i);
    // Each vertex is introduced exactly once, then can be inherited by children.
    for(let t=0;t<7;t++){
      if(t>0){parents.push(Math.floor((t-1)/2));bags.push(bags[parents[t]].filter(()=>rnd(3)!==0));}
      const count=t===6?unseen.length:Math.min(unseen.length,rnd(3)+1);
      for(let i=0;i<count;i++)bags[t].push(unseen.splice(rnd(unseen.length),1)[0]);
    }
    // Isolated singleton bags ensure all vertices occur; limit size for small masks.
    if(bags.some(b=>b.length>8)){trial--;continue;}
    let edges=[];
    for(let r=nc;r<nc+nr;r++)for(let c=0;c<nc;c++){let elig=bags.map((b,t)=>b.includes(r)&&b.includes(c)?t:-1).filter(t=>t>=0);if(elig.length&&rnd(2))edges.push([r,c,elig[rnd(elig.length)]]);}
    for(let rep=0;rep<6;rep++){
      let active=new Set(Array.from({length:nc},(_,i)=>i).filter(()=>rnd(2)));
      let rows=Array(nr).fill(0);for(const [r,c] of edges)if(active.has(c))rows[r-nc]^=1<<c;
      let expected=basis(rows).length, got=rankDP(bags,parents,edges,active,nc);if(got!==expected)throw Error(`rank ${trial} ${rep}: ${got} ${expected}`);tests++;
      // New RHS variable 0, shift all original vertex identifiers by 1.
      let B=bags.map(b=>[0,...b.map(x=>x+1)]), E=edges.map(([r,c,t])=>[r+1,c+1,t]), A=new Set([0,...[...active].map(x=>x+1)]);
      for(let r=0;r<nr;r++)if(rnd(2)){let v=nc+r+1,t=B.findIndex(b=>b.includes(v));E.push([v,0,t]);rows[r]^=1<<nc;}
      got=rankDP(B,parents,E,A,nc+1);expected=basis(rows).length;if(got!==expected)throw Error(`augmented ${trial} ${rep}: ${got} ${expected}`);augmented++;
    }
    bagsCount+=bags.length;
  }
  return {tests,augmented,bagsCount,discrepancies:0};
}
console.log(run());
