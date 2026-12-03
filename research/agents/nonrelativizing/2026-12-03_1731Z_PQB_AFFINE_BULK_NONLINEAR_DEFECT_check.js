"use strict";
// Independent finite test using tracked Gaussian-elimination quotient lifts.
function main() {
  let seed=20261203;
  function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;}
  const range=n=>Array.from({length:n},(_,i)=>i);
  function span(xs){let a=new Set([0]);for(const x of xs)for(const y of [...a])a.add(x^y);return [...a];}
  const pivot=x=>31-Math.clz32(x);
  function basis(xs){const B=[];for(let x of xs){for(const b of B)if(x>>pivot(b)&1)x^=b;if(x){B.push(x);B.sort((a,b)=>pivot(b)-pivot(a));}}return B;}
  function rem(x,B){for(const b of B)if(x>>pivot(b)&1)x^=b;return x;}
  function quotient(D,H){const B=basis(H), Q=[];for(let y of D){let x=rem(y,B);for(const row of Q)if(x>>pivot(row.x)&1){x^=row.x;y^=row.y;}if(x){Q.push({x,y});Q.sort((a,b)=>pivot(b.x)-pivot(a.x));}}
    const lifts=range(1<<Q.length).map(i=>Q.reduce((y,row,j)=>i>>j&1?y^row.y:y,0));
    function enc(x){x=rem(x,B);let v=0;for(let j=0;j<Q.length;j++)if(x>>pivot(Q[j].x)&1){x^=Q[j].x;v^=1<<j;}if(x)throw Error("outside quotient");return v;}
    return {lifts,enc};
  }
  function expand(b,H,E){const W=new Set();for(const h of span(H))for(const e of E)W.add(b^h^e);return W;}
  function step(r,D,b,H,E,a,L,F,ex){const Hn=basis([...H,...L]), old=quotient(D,H), neu=quotient(D,Hn);if(neu.lifts.length>old.lifts.length)throw Error("rank increased");
    const finish=(E,bn=b^a)=>({b:bn,H:Hn,E,old:old.lifts.length,neu:neu.lifts.length});
    if(!E.length)return finish([]);
    if(!ex&&L.some(l=>rem(l,basis([...H,...D]))))return finish([]);
    const marks=new Set(E.map(old.enc)), w=range(neu.lifts.length).map(()=>!ex);
    for(let i=0;i<old.lifts.length;i++){let k=neu.enc(old.lifts[i]);w[k]=ex?w[k]||marks.has(i):w[k]&&marks.has(i);}
    const f0=F[0], G=F.map(x=>x^f0), HB=basis([...Hn,...D]);
    if(G.some(x=>rem(x,HB))){if(ex)throw Error("promise");return finish([],b^a^f0);}
    const support=[...new Set(G.map(neu.enc))];
    const next=neu.lifts.filter((_,i)=>ex?support.some(z=>w[i^z]):support.every(z=>w[i^z]));
    return finish(next,b^a^f0);
  }
  let games=0, entries=0, strict=0;
  function check(r,D,H,b,E,blocks){let W=expand(b,H,E);for(const {a,L,F,ex} of blocks){const A=span(L).flatMap(l=>F.map(f=>a^l^f));W=new Set(range(1<<r).filter(c=>ex?A.some(x=>W.has(c^x)):A.every(x=>W.has(c^x))));const z=step(r,D,b,H,E,a,L,F,ex);if(z.neu<z.old)strict++;({b,H,E}=z);const C=expand(b,H,E);for(const c of range(1<<r)){entries++;if(W.has(c)!==C.has(c))throw Error("mismatch");}}games++;}
  const spaces=[[],[1],[2],[3],[1,2]], subsets=[[0],[1],[0,1]];
  for(const H of spaces)for(const L of spaces)for(let b=0;b<4;b++)for(let a=0;a<4;a++)for(const E of subsets)for(const F of subsets)for(const ex of [false,true])check(2,[1],H,b,E,[{a,L,F,ex}]);
  // Random calls use non-power-of-two draws to avoid LCG low-bit correlations.
  function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n);}
  for(let t=0;t<2000;t++){const r=1+rnd(7), V=range(1<<r), vec=k=>range(k).map(()=>rnd(1<<r)), D=vec(rnd(Math.min(r,4)+1)), DS=span(D);
    let H=vec(rnd(r+1)), b=rnd(1<<r), E=DS.filter(()=>rnd(2));
    const blocks=[];
    for(let j=0;j<1+rnd(7);j++){const ex=!!rnd(2),L=vec(rnd(r+1)), U=ex?span([...H,...L,...D]):rnd(2)?DS:V;let F=U.filter(()=>rnd(2));if(!F.length)F=[U[rnd(U.length)]];blocks.push({a:rnd(1<<r),L,F,ex});H=basis([...H,...L]);}
    // reconstruct from an initial subspace included in all computed existential envelopes:
    // use full supplied starting H via separate generation below instead.
    // Instead regenerate guaranteed valid existential supports in D for this run.
    const H0=vec(rnd(r+1));for(const B of blocks)if(B.ex){B.F=DS.filter(()=>rnd(2));if(!B.F.length)B.F=[0];}
    check(r,D,H0,b,E,blocks);
  }
  check(3,[1],[],0,[0,1],[{a:0,L:[2],F:[0,2],ex:true},{a:1,L:[4],F:[0,4],ex:true}]);
  return {games,entries,strict,discrepancies:0};
}
console.log(main());
