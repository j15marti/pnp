// M49-APR finite checker; Node.js, no dependencies. Not an asymptotic proof.
function main(){
  let seed=491107; function rng(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed}
  const pick=m=>Math.floor(rng()/4294967296*m);
  function par(x){let a=0;while(x){a^=1;x&=x-1}return a}
  function rank(rows){let b=[];for(let x of rows){while(x){let j=31-Math.clz32(x);if(b[j])x^=b[j];else{b[j]=x;break}}}return b.filter(Boolean).length}
  function params(n,ops,out){let rows=ops.flat().concat(out).map(a=>a[0]),A=rows.map(v=>v&((1<<n)-1));let r=rank(A),z=rank(rows);return {r,z,h:z-r,k:rank(out.map(a=>a[0])),d:n-r}}
  function val(n,ops,out,x){let v=x;for(let i=0;i<ops.length;i++){let [a,b]=ops[i];v|=((par(a[0]&v)^a[1])&(par(b[0]&v)^b[1]))<<(n+i)}return out.reduce((t,a,i)=>t|((par(a[0]&v)^a[1])<<i),0)}
  const stats={circuits:0,paths:0,singletons:0,strictRefinements:0,tightRawPaths:0,tightAffinePaths:0,shellPoints:0,shellPairs:0};function assert(b,msg){if(!b)throw Error(msg)}
  for(let n=2;n<=8;n++)for(let g=0;g<=4;g++)for(let rep=0;rep<20;rep++){
    let ops=Array.from({length:g},(_,j)=>Array.from({length:2},()=>[pick(1<<(n+j)),pick(2)]));
    let out=Array.from({length:1+pick(4)},()=>[pick(1<<(n+g)),pick(2)]);
    let p=params(n,ops,out),ts=Array.from({length:1<<n},(_,x)=>val(n,ops,out,x));stats.circuits++;
    for(let x=0;x<(1<<n);x++){
      const t=ts[x],q=pick(5),mode=pick(2);let masks=[],replies=[],state=(t+17*x+rep*3+1)>>>0; // y=x is a public challenge, not a hidden source read
      for(let j=0;j<q;j++){state=(Math.imul(state,1664525)+1013904223)>>>0;let l=mode?1<<(state%n):state&((1<<n)-1);masks.push(l);let a=par(l&x);replies.push(a);state^=a}
      let aug=params(n,ops,out.concat(masks.map(l=>[l,0]))),ell=rank(masks),a=aug.r-p.r,delta=aug.z-p.z,rho=aug.k-p.k;
      assert(a>=0&&a<=delta&&delta<=ell&&rho>=0&&rho<=ell,"rank increments");
      assert(aug.h===p.h+delta-a,"rank identity");
      let M=0;for(let y=0;y<(1<<n);y++)if(ts[y]===t&&masks.every((l,j)=>par(l&y)===replies[j]))M++;
      assert(M>0&&M>=2**(n-aug.k-aug.h),"leaf support");
      assert(M>=2**(p.d-a),"kernel support");
      if(M===1){stats.singletons++;assert(a===p.d&&n+p.d<=p.k+p.h+2*ell,"singleton frontier");}
      if(rho+delta-a<2*ell)stats.strictRefinements++;
      stats.paths++;
    }
  }
  // All challenges, one raw bit per two hidden source bits, four independent masks.
  for(let m=1;m<=2;m++){
    const n=6*m,ops=[],out=[];for(let j=0;j<m;j++)for(let i=0;i<4;i++){
      let a=1<<(6*j),b=a<<1;ops.push([[a,1^(i&1)],[b,1^((i>>1)&1)]]);out.push([(1<<(6*j+2+i))^(1<<(n+ops.length-1)),0]);
    }
    const p=params(n,ops,out);assert(p.h===0&&p.k===4*m&&p.d===0,"raw parameters");
    let fs=new Map();for(let x=0;x<(1<<n);x++){let t=val(n,ops,out,x);if(!fs.has(t))fs.set(t,[]);fs.get(t).push(x)}
    for(let x=0;x<(1<<n);x++){let t=val(n,ops,out,x),masks=Array.from({length:m},(_,j)=>1<<(6*j+2+((x>>(6*j))&3)));
      let xs=fs.get(t).filter(y=>masks.every(l=>par(l&x)===par(l&y)));
      assert(xs.length===1&&xs[0]===x&&p.k+2*m===n,"raw tightness");stats.tightRawPaths++;}
  }
  // Affine probes: one masked product for every pair, with d ignored bits.
  for(let m=1;m<=3;m++)for(let d=0;d<=2;d++){
    let n=3*m+d,ops=[],out=[];for(let j=0;j<m;j++){let a=1<<(3*j),b=a<<1,c=b<<1;ops.push([[a,0],[b,0]]);out.push([c^(1<<(n+j)),0]);}
    let p=params(n,ops,out);assert(p.h===0&&p.k===m&&p.d===d,"affine parameters");
    let fs=new Map();for(let x=0;x<(1<<n);x++){let t=val(n,ops,out,x);if(!fs.has(t))fs.set(t,[]);fs.get(t).push(x)}
    for(let x=0;x<(1<<n);x++){let t=val(n,ops,out,x),masks=[];for(let j=0;j<m;j++){let a=1<<(3*j),b=a<<1,c=b<<1;masks.push(c^((x&b)?0:a)^((x&a)?0:b))}for(let j=0;j<d;j++)masks.push(1<<(3*m+j));
      let xs=fs.get(t).filter(y=>masks.every(l=>par(l&x)===par(l&y)));assert(xs.length===1&&xs[0]===x&&p.k+2*masks.length===n+d,"affine tightness");stats.tightAffinePaths++;}
  }
  // Perfect partition into one-error shells for n=2^r, parity unrestricted.
  for(let r=1;r<=4;r++){let n=1<<r;function syn(x){let s=0;for(let i=0;i<n;i++)if((x>>i)&1)s^=i;return s}function center(x){return x^(1<<syn(x))}
    let fs=new Map();for(let x=0;x<(1<<n);x++){let c=center(x);if(!fs.has(c))fs.set(c,[]);fs.get(c).push(x)}
    assert(fs.size===2**(n-r),"shell count");
    for(let [c,xs] of fs){assert(syn(c)===0&&xs.length===n,"shell size");for(let x of xs){let bit=x^c;assert(bit&&!(bit&(bit-1)),"one flip");for(let y of xs){assert(((x&bit)===(y&bit))===(x===y),"shell raw probe");stats.shellPairs++}stats.shellPoints++;}}
  }
  return stats;
}
console.log(JSON.stringify(main(),null,2));
