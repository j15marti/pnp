// Exact finite mathematical checks, not a benchmark of a universal interpreter.
const result = (function check(){
  let seed=0x7f00123; function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
  function assert(b,msg){if(!b)throw Error(msg)}
  const m=4, width=m+1, key=(t,i)=>t+":"+i;
  function initial(s){return {r:s>>>0,h:[0,0],mem:new Map(),buf:[],out:[]}}
  function copy(s){return {r:s.r,h:[...s.h],mem:new Map(s.mem),buf:[...s.buf],out:[]}}
  function step(s){
    const t=(s.r>>>10)&1, pos=s.h[t], k=key(t,pos), old=s.mem.get(k)||0;
    s.r=(Math.imul(s.r^old,1664525)+1013904223)>>>0;
    const w=(s.r>>>8)&1, write=((s.r>>>12)&3)!==0; let changed=0;
    if(write && old!==w){changed=1;if(w)s.mem.set(k,1);else s.mem.delete(k)}
    s.h[t]+=((s.r>>>14)%3)-1;
    if(((s.r>>>20)&3)!==0){
      s.buf.push((s.r>>>26)&1);
      if(s.buf.length===width){let a=0;for(let i=0;i<m;i++)a=2*a+s.buf[i];s.out.push([a,s.buf[m]]);s.buf=[]}
    }
    return changed;
  }
  let runs=0,banks=0,windows=0,cells=0,rails=0,partial=0,volume=0;
  for(let z=0;z<450;z++){
    const T=1+rand(300), s=initial(rand(0xffffffff)), snaps=[copy(s)];let W=0;
    for(let i=0;i<T;i++){W+=step(s);snaps.push(copy(s))}
    const target=Array.from({length:1<<m},()=>0);
    for(const [a,v] of s.out)target[a]|=1<<v;
    for(const b of [1,2,3,7,16,31,64,101]){
      const cuts=[0];for(let l=1;l+b-1<=T;l+=b){
        let best=l;for(let t=l+1;t<l+b;t++)if(snaps[t].mem.size<snaps[best].mem.size)best=t;cuts.push(best)
      }
      const patches=new Map();let V=0;
      for(let j=1;j<cuts.length;j++){
        const left=snaps[cuts[j-1]].mem,right=snaps[cuts[j]].mem;
        for(const k of new Set([...left.keys(),...right.keys()])){
          let x=left.get(k)||0,y=right.get(k)||0;
          if(x!==y){if(!patches.has(k))patches.set(k,[]);patches.get(k).push([j,y]);V++}
        }
      }
      assert(V<=W,"delta bound");volume++;banks++;
      const got=Array.from({length:1<<m},()=>0);
      for(let j=0;j<cuts.length;j++){
        const t=cuts[j],ref=snaps[t],local=copy(ref);local.mem.clear();
        for(const [k,vs] of patches){
          const [tape,addr]=k.split(":").map(Number);
          if(Math.abs(addr-ref.h[tape])>2*b)continue;
          let v=0;for(const [version,value] of vs)if(version<=j)v=value;else break;
          if(v)local.mem.set(k,v);
        }
        for(let tape=0;tape<2;tape++)for(let addr=ref.h[tape]-2*b;addr<=ref.h[tape]+2*b;addr++){
          let k=key(tape,addr);assert((local.mem.get(k)||0)===(ref.mem.get(k)||0),"local reconstruction");cells++;
        }
        if(local.buf.length)partial++;
        const exact=copy(ref);
        for(let dt=0;dt<2*b && t+dt<T;dt++){step(local);step(exact)}
        assert(JSON.stringify(local.out)===JSON.stringify(exact.out),"replay");
        for(const [a,v] of local.out)got[a]|=1<<v;
        windows++;
      }
      for(let a=0;a<got.length;a++){assert(got[a]===target[a],"two rails");rails++}
    }
    runs++;
  }
  // Exact information subadditivity for disjoint output sets.
  const C=(n,k)=>{let r=1n;for(let i=1;i<=k;i++)r=r*BigInt(n-i+1)/BigInt(i);return r};
  const V=(n,e)=>{let r=0n;for(let i=0;i<=e;i++)r+=C(n,i);return r};
  let disjoint=0;
  for(let n=0;n<=20;n++)for(let j=0;j<=20;j++)for(let e=0;e<=n;e++)for(let f=0;f<=j;f++){
    assert(V(n+j,e+f)>=V(n,e)*V(j,f),"volume product");disjoint++;
  }
  // Two segments, each one shared error and one distinct correct address.
  assert(V(3,1)*2n<V(2,1)*V(2,1),"overlap falsifier");
  return {runs,banks,windows,cells,rails,partial,volume,disjoint,overlapFalsifier:1,failures:0};
})();
console.log(JSON.stringify(result,null,2));
