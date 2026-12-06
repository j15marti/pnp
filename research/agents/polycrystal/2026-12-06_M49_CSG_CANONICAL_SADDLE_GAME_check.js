"use strict";
function main(){
  const stats={sets_masks:0,pairs:0,strategies_checked:0,winning_no_strategies:0,range_one:0,idempotent_controls:0,fixed_point_equations:0,oracle_optima:0,cache_controls:0,orbit_steps:0};
  function check(x,msg){if(!x)throw Error(msg)}
  function par(x){let p=0;while(x){p^=x&1;x>>>=1}return p}
  function r(V,a,b,z){if(!V[b])return 1;if(!V[a])return 0;if(a!==b)return +(a>b);return par(a&z)}
  for(let k=1;k<=3;k++){
    const d=1<<k;
    for(let S=1;S<(1<<d);S++){
      const V=Array.from({length:d},(_,i)=>(S>>i)&1),w=V.lastIndexOf(1);
      for(let z=0;z<d;z++){
        const winA=[],winB=[];
        for(let a=0;a<d;a++){if(V.every((_,b)=>r(V,a,b,z)))winA.push(a)}
        for(let b=0;b<d;b++){if(V.every((_,a)=>!r(V,a,b,z)))winB.push(b)}
        check(JSON.stringify(winA)==JSON.stringify(par(w&z)?[w]:[]),"YES constant");
        check(JSON.stringify(winB)==JSON.stringify(par(w&z)?[]:[w]),"NO constant");
        stats.sets_masks++;stats.pairs+=2*d*d;
        if(k<=2&&!par(w&z)){
          for(let code=0;code<d**d;code++){
            let c=code;const B=Array.from({length:d},()=>{let b=c%d;c=Math.floor(c/d);return b});stats.strategies_checked++;
            if(B.some((b,a)=>r(V,a,b,z)))continue;
            stats.winning_no_strategies++;
            check(B[w]===w&&B.every(b=>V[b])&&Math.max(...B)===w,"image maximum");
            if(new Set(B).size===1){check(B.every(b=>b===w),"range one");stats.range_one++}
          }
        }
      }
    }
  }
  // Every Boolean truth table on 3 bits; feasible pairs (F(x),x).
  for(let tt=0;tt<256;tt++){
    const F=x=>(tt>>x)&1;
    const B=a=>8*F(a&7)+(a&7);
    const V=Array.from({length:16},(_,a)=>+(B(a)===a));
    const w=V.lastIndexOf(1);
    check((w>>3)===+(tt!==0),"SAT image bit");
    for(let a=0;a<16;a++){
      check(B(B(a))===B(a)&&!r(V,a,B(a),0),"idempotent winning retraction");
      check((B(a)^a)===0?V[a]===1:V[a]===0,"Boolean fixed point");
      stats.fixed_point_equations++;
    }
    stats.idempotent_controls++;
  }
  // Exact black-box DP: a nonzero input t is hidden, query a gives a iff a=t.
  for(let M=1;M<=9;M++){
    const memo=new Map();
    function best(S,q){
      const key=S+":"+q;if(memo.has(key))return memo.get(key);
      const n=parCount(S);let v=n?1:0;
      if(q>0)for(let i=0;i<M;i++)if((S>>i)&1)v=Math.max(v,1+best(S^(1<<i),q-1));
      memo.set(key,v);return v;
    }
    function parCount(x){let n=0;while(x){x&=x-1;n++}return n}
    for(let S=1;S<(1<<M);S++)for(let q=0;q<=M;q++){
      check(best(S,q)===Math.min(parCount(S),q+1),"opaque exact capacity");stats.oracle_optima++;
    }
    for(let S=0;S<(1<<M);S++)for(let q=0;q<=M;q++){
      const a=parCount(S),b=M-a;
      const actual=best(S,q)+best(((1<<M)-1)^S,q);
      check(actual===Math.min(a,q+1)+Math.min(b,q+1)&&actual<=Math.min(M,2*(q+1)),"cache partition capacity");stats.cache_controls++;
    }
  }
  // Saturating successor is a valid NO policy for a nonzero even-weight mask.
  for(let k=2;k<=12;k++){
    const d=1<<k,V=Array(d).fill(1),w=d-1,z=3,B=a=>Math.min(a+1,w);
    let a=0;
    while(a!==w){check(!r(V,a,B(a),z),"successor wins");a=B(a);stats.orbit_steps++}
    check(!r(V,w,B(w),z),"terminal wins");
  }
  return stats;
}
console.log(JSON.stringify(main(),null,2));
