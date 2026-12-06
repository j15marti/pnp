function checker(){
  const counts={aligned:0,scalar:0,remote:0,affine:0,swapped:0};
  const assert=(b,key)=>{if(!b)throw Error(key);counts[key]++};
  const pc=x=>{let n=0;while(x){x&=x-1;n++}return n};
  const choose=(n,k)=>{let x=1;for(let i=1;i<=k;i++)x=x*(n-i+1)/i;return x};
  const vol=(n,e)=>{let t=0;for(let i=0;i<=Math.min(n,e);i++)t+=choose(n,i);return t};
  // Truth-level self-complement and timeout fallback. No universal machine simulated.
  for(let d=1;d<=8;d++)for(let k=0;k<d;k++)for(let u=0;u<2**k;u++)for(let y=0;y<2**d;y++){
    const mask=2**(d-k)-1, z=(u<<(d-k))|((y^mask)&mask);
    assert((z>>(d-k))===u&&pc(z^y)>=d-k,"aligned");
    const fallback=u<<(d-k);assert((fallback>>(d-k))===u,"aligned");
    for(let bit=0;bit<2;bit++)assert((1-bit)!==bit,"scalar");
  }
  // All 4-seed maps into a 3-bit cube; all prescribed prefixes and radii.
  for(let c=0;c<8**4;c++){
    const ys=Array.from({length:4},(_,i)=>(c>>(3*i))&7);
    for(let k=0;k<=3;k++)for(let e=0;e<=3;e++)for(let u=0;u<2**k;u++){
      const m=3-k, words=Array.from({length:2**m},(_,i)=>(u<<m)|i);
      const covered=words.filter(z=>ys.some(y=>pc(z^y)<=e)).length;
      assert(covered<=Math.min(words.length,4*vol(m,e)),"remote");
      if(words.length>4*vol(m,e))assert(covered<words.length,"remote");
    }
    // One-seed subsets also exercise positive prefix-existence cases.
    for(let k=0;k<=3;k++)for(let e=0;e<=3;e++)for(let u=0;u<2**k;u++){
      const m=3-k, words=Array.from({length:2**m},(_,i)=>(u<<m)|i);
      const covered=words.filter(z=>pc(z^ys[0])<=e).length;
      assert(covered<=vol(m,e),"remote");
      if(words.length>vol(m,e))assert(covered<words.length,"remote");
    }
  }
  // Canonical syndrome modulo a linear span, using binary Gaussian pivots.
  for(let d=1;d<=5;d++)for(let a=0;a<2**d;a++)for(let b=0;b<2**d;b++){
    const basis=Array(d).fill(0);
    for(let v of [a,b])for(let i=d-1;i>=0;i--)if((v>>i)&1){if(basis[i])v^=basis[i];else{basis[i]=v;break}}
    const rem=v=>{for(let i=d-1;i>=0;i--)if(basis[i]&&((v>>i)&1))v^=basis[i];return v};
    const rank=basis.filter(Boolean).length;
    for(let offset=0;offset<2**d;offset+=Math.max(1,2**d-1))for(let k=0;k<=d;k++)for(let u=0;u<2**k;u++){
      const m=d-k, words=Array.from({length:2**m},(_,i)=>(u<<m)|i);
      const syndromes=new Set(words.map(z=>rem(z^offset)));
      assert(syndromes.size>=2**Math.max(0,d-rank-k),"affine");
      for(let e=0;e<=Math.min(2,d);e++){
        const errors=new Set(Array.from({length:2**d},(_,i)=>i).filter(x=>pc(x)<=e).map(rem));
        const missing=words.find(z=>!errors.has(rem(z^offset)));
        const far=words.find(z=>[offset,offset^a,offset^b,offset^a^b].every(y=>pc(z^y)>e));
        assert((missing===undefined)===(far===undefined),"affine");
        if(2**(d-rank-k)>vol(d,e))assert(missing!==undefined,"affine");
      }
    }
  }
  assert(new Set([0,1]).size===new Set([1,0]).size&&[0,1].every((x,i)=>x!==[1,0][i]),"swapped");
  return {counts,total:Object.values(counts).reduce((a,b)=>a+b,0)};
}
console.log(JSON.stringify(checker(), null, 2));
