"use strict";
function run(){
  let state=20261203>>>0;
  const rnd=n=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return Math.floor(state/4294967296*n)};
  const assert=(b,m)=>{if(!b)throw Error(m)};
  const tick=(meter,n=1)=>{if(meter){meter.work+=n;if(meter.work>meter.cap)throw Error("CAP")}};
  const lit=(l,a)=>l>0?!!a[l]:!a[-l];
  function match(F,n,meter){
    const adj=F.map(c=>{tick(meter,c.length+1);return c.filter(l=>Math.abs(l)<=n).map(Math.abs)});
    const owner=Array(n+1).fill(-1), cm=Array(F.length).fill(-1);
    tick(meter,n+F.length);
    function aug(i,seen){
      tick(meter);
      for(const v of adj[i]){
        tick(meter);
        if(seen.has(v))continue;
        seen.add(v);
        if(owner[v]<0||aug(owner[v],seen)){owner[v]=i;cm[i]=v;return true}
      }return false
    }
    for(let i=0;i<F.length;i++)aug(i,new Set());
    const roots=cm.map((v,i)=>v<0?i:-1).filter(i=>i>=0);
    tick(meter,F.length);
    return {adj,owner,cm,roots}
  }
  function reachable(M,R,cut,meter){
    const seen=new Set(R), q=R.slice();
    tick(meter,R.length);
    for(let j=0;j<q.length;j++){
      tick(meter);
      for(const v of M.adj[q[j]]){
        tick(meter);
        const w=M.owner[v];
        if(w>=0&&!cut.has(w)&&!seen.has(w)){seen.add(w);q.push(w)}
      }
    }
    return [...seen].sort((a,b)=>a-b)
  }
  function* choose(a,k,i=0,p=[]){
    if(k===0){yield p;return}
    for(let j=i;j<=a.length-k;j++)yield* choose(a,k-1,j+1,[...p,a[j]])
  }
  function privateSat(F,n){
    for(let i=0;i<2**n;i++){const a=Array.from({length:n+1},(_,j)=>j?((i>>(j-1))&1):0);
      if(F.every(c=>c.some(l=>lit(l,a))))return true}
    return false
  }
  function project(F,n,M,test,meter){
    const d=M.roots.length, matched=M.cm.map((v,i)=>v>=0?i:-1).filter(i=>i>=0), out=[], seen=new Set();
    let candidates=0;
    for(let mask=1;mask<2**d;mask++){
      const R=M.roots.filter((_,i)=>(mask>>i)&1);
      for(let k=0;k<R.length;k++)for(const cut of choose(matched,k)){
        tick(meter);
        const U=reachable(M,R,new Set(cut),meter), key=U.join(",");
        if(seen.has(key))continue;seen.add(key);candidates++;
        const A=U.map(i=>{tick(meter,F[i].length+1);return F[i].filter(l=>Math.abs(l)<=n)});
        if(!test(A,n,meter)){
          const clause=[...new Set(U.flatMap(i=>{tick(meter,F[i].length);return F[i].filter(l=>Math.abs(l)>n)}))];
          out.push({clause,U})
        }
      }
    }
    return {out,candidates}
  }
  function energy(F,w,n,h,mask){
    let best=Infinity;
    for(let v=0;v<2**n;v++){
      const a=[0,...Array.from({length:n},(_,i)=>(v>>i)&1),...Array.from({length:h},(_,i)=>(mask>>i)&1)];
      const e=F.reduce((s,c,i)=>s+(c.some(l=>lit(l,a))?0:w[i]),0);
      best=Math.min(best,e)
    }return best
  }
  let trials=0, comparisons=0, weighted=0, candidates=0, dc=[0,0,0,0], maxClauses=[0,0,0,0];
  for(let t=0;t<1200;t++){
    const n=1+rnd(6),h=3,m=1+rnd(9), F=[];
    for(let i=0;i<m;i++){
      const vars=new Set(),len=1+rnd(3);
      while(vars.size<len)vars.add(1+rnd(n+h));
      F.push([...vars].map(v=>rnd(2)?v:-v))
    }
    const w=F.map(()=>1+rnd(9)), M=match(F,n),d=M.roots.length;
    if(d>3)continue;
    const P=project(F,n,M,privateSat);trials++;dc[d]++;candidates+=P.candidates;maxClauses[d]=Math.max(maxClauses[d],P.out.length);
    for(let b=0;b<2**h;b++){
      const a=[0,...Array(n).fill(0),...Array.from({length:h},(_,i)=>(b>>i)&1)];
      const e=energy(F,w,n,h,b), violated=P.out.filter(x=>!x.clause.some(l=>lit(l,a)));
      assert((e===0)===(violated.length===0),"projection");
      comparisons++;
      if(d<=1){const pred=violated.length?Math.min(...violated[0].U.map(i=>w[i])):0;assert(e===pred,"weighted");weighted++}
    }
  }
  // Horn least model. Charges clause scans and assignment updates.
  function horn(F,n,meter){
    const a=Array(n+1).fill(false);tick(meter,n+1);
    let change=true;
    while(change){change=false;for(const c of F){
      tick(meter,c.length+1);
      const pos=c.filter(x=>x>0);
      assert(pos.length<=1,"not Horn");
      if(c.some(l=>l<0&&!a[-l]))continue;
      if(!pos.length)return false;
      if(!a[pos[0]]){a[pos[0]]=true;change=true;tick(meter)}
    }}return true
  }
  // Brick-wall honeycomb BFS, then join leaves by a binary Horn aggregation.
  function source(radius){
    const pts=[[0,0]], ids=new Map([["0,0",1]]),depth=[0], children=[[]],F=[[1]];
    for(let i=0;i<pts.length;i++){
      const [x,y]=pts[i];if(depth[i]>=radius)continue;
      const nei=[[x-1,y],[x+1,y],[x,y+(((x+y)&1)?-1:1)]];
      for(const p of nei){const k=p.join(",");if(ids.has(k))continue;
        const v=pts.length+1;ids.set(k,v);pts.push(p);depth.push(depth[i]+1);children.push([]);children[i].push(v);F.push([-(i+1),v])}
    }
    let frontier=children.map((c,i)=>c.length?0:i+1).filter(Boolean), n=pts.length;
    while(frontier.length>1){const next=[];for(let i=0;i<frontier.length;i+=2){if(i+1===frontier.length){next.push(frontier[i]);continue}const v=++n;F.push([-frontier[i],-frontier[i+1],v]);next.push(v)}frontier=next}
    F.push([-frontier[0]]);
    let h=0;const G=F.map(c=>{const out=c.slice();while(out.length<3)out.push(n+(++h));return out});
    return {F:G,n,h,cells:pts.length}
  }
  const budget=1000000, benchmarks=[];
  for(const radius of [1,2,3,5,8,12,20]){
    const {F,n,h,cells}=source(radius);
    const cap={work:0,cap:budget};
    let projected="CAP", clauseLength=null;
    try{const M=match(F,n,cap);assert(M.roots.length===1,"deficiency");const P=project(F,n,M,horn,cap);assert(P.out.length===1,"one clause");clauseLength=P.out[0].clause.length;assert(clauseLength===h,"boundary");projected="complete"}catch(e){if(e.message!=="CAP")throw e}
    const base={work:0,cap:budget};let rows=0, table="CAP";
    try{
      const bits=Array(h).fill(0);tick(base,h);
      const bank=[];
      while(true){
        tick(base,h+1);
        const A=[];
        for(const c of F){tick(base,c.length+1);if(!c.some(l=>l>n&&bits[l-n-1]))A.push(c.filter(l=>Math.abs(l)<=n))}
        const sat=horn(A,n,base);if(sat){bank.push(bits.slice());tick(base,h+1)}
        rows++;let j=0;while(j<h&&bits[j]){bits[j++]=0;tick(base)}if(j===h){table="complete";break}bits[j]=1;tick(base)
      }
      assert(bank.length===2**h-1,"table")
    }catch(e){if(e.message!=="CAP")throw e}
    benchmarks.push({radius,cells,clauses:F.length,private:n,h,projected,clauseLength,projectionWork:cap.work,table,tableWork:base.work,rows})
  }
  return {trials,comparisons,weighted,candidates,dc,maxClauses,benchmarks,budget,discrepancies:0}
}
console.log(JSON.stringify(run(),null,2));
