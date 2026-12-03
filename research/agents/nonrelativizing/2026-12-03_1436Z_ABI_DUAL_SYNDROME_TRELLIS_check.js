// Node.js, no dependencies. Finite exact checks; not an asymptotic benchmark.
console.log(JSON.stringify((function run(){
  let seed=20261203;
  function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n}
  const parity=x=>{let p=0;while(x){p^=1;x&=x-1n}return p};
  const bit=i=>1n<<BigInt(i);
  function eliminate(vs){const piv=new Map(), deps=[], basis=[];
    vs.forEach((v,i)=>{let w=v,c=bit(i);while(w){let p=w.toString(2).length-1;if(!piv.has(p)){piv.set(p,[w,c]);basis.push(v);return}let [a,b]=piv.get(p);w^=a;c^=b}deps.push(c)});
    function solve(w){let c=0n;while(w){let p=w.toString(2).length-1;if(!piv.has(p))return null;let [a,b]=piv.get(p);w^=a;c^=b}return c}
    return {basis,deps,solve};
  }
  function combine(vs,c){let v=0n;vs.forEach((a,i)=>{if(c&bit(i))v^=a});return v}
  function all(vs){let a=[0n];for(let v of vs)a=a.concat(a.map(w=>w^v));return a}
  function assert(c,msg){if(!c)throw Error(msg)}
  function setup(blocks){
    let rows=blocks.flat(), red=eliminate(rows), deps=red.deps;
    let D=rows.map((_,i)=>deps.reduce((mask,d,j)=>mask|((d&bit(i))?bit(j):0n),0n));
    let off=[0];for(let b of blocks)off.push(off.at(-1)+b.length);
    let cuts=[], maxwidth=0;
    for(let i=0;i<=blocks.length;i++){
      let P=eliminate(D.slice(0,off[i])).basis,S=eliminate(D.slice(off[i])).basis;
      let C=eliminate(P.concat(S));
      let mask=bit(P.length)-1n;
      let I=C.deps.map(c=>combine(P,c&mask));
      assert(eliminate(I).basis.length===I.length,"intersection basis");
      let expected=eliminate(rows.slice(0,off[i])).basis.length+eliminate(rows.slice(off[i])).basis.length-red.basis.length;
      assert(I.length===expected,"dual connectivity");
      assert(C.basis.length===deps.length,"D full row rank");
      maxwidth=Math.max(maxwidth,I.length);cuts.push({P,C,mask,I});
    }
    let locals=blocks.map((b,j)=>{let d=D.slice(off[j],off[j+1]),E=eliminate(d);return {E,mul:1n<<BigInt(b.length-E.basis.length)}});
    return {rows,red,deps,D,cuts,locals,maxwidth,off};
  }
  function trellis(o,t,active,n){
    let target=combine(o.D,t), prevStates=[0n], prev=[1n], transitions=0;
    for(let j=0;j<o.locals.length;j++){
      let cut=o.cuts[j+1], coeff=cut.C.solve(target);
      assert(coeff!==null,"target split");
      let base=combine(cut.P,coeff&cut.mask), nextStates=all(cut.I).map(x=>x^base), next=nextStates.map(()=>0n);
      let loc=o.locals[j];
      for(let a=0;a<prev.length;a++)for(let b=0;b<next.length;b++){
        transitions++;let delta=prevStates[a]^nextStates[b];
        if(loc.E.solve(delta)===null)continue;
        let w=loc.mul-(active[j]&&delta===0n?1n:0n);
        next[b]+=prev[a]*w;
      }
      prev=next;prevStates=nextStates;
    }
    assert(prevStates.length===1&&prevStates[0]===target,"terminal");
    return [prev[0]*(1n<<BigInt(n-o.red.basis.length)),transitions];
  }
  function brute(o,t,active,n){
    let count=0n;
    for(let z=0n;z<bit(n);z++){
      let w=t^o.rows.reduce((v,r,i)=>v|(BigInt(parity(r&z))<<BigInt(i)),0n);
      if(active.every((a,j)=>!a||((w>>BigInt(o.off[j]))&(bit(o.off[j+1]-o.off[j])-1n))!==0n))count++;
    }return count;
  }
  let games=0,checks=0,transitions=0,cutChecks=0,maxDefect=0,maxWidth=0;
  for(let g=0;g<1800;g++){
    let n=rnd(8),m=1+rnd(6),blocks=[];
    for(let j=0;j<m;j++){let b=[], tries=rnd(5);for(let l=0;l<tries;l++){let v=BigInt(rnd(2**n));if(eliminate([...b,v]).basis.length>b.length)b.push(v)}blocks.push(b)}
    let o=setup(blocks);games++;cutChecks+=m+1;maxDefect=Math.max(maxDefect,o.deps.length);maxWidth=Math.max(maxWidth,o.maxwidth);
    for(let k=0;k<6;k++){let t=0n;o.rows.forEach((_,i)=>{if(rnd(2))t|=bit(i)});let active=blocks.map(()=>!!rnd(2));let [a,c]=trellis(o,t,active,n);assert(a===brute(o,t,active,n),"count mismatch");checks++;transitions+=c}
  }
  let n=64, blocks=[];for(let i=0;i<n;i++)for(let j=0;j<4;j++)blocks.push([bit(i)]);
  let o=setup(blocks),active=blocks.map(()=>true),t=0n;
  let [ans,c]=trellis(o,t,active,n);assert(ans===1n&&o.maxwidth===1&&o.deps.length===192,"large defect control");
  let [bad]=trellis(o,1n,active,n);assert(bad===0n,"contradictory duplicate control");
  return {games,checks,transitions,cutChecks,maxDefect,maxWidth,largeControl:{n,groups:blocks.length,defect:o.deps.length,width:o.maxwidth,transitions:c,consistentCount:String(ans),inconsistentCount:String(bad)},discrepancies:0};
})(), null, 2));
