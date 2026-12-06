// M49-CQC finite regression checker; node file.js
const run=() => {
  const count={sort:0,trace:0,corrupt:0,checkpoint:0,packing:0,tail:0};
  const assert=(v)=>{if(!v)throw new Error("assertion failed")};
  let seed=49091;
  const rnd=(n)=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
  function bitonic(a,cmp){
    let n=1;while(n<a.length)n*=2;
    const b=a.concat(Array(n-a.length).fill(null));
    const c=(x,y)=>x===null?(y===null?0:1):y===null?-1:cmp(x,y);
    for(let k=2;k<=n;k*=2)for(let j=k/2;j>=1;j/=2)for(let i=0;i<n;i++){
      const h=i^j;if(h<=i)continue;
      const v=c(b[i],b[h]);
      if(((i&k)===0&&v>0)||((i&k)!==0&&v<0)){const z=b[i];b[i]=b[h];b[h]=z}
    }
    return b.slice(0,a.length);
  }
  const cmp=(a,b)=>(a.addr-b.addr)||(a.time-b.time);
  // Each endpoint is a sparse list of unique nonzero words. Read-only cells
  // and machine transition checks are separate in the mathematical proof.
  function verify(initial,trace,final=null){
    const unique=(a)=>new Set(a.map(x=>x[0])).size===a.length&&a.every(x=>x[1]!==0);
    if(!unique(initial)||final!==null&&!unique(final))return false;
    const events=initial.map(([addr,val])=>({addr,time:0,kind:0,val}));
    events.push(...trace.map((v,j)=>({...v,time:j+1,kind:v.read?1:0})));
    if(final!==null)events.push(...final.map(([addr,val])=>({addr,time:trace.length+1,kind:2,val})));
    const sorted=bitonic(events,cmp);let addr=-1,last=0,end=false;
    for(const e of sorted){
      if(e.addr!==addr){if(final!==null&&addr!==-1&&!end&&last!==0)return false;addr=e.addr;last=0;end=false}
      if(e.kind===1){if(e.val!==last)return false}
      else if(e.kind===2){if(e.val!==last)return false;end=true}
      else last=e.val;
    }
    return final===null||addr===-1||end||last===0;
  }
  const snap=(m)=>[...m.entries()].filter(x=>x[1]!==0).sort((a,b)=>a[0]-b[0]);
  for(let n=1;n<=64;n++)for(let z=0;z<40;z++){
    const a=Array.from({length:n},(_,j)=>({addr:rnd(31),time:j,val:rnd(7)}));
    assert(JSON.stringify(bitonic(a,cmp))===JSON.stringify(a.slice().sort(cmp)));count.sort++;
  }
  for(let z=0;z<1500;z++){
    const initial=Array.from({length:8},(_,i)=>[i,rnd(32)]).filter(x=>x[1]!==0&&rnd(3)!==0);
    let m=new Map(initial),trace=[],states=[snap(m)];
    for(let j=0;j<25;j++){
      const addr=rnd(16),read=rnd(3)!==0;
      const val=read?(m.get(addr)||0):rnd(32);if(!read)m.set(addr,val);
      trace.push({addr,read,val});states.push(snap(m));
    }
    assert(verify(initial,trace,snap(m)));count.trace++;
    for(let j=0;j<trace.length;j++)if(trace[j].read){
      const bad=trace.map(e=>({...e}));bad[j].val^=1;
      assert(!verify(initial,bad,snap(m)));count.corrupt++;
    }
    for(const [addr,val] of snap(m)){
      const bad=snap(m).filter(x=>x[0]!==addr);
      assert(!verify(initial,trace,bad));count.corrupt++;
    }
    const C=states.slice(1,-1).reduce((a,b)=>a+b.length,0);
    for(let ell=1;ell<=12;ell++){
      const residue=Array(ell).fill(0);
      for(let j=1;j<trace.length;j++)residue[j%ell]+=states[j].length;
      const best=Math.min(...residue),r=residue.indexOf(best);
      assert(best*ell<=C);count.checkpoint++;
      const cuts=[0,...Array.from({length:trace.length-1},(_,j)=>j+1).filter(j=>j%ell===r),trace.length];
      const packed=[],offset=[0];
      for(const j of cuts.slice(1,-1)){packed.push(...states[j]);offset.push(packed.length)}
      assert(packed.length===best);
      for(let j=1;j<cuts.length;j++){
        assert(cuts[j]-cuts[j-1]<=ell);
        const start=j===1?initial:packed.slice(offset[j-2],offset[j-1]);
        const end=j===cuts.length-1?null:packed.slice(offset[j-1],offset[j]);
        assert(verify(start,trace.slice(cuts[j-1],cuts[j]),end));count.packing++;
      }
    }
  }
  for(let R=1;R<=150;R++)for(let A=0;A<=2*R;A++){
    let v=0;for(let j=0;j<R;j++)v+=Math.max(0,1-(A+j)/R);
    assert(v+1e-9>=Math.max(0,R-A)**2/(2*R));assert(A+v+1e-9>=R/2);count.tail++;
  }
  return {count,total:Object.values(count).reduce((a,b)=>a+b,0)};
};
console.log(JSON.stringify(run(),null,2));
