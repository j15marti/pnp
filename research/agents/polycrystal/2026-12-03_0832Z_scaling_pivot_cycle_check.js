"use strict";
// Regression only: exhaustive directed cycles and assignments, not a polynomial RST implementation.
function checker(){
  const assert=(a)=>{if(!a)throw Error("discrepancy")};
  let state=71203;
  const rnd=n=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return (state>>>8)%n};
  function match(cs,n,pins){let mate=Array(n).fill(-1);
    function aug(i,seen){for(const [v] of cs[i])if(!pins.has(v)&&!seen.has(v)){seen.add(v);if(mate[v]<0||aug(mate[v],seen)){mate[v]=i;return true}}return false}
    for(let i=0;i<cs.length;i++)aug(i,new Set());
    return mate;
  }
  function optimum(n,cs,w,pins){let best=Infinity;for(let x=0;x<2**n;x++){
    if([...pins].some(([v,b])=>((x>>v)&1)!==b))continue;
    let e=0;cs.forEach((c,i)=>{let l=c.map(([v,s])=>((x>>v)&1)^s);if(l.every(t=>t===l[0]))e+=w[i]});best=Math.min(e,best)
  }return best}
  function region(cs,n,pins){let mate=match(cs,n,pins),matched=new Set(mate.filter(i=>i>=0)),core=new Set(cs.map((_,i)=>i).filter(i=>!matched.has(i))),queue=[...core];
    for(let k=0;k<queue.length;k++)for(const [v] of cs[queue[k]])if(mate[v]>=0&&!core.has(mate[v])){core.add(mate[v]);queue.push(mate[v])}
    return core;
  }
  function admitted(cs,n,pins,R){let p=new Map(pins);cs.forEach((c,i)=>{if(!R.has(i))for(const [v] of c)p.set(v,0)});
    return match(cs.filter((_,i)=>R.has(i)),n,p).filter(i=>i>=0).length===R.size
  }
  function offset(n,cs,w,pins){let mate=match(cs,n,pins);assert(mate.filter(i=>i>=0).length===cs.length);
    let arcs=mate.map((i,v)=>i<0?[]:cs[i].filter(([u])=>u!==v).map(([u,s])=>[u,1^s^cs[i].find(([a])=>a===v)[1]]));
    let reach=arcs.map((_,v)=>{let seen=new Set([v]),q=[v];for(let i=0;i<q.length;i++)for(const [u] of arcs[q[i]])if(!seen.has(u)){seen.add(u);q.push(u)}return seen});
    let done=new Set(),out=0;
    for(let v=0;v<n;v++)if(!done.has(v)){let S=[...reach[v]].filter(u=>reach[u].has(v));S.forEach(u=>done.add(u));
      if(S.some(u=>arcs[u].some(([a])=>!S.includes(a)))||mate[v]<0)continue;
      function has(start,u,p,seen){for(const [a,b] of arcs[u]){if(a===start){if((p^b)===0)return true}else if(!seen.has(a)){seen.add(a);if(has(start,a,p^b,seen))return true;seen.delete(a)}}return false}
      if(!S.some(u=>has(u,u,0,new Set([u]))))out+=Math.min(...S.map(u=>w[mate[u]]))
    }return out;
  }
  let subsets=0,rows=0,whole=0,removed=0,positive=0;
  for(let rep=0;rep<250;rep++){
    let n=3+rnd(5),m=1+rnd(n+2),cs=[],w=[],pins=new Map();
    for(let i=0;i<m;i++){let vs=[];while(vs.length<3){let v=rnd(n);if(!vs.includes(v))vs.push(v)}cs.push(vs.map(v=>[v,rnd(2)]));w.push(rnd(6))}
    if(rep%3===0)pins.set(rnd(n),rnd(2));
    let core=region(cs,n,pins),R=new Set(cs.map((_,i)=>i).filter(i=>!core.has(i)));assert(admitted(cs,n,pins,R));
    for(let mask=0;mask<2**m;mask++){let T=new Set(cs.map((_,i)=>i).filter(i=>(mask>>i)&1));if(admitted(cs,n,pins,T))assert([...T].every(i=>R.has(i)));subsets++}
    let b=[...new Set(cs.flatMap((c,i)=>core.has(i)?c.map(([v])=>v):[]))].filter(v=>!pins.has(v));
    let rc=cs.filter((_,i)=>R.has(i)),rw=w.filter((_,i)=>R.has(i)),cc=cs.filter((_,i)=>core.has(i)),cw=w.filter((_,i)=>core.has(i));
    let p=new Map(pins);b.forEach(v=>p.set(v,0));let off=offset(n,rc,rw,p);if(off>0)positive++;
    for(let z=0;z<2**b.length;z++){b.forEach((v,j)=>p.set(v,(z>>j)&1));assert(optimum(n,rc,rw,p)===off);rows++}
    assert(optimum(n,cs,w,pins)===off+optimum(n,cc,cw,pins));whole++;removed+=R.size;
  }
  return {seed:71203,systems:250,subsets,rows,whole,removed,positive,discrepancies:0};
}
console.log(JSON.stringify(checker()));
