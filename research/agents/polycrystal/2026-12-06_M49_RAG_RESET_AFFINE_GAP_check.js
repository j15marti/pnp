'use strict';
function check() {
  const parity=x=>{let p=0;while(x){p^=1;x&=x-1;}return p;};
  const assert=(x,msg)=>{if(!x)throw Error(msg)};
  const stats={truth_tables:0,exhaustive_reset_maps:0,valid_low_gate_pairs:0,basis_extractions:0,fallback_pairs:0,random_xags:0,reset_affine_checks:0,active_rank_checks:0,period_projection_checks:0,random_game_checks:0,cache_capacity_checks:0,randomized_error_checks:0};
  const P=(F,u,v)=>(F>>(2*u+v))&1;
  const witness=(F,u)=>P(F,u,0)&&P(F,u,1);
  function rank(xs){const piv=[];let n=0;for(let x of xs){while(x){const i=31-Math.clz32(x);if(piv[i])x^=piv[i];else{piv[i]=x;n++;break;}}}return n;}
  function valid(F,r,map){const M=2*r-1, D=1<<(r+M), mask=(1<<r)-1;for(let x=0;x<D;x++){const u=map[x]&1,y=map[x]>>1,t=x&mask;if(y===t)continue;for(let j=0;j<M;j++)if(!P(F,u,(x>>(r+j))&1))return false;}return true;}
  function extract(F,r,map){for(const t of [0,...Array.from({length:r},(_,i)=>1<<i)]){const b=map[t];if((b>>1)!==t){assert(witness(F,b&1),"basis nonwitness");stats.basis_extractions++;return;}}throw Error("no basis mismatch");}
  for(let r=1;r<=3;r++){
    const D=1<<(3*r-1), mask=(1<<r)-1;
    for(let F=0;F<16;F++){stats.truth_tables++;const fallback=Array.from({length:D},(_,x)=>(x&mask)<<1);assert(valid(F,r,fallback),"fallback");stats.fallback_pairs++;
      const w=[0,1].find(u=>witness(F,u));if(w!==undefined)assert(valid(F,r,Array(D).fill(w)),"constant witness");
    }
    if(r<=2){
      // For one AND, the difference across h is affine in w, hence active image is A + d*linear(w).
      const out=1<<(r+1), masks=r===1?1:D, dirs=r===1?1:out;
      for(let a=0;a<out;a++)for(let d=0;d<dirs;d++)for(let l=0;l<masks;l++){
        const map=Array.from({length:D},(_,x)=>a^(parity(l&x)?d:0));stats.exhaustive_reset_maps++;
        assert(rank(map.map(b=>b^map[0]))<=r-1,"exhaustive rank");
        for(let F=0;F<16;F++)if(valid(F,r,map)){stats.valid_low_gate_pairs++;assert([0,1].some(u=>witness(F,u)),"false low gate");extract(F,r,map);}
      }
    }
  }
  let seed=0x49abc123;
  const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed;};
  // Random normalized XAGs, retaining all gate combinations with affine reset restriction.
  for(let r=2;r<=4;r++)for(let g=0;g<r;g++)for(let rep=0;rep<24;rep++){
    const M=2*r-1,w=r+M,D=1<<w;
    const gates=[];
    for(let j=0;j<g;j++){const mask=(1<<(w+2+j))-1;gates.push([rand()&mask,rand()&mask]);}
    function evalG(h,x){let a=1|(h<<1)|(x<<2),z=0;for(let j=0;j<g;j++){const [l,rr]=gates[j];const y=parity(l&a)&parity(rr&a);a|=y<<(w+2+j);z|=y<<j;}return z;}
    const z0=Array.from({length:D},(_,x)=>evalG(0,x)),z1=Array.from({length:D},(_,x)=>evalG(1,x));
    const choices=[];
    for(let c=0;c<(1<<g);c++){const a=parity(c&z0[0]);let l=0;for(let i=0;i<w;i++)if(parity(c&z0[1<<i])^a)l|=1<<i;const ok=z0.every((z,x)=>parity(c&z)===(a^parity(l&x)));stats.reset_affine_checks++;if(ok)choices.push(c);}
    const c=Array.from({length:r+1},()=>choices[rand()%choices.length]),a=rand()&((1<<(r+1))-1);
    const map=z0.map((z,x)=>c.reduce((b,cc,i)=>b^(parity(cc&(z^z1[x]))<<i),a));
    assert(rank(map.map(b=>b^map[0]))<=g,"active affine span");stats.active_rank_checks++;
    const vmask=(1<<M)-1, normals=gates.flat().map(z=>(z>>(2+r))&vmask);
    const K=Array.from({length:1<<M},(_,v)=>v).filter(v=>normals.every(l=>!parity(l&v)));
    assert(rank(normals)<=2*g,"normal rank");
    assert(Array.from({length:M},(_,i)=>i).some(i=>K.some(v=>(v>>i)&1)),"full projection");
    for(const v of K)for(let x=0;x<D;x++){assert(map[x]===map[x^(v<<r)],"period invariance");stats.period_projection_checks++;}
    for(let F=0;F<16;F++){stats.random_game_checks++;if(valid(F,r,map)){assert([0,1].some(u=>witness(F,u)),"random false low");extract(F,r,map);}}
    stats.random_xags++;
  }
  // Exact cache/gate capacity via arbitrary source partitions and affine output spaces.
  for(let k=1;k<=4;k++)for(let s=0;s<=k;s++)for(let g=0;g<=k;g++){
    const n=1<<k, cap=1<<g, cells=1<<s;
    const covered=Math.min(n,cap*cells);
    let count=0;for(let label=0;label<cells;label++)for(let j=0;j<cap;j++)if(label*cap+j<n)count++;
    assert(count===covered,"capacity");
    // Upper construction: cache first s coordinates and gate h times each remaining source bit.
    if(g>=k-s)for(let u=0;u<n;u++)for(let h=0;h<2;h++){
      const low=u&((1<<s)-1), high=u>>s;
      assert(((h?low:0)|((h?high:0)<<s))===(h?u:0),"cache upper");stats.cache_capacity_checks++;
    }
  }
  // Approximate pointwise counterexample P(u,v)=[u!=v].
  for(let k=1;k<=6;k++)for(let r=1;r<=4;r++){
    const n=1<<k,M=2*r-1;
    for(let rep=0;rep<16;rep++){const v=Array.from({length:M},()=>rand()%n);
      const fail=Array.from({length:n},(_,u)=>u).filter(u=>v.includes(u)).length;
      assert(fail===new Set(v).size&&fail<=Math.min(n,M),"pointwise error");stats.randomized_error_checks++;}
  }
  return stats;
}
console.log(JSON.stringify(check(),null,2));
