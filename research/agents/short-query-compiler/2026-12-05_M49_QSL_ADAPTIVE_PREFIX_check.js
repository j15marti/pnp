// M49-QSL-4 seeded finite semantics test; run with node.
console.log(JSON.stringify((function adaptiveCheck(){
  let seed=20261205>>>0;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n;};
  const pop=x=>{let n=0;while(x){x&=x-1;n++;}return n;};
  const dot=(x,y)=>pop(x&y)&1;
  const assert=(x,m)=>{if(!x)throw Error(m);};
  const rankBasis=xs=>{let piv=new Map(),bs=[];for(let orig of xs){let x=orig;while(x){let k=31-Math.clz32(x);if(piv.has(k))x^=piv.get(k);else{piv.set(k,x);bs.push(orig);break;}}}return bs;};
  const deg=truth=>{let a=truth.slice(),n=Math.log2(a.length);for(let i=0;i<n;i++)for(let j=0;j<a.length;j++)if(j>>i&1)a[j]^=a[j^(1<<i)];let d=0;for(let j=0;j<a.length;j++)if(a[j])d=Math.max(d,pop(j));return d;};
  let systems=0,leaves=0,identities=0,prefixes=0;
  for(let trial=0;trial<500;trial++){
    const n=4,m=5,k=2,A=Array.from({length:1<<n},(_,i)=>i);
    const mons=A.filter(x=>pop(x)<=k);
    const f=Array.from({length:m},()=>{let use=mons.filter(()=>rnd(2));return A.map(a=>use.reduce((s,b)=>s^Number((a&b)===b),0));});
    const fv=A.map(a=>f.reduce((v,g,i)=>v|(g[a]<<i),0));
    if(fv.some(v=>!v))continue;systems++;
    // Tree construction ignores actual a; first 4 stages alternate arbitrary side-tests and masks,
    // then scans all m unit masks to ensure success for every assignment.
    function tree(depth){
      if(depth===4+m)return {stop:true};
      if(depth<4&&rnd(2)===0){const g=Array.from({length:1<<n},()=>rnd(2));return {g,z:tree(depth+1),o:tree(depth+1)};}
      const mask=depth<4?1+rnd((1<<m)-1):1<<(depth-4);return {mask,z:tree(depth+1)};
    }
    const root=tree(0), out=[];
    function walk(node,feas,side,masks,parentWitness){
      if(!feas.length){out.push({side,masks,parentWitness});return;}
      assert(!node.stop,"all-zero transcript still feasible");
      if(node.g){for(let b=0;b<2;b++)walk(b?node.o:node.z,feas.filter(a=>node.g[a]===b),[...side,[node.g,b]],masks,feas[0]);}
      else walk(node.z,feas.filter(a=>!dot(fv[a],node.mask)),side,[...masks,node.mask],feas[0]);
    }
    walk(root,A,[],[],null);let D=0;
    const B=A.map(()=>0);
    for(const l of out){
      leaves++;const {side,masks,parentWitness}=l,bs=rankBasis(masks),ds=side.reduce((s,[g])=>s+deg(g),0);D=Math.max(D,ds+k*bs.length);
      // The parent's actual challenge has all earlier responses; last operation can differ.
      let t=root,seenSide=[],seenMask=[];
      for(let j=0;j<side.length+masks.length;j++){
        assert(!t.stop,"actual parent stopped before final operation");
        if(t.g){seenSide.push(t.g);t=t.g[parentWitness]?t.o:t.z;}
        else {seenMask.push(t.mask);if(j<side.length+masks.length-1)assert(!dot(fv[parentWitness],t.mask),"early positive");t=t.z;}
      }
      assert(seenSide.length===side.length&&seenSide.every((x,i)=>x===side[i][0]),"side prefix");
      assert(seenMask.length===masks.length&&seenMask.every((x,i)=>x===masks[i]),"mask prefix");
      prefixes++;
      for(const a of A){
        if(!side.every(([g,b])=>g[a]===b))continue;
        assert(bs.some(v=>dot(fv[a],v)),"inconsistent leaf");
        for(let v of bs){B[a]^=v;if(dot(fv[a],v))break;}
      }
    }
    for(let a of A){assert(dot(fv[a],B[a])===1,"certificate");identities++;}
    for(let i=0;i<m;i++)assert(deg(A.map(a=>B[a]>>i&1))<=Math.max(0,D-k),"coefficient degree");
  }
  return {systems,leaves,identities,prefixes};
})(),null,2));
