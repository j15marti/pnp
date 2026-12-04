"use strict";
const check = function check(){
  let state=20261204>>>0;
  function rand(n){state=(Math.imul(1664525,state)+1013904223)>>>0;return state%n;}
  function par(a){let s=0;while(a){s^=1;a&=a-1;}return s;}
  function inF(F,z){return F.every(([a,b])=>par(a&z)===b);}
  function points(F,d){return Array.from({length:1<<d},(_,i)=>i).filter(z=>inF(F,z));}
  function drop(x,p){return (x&((1<<p)-1))|((x>>(p+1))<<p);}
  function insert(x,p){return (x&((1<<p)-1))|((x>>p)<<(p+1));}
  function ok(b,msg){if(!b)throw Error(msg);}
  let trials=0, existential=0, universal=0, lifts=0, forestChecks=0, stuck=0;
  for(let trial=0;trial<2400;trial++){
    const d=1+rand(7), v=1+rand((1<<d)-1), p=Math.clz32(v&-v)^31;
    // Independent set implementation: compute quotient images of translated intersections.
    const F=Array.from({length:1+rand(8)},()=>Array.from({length:1+rand(4)},()=>[1+rand((1<<d)-1),rand(2)]));
    const B=F.map(f=>new Set(points(f,d))).filter(s=>s.size);
    const hit=B.map(s=>[...s].some(z=>!s.has(z^v)));
    const proj=z=>drop((z>>p&1)?z^v:z,p);
    const U=B.map(s=>new Set([...s].map(proj)));
    const E=B.map((s,i)=>hit[i]?null:U[i]).filter(Boolean);
    for(let i=0;i<B.length;i++)if(hit[i])for(let j=i+1;j<B.length;j++)if(hit[j]){
      const C=new Set([...B[i]].filter(z=>B[j].has(z^v)).map(proj));
      if(C.size)E.push(C);
    }
    const safe=z=>B.every(s=>!s.has(z));
    for(let y=0;y<1<<(d-1);y++){
      const a=insert(y,p), b=a^v, e=E.every(s=>!s.has(y)), u=U.every(s=>!s.has(y));
      ok(e===(safe(a)||safe(b)),'existential projection');
      ok(u===(safe(a)&&safe(b)),'universal projection');
      if(e){ok(safe(a)||safe(b),'reconstruction');lifts++;}
      existential++;universal++;
    }
    const t=hit.filter(Boolean).length;
    if(t<=3)ok(E.length<=B.length,'nonincreasing count');
    // Any path is a forest; pointwise potential equals number of connected violated runs.
    for(let z=0;z<1<<d;z++){
      let q=B.reduce((a,s)=>a+Number(s.has(z)),0);
      for(let i=1;i<B.length;i++)q-=Number(B[i-1].has(z)&&B[i].has(z));
      ok(q>=Number(!safe(z))&&(q===0)===safe(z),'forest potential');forestChecks++;
    }
    trials++;
  }
  for(const [n,edges,truth] of [[4,Array.from({length:4},(_,i)=>Array.from({length:i},(_,j)=>[i,j])).flat(),false],[6,Array.from({length:3},(_,i)=>Array.from({length:3},(_,j)=>[i,j+3])).flat(),true]]){
    let sat=false,min=Infinity;
    const c=(z,i)=>(z>>(2*i))&3;
    for(let z=0;z<1<<(2*n);z++){
      if(Array.from({length:n},(_,i)=>c(z,i)).every(Boolean)&&edges.every(([u,v])=>c(z,u)!==c(z,v)))sat=true;
      if(z){let t=Array.from({length:n},(_,i)=>Number(c(z,i)!==0)).reduce((a,b)=>a+b,0)+edges.filter(([u,v])=>c(z,u)!==c(z,v)).length;min=Math.min(min,t);}
    }
    ok(sat===truth&&min>=4,'stuck color controls');stuck++;
  }
  return {trials,existential,universal,lifts,forestChecks,stuck,discrepancies:0};
};
console.log(JSON.stringify(check(),null,2));
