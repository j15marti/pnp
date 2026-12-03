'use strict';
function check(){
const bit=(f,u)=>(f>>u)&1;
const assert=(v,msg)=>{if(!v)throw Error(msg)};
let models=0,contexts=0,trueContexts=0,assignments=0,banks=0,rootControls=0,unsafeCount=0;
function test(clauses,n){
  const L=(a,u,v)=>clauses[a].some(([j,b])=>j===u&&b===v);
  const satFs=[];
  for(let f=0;f<(1<<n);f++){
    const sat=clauses.every(c=>c.some(([j,b])=>bit(f,j)===b));
    const hit=clauses.every((_,a)=>Array.from({length:n},(_,u)=>u).some(u=>L(a,u,bit(f,u))));
    assert(sat===hit,"strategy equivalence");assignments++;
    if(sat)satFs.push(f);
  }
  let unsafe=false;
  for(let H=0;H<(1<<(2*n));H++){
    const allowed=(u,v)=>((H>>(2*u+v))&1)!==0;
    const core=Array.from({length:n},(_,u)=>u).every(u=>allowed(u,0)||allowed(u,1));
    const combined=clauses.some((_,a)=>Array.from({length:n},(_,u)=>u).every(u=>[0,1].some(v=>allowed(u,v)&&!L(a,u,v))));
    assert(!combined||core,"deletion direction");contexts++;
    if(core){trueContexts++; if(!combined){
      unsafe=true;
      let f=0;for(let u=0;u<n;u++)if(!allowed(u,0))f|=1<<u;
      assert(satFs.includes(f),"context extraction");
    }}
  }
  assert(unsafe===(satFs.length>0),"all contexts");
  for(const f of satFs){
    assert(!clauses.some((_,a)=>Array.from({length:n},(_,u)=>u).every(u=>!L(a,u,bit(f,u)))),"pinned context");
  }
  // Independent exhaustive path-row search with consistency, not f enumeration.
  const map=new Array(n).fill(-1);
  function rec(a){if(a===clauses.length)return true;
    for(let u=0;u<n;u++)for(let v=0;v<2;v++)if(L(a,u,v)&&(map[u]===-1||map[u]===v)){
      const old=map[u];map[u]=v;const yes=rec(a+1);map[u]=old;if(yes)return true;
    }return false;
  }
  assert(rec(0)===unsafe,"consistent path bank");banks++;
  if(clauses.every(c=>!c.some(([u,b])=>c.some(([v,d])=>u===v&&b!==d)))){
    const root=clauses.some((_,a)=>Array.from({length:n},(_,u)=>u).every(u=>!L(a,u,0)||!L(a,u,1)));
    assert(root,"H=1 non-tautology control");rootControls++;
  }
  if(unsafe)unsafeCount++;models++;
}
let cs=[];
for(let x=0;x<4;x++)for(let y=0;y<4;y++)for(let z=0;z<4;z++)cs.push([x,y,z].map(i=>[i>>1,i&1]));
for(const a of cs)for(const b of cs)test([a,b],2);
let seed=71329;
function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n;}
for(let j=0;j<500;j++)test(Array.from({length:4},()=>Array.from({length:3},()=>[rand(4),rand(2)])),4);
const result={models,contexts,trueContexts,assignments,banks,rootControls,unsafeCount,assertionFailures:0};
return result;
}
console.log(JSON.stringify(check(),null,2));
