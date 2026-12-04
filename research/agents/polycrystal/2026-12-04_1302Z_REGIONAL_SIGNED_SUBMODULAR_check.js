'use strict';
function check(){
  const ok=(x,m)=>{if(!x)throw Error(m)};
  let seed=934247;
  const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
  let stats={fixtures:0,sign_tests:0,pattern_trials:0,orientation_checks:0,aggregate_formulas:0,aggregate_squares:0,failures:0};
  const bit=(x,i)=>(x>>i)&1;
  const val=(x,i,n)=>i===n?1:i===n+1?0:bit(x,i);
  const cross=(x,E,n)=>+E.some(([u,v])=>val(x,u,n)&&!val(x,v,n));
  const closed=(x,H,n)=>!cross(x,H,n);
  function flags(n,H,E,i,j){
    let signs=0;
    const cs=[[0,0],[1,0],[0,1],[1,1]];
    const subst=(v,c)=>v===n? -1:v===n+1?-2:v===i?(cs[c][0]?-1:-2):v===j?(cs[c][1]?-1:-2):v;
    function feasible(imp,pins){
      const A=Array.from({length:n},()=>[]),one=[],zero=new Set();
      let bad=false;
      function pin(v,b){if(v<0){if((v===-1?1:0)!==b)bad=true;}else if(b)one.push(v);else zero.add(v);}
      for(const [u,v] of imp){
        if(u===-2||v===-1)continue;
        if(u===-1)pin(v,1);else if(v===-2)pin(u,0);else A[u].push(v);
      }
      for(const [v,b] of pins)pin(v,b);
      if(bad)return false;
      let seen=new Set(one);
      for(let a=0;a<one.length;a++){let u=one[a];if(zero.has(u))return false;for(let v of A[u])if(!seen.has(v)){seen.add(v);one.push(v)}}
      return true;
    }
    for(let pat=0;pat<16;pat++){
      const delta=bit(pat,0)+bit(pat,3)-bit(pat,1)-bit(pat,2);
      if(!delta||((delta>0?1:2)&signs))continue;
      const imp=[],active=[];
      for(let c=0;c<4;c++){
        for(let [u,v] of H)imp.push([subst(u,c),subst(v,c)]);
        if(bit(pat,c))active.push(c);else for(let [u,v] of E)imp.push([subst(u,c),subst(v,c)]);
      }
      if(!feasible(imp,[]))continue;
      function dfs(k,pins){
        if(k===active.length){stats.pattern_trials++;return feasible(imp,pins)}
        const c=active[k];
        for(let [u,v] of E)if(dfs(k+1,pins.concat([[subst(u,c),1],[subst(v,c),0]])))return true;
        return false;
      }
      if(dfs(0,[]))signs|=delta>0?1:2;
    }
    return signs;
  }
  function bruteFlags(n,H,fun,i,j){
    let out=0;
    for(let a=0;a<1<<n;a++)if(!bit(a,i)&&!bit(a,j)){
      const c=[a,a|(1<<i),a|(1<<j),a|(1<<i)|(1<<j)];
      if(c.every(x=>closed(x,H,n))){
        const q=c.map(fun),d=q[0]+q[3]-q[1]-q[2];
        if(d)out|=d>0?1:2;
      }
    }
    return out;
  }
  function constraints(n,H,Es){
    let eq=H.map(([i,j])=>[i,j,0]);
    for(let E of Es)for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
      let s=flags(n,H,E,i,j);stats.sign_tests++;
      ok(s===bruteFlags(n,H,x=>cross(x,E,n),i,j),"sign acquisition");
      if(s&1)eq.push([i,j,1]);if(s&2)eq.push([i,j,0]);
    }
    return eq;
  }
  for(let f=0;f<240;f++){
    const n=2+rnd(4),H=[],Es=[];
    for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(rnd(4)===0)H.push([i,j]);
    for(let g=0;g<1+rnd(4);g++){
      let E=[];for(let j=0;j<1+rnd(5);j++){let u=rnd(n+2),v=rnd(n+2);if(u!==v)E.push([u,v])}Es.push(E);
    }
    const eq=constraints(n,H,Es);
    const C=Array.from({length:1<<n},(_,x)=>x).filter(x=>closed(x,H,n));
    for(let r=0;r<1<<n;r++){
      let expected=eq.every(([i,j,p])=>(bit(r,i)^bit(r,j))===p);
      let actual=true;
      for(let a of C)for(let b of C){
        const lo=((a^r)&(b^r))^r,hi=((a^r)|(b^r))^r;
        if(!closed(lo,H,n)||!closed(hi,H,n)||Es.some(E=>cross(a,E,n)+cross(b,E,n)<cross(lo,E,n)+cross(hi,E,n)))actual=false;
      }
      ok(actual===expected,"signed lattice admission");stats.orientation_checks++;
    }
    stats.fixtures++;
  }
  // All subsets of eight proper clauses on x0,x1,x2.  Literal encoded as [variable, value making it true].
  for(let mask=0;mask<256;mask++){
    const n=6,a=3,b=4,w=5, phi=[];
    for(let j=0;j<8;j++)if(bit(mask,j))phi.push([0,1,2].map(i=>[i,bit(j,i)]));
    const isTrue=(C,x)=>C.some(([i,v])=>bit(x,i)===v);
    let F=[[[a,1],[b,0]],...phi.map(C=>[[a,1],[b,1],...C]),[[a,1],[b,1],[w,1]],[[a,1],[b,1],[w,1]]];
    let counts=new Map();
    for(let C of F)for(let i=0;i<C.length;i++)for(let j=i+1;j<C.length;j++){
      let x=C[i][0],y=C[j][0];if(x>y)[x,y]=[y,x];if(x===a&&y===b)continue;
      let k=x*n+y;counts.set(k,(counts.get(k)||0)+1);
    }
    for(let [k,c] of counts)for(let z=0;z<c;z++)F.push([[Math.floor(k/n),1],[k%n,1]]);
    const f=x=>F.reduce((s,C)=>s+(isTrue(C,x)?1:0),0);
    let eq=[];
    for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
      let sig=bruteFlags(n,[],f,i,j);stats.aggregate_squares+=1<<(n-2);
      if(sig&1)eq.push([i,j,1]);if(sig&2)eq.push([i,j,0]);
      if(i!==a||j!==b)ok(!(sig&1),"compensation");
    }
    const sat=Array.from({length:8},(_,x)=>x).some(x=>phi.every(C=>isTrue(C,x)));
    let admitted=Array.from({length:1<<n},(_,r)=>r).some(r=>eq.every(([i,j,p])=>(bit(r,i)^bit(r,j))===p));
    ok(admitted===!sat,"aggregate signed reduction");
    stats.aggregate_formulas++;
  }
  return stats;
}
console.log(JSON.stringify(check(),null,2));
