// CMT-1: exhaustive small-game checks. node <filename>
// E starts; blocks alternate E/U; matrix indexed by block values, little-endian.
const assert = require('node:assert/strict');
let checked=0, bits=0, games=0, trueGames=0;
function check(w, table) {
  const k=w.length, n=w.reduce((a,b)=>a+b,0), sizes=w.map(x=>2**x);
  const offs=w.map((_,i)=>w.slice(0,i).reduce((a,b)=>a+b,0));
  const M=a=>Number((table>>BigInt(a.reduce((s,x,i)=>s+x*2**offs[i],0)))&1n);
  const values=i=>Array.from({length:sizes[i]},(_,v)=>v);
  function suffix(a,i) {
    if(i===k)return M(a)===1;
    const z=values(i).map(v=>suffix([...a,v],i+1));
    return i%2===0?z.some(Boolean):z.every(Boolean);
  }
  function enumerate(mask,i=0,a=[]) {
    if(i===k)return [a];
    return (mask(i)?values(i):[0]).flatMap(v=>enumerate(mask,i+1,[...a,v]));
  }
  // Actual padded quantifier slots: indices 0..k (outer E, then U, E,...).
  // Each slot contains normal variables for block j=slot and reversed
  // variables for block j=slot-1 (0-based); original block 0 needs neither.
  function compiled(x,u,i,mode,y) {
    const a=Array(k).fill(0), b=Array(k).fill(0);
    function leaf() {
      const z=w.map((_,j)=>j<i?(j%2===0?x[j]:u[j]):
        j===i?(mode?y:x[j]):(mode?b[j]:a[j]));
      return mode?(y>=x[i]||M(z)===0):M(z)===1;
    }
    function slot(s) {
      if(s===k+1)return leaf();
      const normal=s<k?values(s):[0];
      const flipped=s>=2?values(s-1):[0];
      const all=[];
      for(const v of normal)for(const z of flipped){
        if(s<k)a[s]=v;
        if(s>=2)b[s-1]=z;
        all.push(slot(s+1));
      }
      return s%2===0?all.some(Boolean):all.every(Boolean);
    }
    return slot(1);
  }
  const win=suffix([],0);games++;if(win)trueGames++;
  for(const u of enumerate(i=>i%2===1)){
    let canonical=null;
    if(win){
      canonical=[];
      for(let i=0;i<k;i++){
        const v=i%2===1?u[i]:values(i).find(v=>suffix([...canonical,v],i+1));
        assert.notEqual(v,undefined); canonical.push(v);
      }
    }
    let accepted=[];
    for(const x of enumerate(i=>i%2===0)){
      let ok=true;
      for(let i=0;i<k;i+=2){
        ok=compiled(x,u,i,0,0)&&ok;
        for(const y of values(i))ok=compiled(x,u,i,1,y)&&ok;
      }
      const expected=win&&w.every((_,i)=>i%2===1||x[i]===canonical[i]);
      assert.equal(ok,expected); checked++;
      if(ok)accepted.push(x);
    }
    assert.equal(accepted.length,win?1:0);
    for(let i=0;i<k;i+=2)for(let j=0;j<w[i];j++){
      assert.equal(accepted.some(x=>(x[i]>>j)&1),win&&Boolean((canonical[i]>>j)&1));bits++;
    }
  }
}
for(let t=0n;t<256n;t++)check([1,1,1],t);
for(let t=0n;t<16n;t++)check([1,1],t);
for(let t=0n;t<4n;t++)check([1],t);
let seed=1701;
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed;}
for(const w of [[2,1,1],[1,2,1],[1,1,2],[1,1,1,1],[1,1,1,1,1]]){
 const n=w.reduce((a,b)=>a+b,0), mask=(1n<<BigInt(2**n))-1n;
 for(let i=0;i<64;i++)check(w,BigInt(rand())&mask);
}
console.log(JSON.stringify({games,trueGames,checked,bitQueries:bits,discrepancies:0}));