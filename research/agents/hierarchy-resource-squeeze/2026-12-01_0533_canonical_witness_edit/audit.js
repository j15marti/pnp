'use strict';
// Independent exact finite replay audit of CWEC-1. Node.js: node audit.js
function audit(){
  const W=[0,1,2,3], pop=x=>(x&1)+((x>>1)&1), dist=(w,p)=>pop(w^p), sat=(q,w)=>!!(q&(1<<w));
  const better=(u,w,p)=>dist(u,p)<dist(w,p)||(dist(u,p)===dist(w,p)&&u<w);
  const query=(seed,t,s)=>((seed>>(4*(t%2)))+3*t+5*s)&15;
  const advance=(s,a)=>((s<<1)|a)&7;
  const FAIL=-1, counts={cases:0,transcripts:0,accepted:0,overflows:0,polarityChecks:0};
  function truth(seed,cap,start){
    let s=start,p=0,c=cap;const cache=new Map();
    for(let t=0;t<4;t++){
      const q=query(seed,t,s);
      if(cache.has(q)){s=advance(s,cache.get(q));continue;}
      const sol=W.filter(w=>sat(q,w));
      if(!sol.length){cache.set(q,0);s=advance(s,0);continue;}
      const best=sol.reduce((w,u)=>better(u,w,p)?u:w);
      const d=dist(best,p);if(d>c)return FAIL;
      c-=d;p=best;cache.set(q,1);s=advance(s,1);
    }return s;
  }
  function valid(recs){
    for(const [q,p,c,type,w] of recs){
      if(type===0){if(W.some(u=>sat(q,u)))return false;}
      else if(type===1){if(!sat(q,w)||dist(w,p)>c||W.some(u=>sat(q,u)&&better(u,w,p)))return false;}
      else if(!sat(q,w)||W.some(u=>sat(q,u)&&dist(u,p)<=c))return false;
    }return true;
  }
  for(let seed=0;seed<256;seed++)for(let cap=0;cap<5;cap++)for(const start of [0,1,3]){
    const correct=truth(seed,cap,start), endpoints=new Set();
    function finish(ep,recs){
      counts.transcripts++;if(valid(recs)){counts.accepted++;endpoints.add(ep);}
    }
    function walk(t,s,p,c,cache,recs){
      if(t===4){finish(s,recs);return;}
      const q=query(seed,t,s);
      if(cache.has(q)){walk(t+1,advance(s,cache.get(q)),p,c,cache,recs);return;}
      const cn=new Map(cache);cn.set(q,0);
      walk(t+1,advance(s,0),p,c,cn,[...recs,[q,p,c,0,0]]);
      const cy=new Map(cache);cy.set(q,1);
      for(const w of W){
        const d=dist(w,p);if(d<=c)walk(t+1,advance(s,1),w,c-d,cy,[...recs,[q,p,c,1,w]]);
        finish(FAIL,[...recs,[q,p,c,2,w]]);
      }
    }
    walk(0,start,0,cap,new Map(),[]);
    if(endpoints.size!==1||!endpoints.has(correct))throw new Error("wrong endpoint");
    counts.cases++;if(correct===FAIL)counts.overflows++;
    for(let ep=-1;ep<8;ep++){
      if(endpoints.has(ep)!==(ep===correct)||[...endpoints].some(e=>e!==ep)!==(ep!==correct))throw new Error("polarity");
      counts.polarityChecks+=2;
    }
  }
  return counts;
}
console.log(JSON.stringify(audit(),null,2));
