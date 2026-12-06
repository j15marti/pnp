function check() {
  let cases=0, pairs=0, mixtures=0, compression=0, bracket=0, tails=0;
  let state=123456789;
  function bit(){state=(Math.imul(state,1664525)+1013904223)>>>0;return (state>>>28)&1;}
  function assert(x){if(!x)throw Error("failed");}
  for(let trial=0;trial<64;trial++){
    // Coin z, first A observation, B observation, second A observation, final reward.
    const a0=Array.from({length:4},bit), b0=Array.from({length:8},bit), a1=Array.from({length:16},bit), reward=Array.from({length:32},bit);
    function run(a,b,z,cap,full=false){
      const obs=a0[z]; if(cap<1)return [0,1];
      const x=(a>>obs)&1;
      const ob=b0[2*z+x]; if(cap<2)return [0,1];
      const y=(b>>ob)&1;
      const oa=a1[4*z+2*x+y]; if(cap<3)return [0,1];
      const idx=full?2+4*obs+2*x+oa:2+2*obs+oa;
      const w=(a>>idx)&1;
      return [reward[8*z+4*x+2*y+w],0];
    }
    // Full A policy has 2 first-action slots plus 8 second-action slots.
    // Reduced A policy has 2 first-action slots plus 4 second-action slots.
    for(let full=0;full<1024;full++){
      let reduced=full&3;
      for(let o=0;o<2;o++)for(let p=0;p<2;p++){
        const x=(full>>o)&1;
        reduced|=((full>>(2+4*o+2*x+p))&1)<<(2+2*o+p);
      }
      for(let b=0;b<4;b++)for(let z=0;z<4;z++){
        assert(run(full,b,z,3,true)[0]===run(reduced,b,z,3)[0]);compression++;
      }
    }
    for(let cap=0;cap<=3;cap++){
      const m=Array.from({length:64},()=>Array(4).fill(0));
      const lo=Array.from({length:64},()=>Array(4).fill(0));
      const hi=Array.from({length:64},()=>Array(4).fill(0));
      const cut=Array.from({length:64},()=>Array(4).fill(0));
      for(let a=0;a<64;a++)for(let b=0;b<4;b++){
        for(let z=0;z<4;z++){
          let [v,t]=run(a,b,z,cap);let [orig]=run(a,b,z,3);
          const l=t?0:v,h=t?1:v;
          assert(l<=orig&&orig<=h&&h-l===t);bracket++;
          m[a][b]+=orig;lo[a][b]+=l;hi[a][b]+=h;cut[a][b]+=t;
        }
        pairs++;
      }
      // Exact integer weighted mixed strategies; same policy is used for all tapes.
      for(let j=0;j<32;j++){
        const a=Array.from({length:4},()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state%64;});
        const b=Array.from({length:4},()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return (state>>>16)%4;});
        let orig=0,l=0,h=0,t=0;
        for(const x of a)for(const y of b){orig+=m[x][y];l+=lo[x][y];h+=hi[x][y];t+=cut[x][y];}
        assert(l<=orig&&orig<=h&&h-l===t);mixtures++;
        // Gap of min guarantees is at most max tail for fixed honest mixture.
        const cols=Array.from({length:4},(_,y)=>a.reduce((s,x)=>s+m[x][y],0));
        const lowcols=Array.from({length:4},(_,y)=>a.reduce((s,x)=>s+lo[x][y],0));
        const cutcols=Array.from({length:4},(_,y)=>a.reduce((s,x)=>s+cut[x][y],0));
        assert(Math.min(...cols)-Math.min(...lowcols)<=Math.max(...cutcols));tails++;
        const rows=Array.from({length:64},(_,x)=>b.reduce((s,y)=>s+m[x][y],0));
        const highrows=Array.from({length:64},(_,x)=>b.reduce((s,y)=>s+hi[x][y],0));
        const cutrows=Array.from({length:64},(_,x)=>b.reduce((s,y)=>s+cut[x][y],0));
        assert(Math.max(...highrows)-Math.max(...rows)<=Math.max(...cutrows));tails++;
      }
      cases++;
    }
  }
  return {cases,pairs,compression,bracket,mixtures,tails,assertions:compression+bracket+mixtures+tails};
}
console.log(JSON.stringify(check(),null,2));
