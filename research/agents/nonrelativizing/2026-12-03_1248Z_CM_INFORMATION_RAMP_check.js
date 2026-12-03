'use strict';
function check(){
 let seed=0x348503, rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed}, pick=n=>rand()%n;
 let stats={programs:0,paths:0,layers:0,nontrivial:0,goodStates:0,goodPaths:0,ancestorChecks:0,areaChecks:0};
 const assert=(b,m)=>{if(!b)throw Error(m)};
 function run(n,w,Q,mode){
  const d=2**w, inputs=d**n, trans=[],codes=[],traces=[];
  for(let t=0;t<=Q;t++){trans.push(new Map());codes.push(new Map());}
  for(let x=0;x<inputs;x++){
   let arr=[],v=x;for(let i=0;i<n;i++){arr.push(v%d);v=Math.floor(v/d)}
   let state=0,path=[state];
   for(let t=0;t<Q;t++){
    let m=trans[t];if(!m.has(state)){
     let addr=mode===0?t%n:pick(n),next=[];
     for(let a=0;a<d;a++)next.push(mode===0?state*d+a:mode===1?pick(Math.max(2,Math.min(512,d**(t+1)))):pick(1+Math.min(128,2**(t+1))));
     m.set(state,{addr,next,halt:mode===2&&t>0&&pick(17)===0})
    }
    const e=m.get(state);if(e.halt)break;
    state=e.next[arr[e.addr]];path.push(state)
   }
   traces.push(path);stats.paths++;
  }
  for(let t=0;t<=Q;t++){
   const live=traces.filter(p=>p.length>t),ids=[...new Set(live.map(p=>p[t]))],W=ids.length;if(!W)continue;
   const list=Array.from({length:W},(_,i)=>i);
   for(let j=W-1;j>0;j--){let k=pick(j+1);[list[j],list[k]]=[list[k],list[j]]}
   let counts=new Map(),actual=new Set();
   for(let i=0;i<W;i++){
    let l=Math.floor(Math.log2(list[i]+1))+(mode===0?0:pick(4));
    while((counts.get(l)||0)>=2**l)l++;
    const c=counts.get(l)||0,s=l===0?"":c.toString(2).padStart(l,"0");
    assert(!actual.has(s)&&s.length===l,"injectivity");actual.add(s);counts.set(l,c+1);codes[t].set(ids[i],l);
   }
  }
  for(let t=0;t<=Q;t++){
   let live=traces.filter(p=>p.length>t),W=codes[t].size;if(!W)continue;stats.layers++;
   const H=Math.floor(Math.log2(W))-2;if(H<=0)continue;stats.nontrivial++;
   const a=w+1,J=Math.floor(H/a),bad=new Set();
   assert(J<=t,"horizon");
   for(let j=0;j<=J;j++){
    let r=H-a*j;if(r<=0)continue;let badj=new Set();
    for(const p of live){stats.ancestorChecks++;if(codes[t-j].get(p[t-j])<r)badj.add(p[t]);}
    assert(badj.size<2**(H-j),"per-cut counting");
    for(const s of badj)bad.add(s);
   }
   assert(bad.size<W/2,"half width");
   stats.goodStates+=W-bad.size;
   for(const p of live){if(bad.has(p[t]))continue;stats.goodPaths++;let area=0;
    for(let j=0;j<=J;j++){let len=codes[t-j].get(p[t-j]);assert(len>=H-a*j,"ramp");area+=len;}
    assert(2*a*area>=H*H,"CM area");stats.areaChecks++;
   }
  }
  stats.programs++;
 }
 for(let n=3;n<=9;n++)run(n,1,n,0);
 for(let n=2;n<=5;n++)run(n,2,n,0);
 for(let i=0;i<350;i++){let w=1+pick(2),n=w===1?4+pick(5):2+pick(4);run(n,w,n+pick(4),1+pick(2))}
 return stats
}
console.log(JSON.stringify(check(),null,2));
