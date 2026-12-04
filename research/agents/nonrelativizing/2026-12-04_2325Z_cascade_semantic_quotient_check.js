// SQR-1 finite semantic checker; exhaustive truth tables, not SAT benchmarks.
"use strict";
function check(f,n) {
  let reps=[""], total=1, E=0, tests=0, distinct=0, witnessBudget=0, probes=0, merges=0, widths=[1], edges=[];
  const ev=(p,z)=>f[parseInt(p+z,2)||0];
  const suffixes=(k)=>Array.from({length:2**k},(_,i)=>k?i.toString(2).padStart(k,"0"):"");
  for(let i=1;i<=n;i++){
    let tree=null, next=[], layer=[], zs=suffixes(n-i), candidates=0, prevTests=tests;
    for(const p of reps) for(const b of ["0","1"]){
      let x=p+b; candidates++; E++;
      if(tree===null){tree={rep:x,id:0};next.push(x);layer.push(0);continue;}
      let node=tree;
      while(node.z!==undefined){probes++;node=node[ev(x,node.z)];}
      tests++;
      let z=zs.find(z=>ev(x,z)!==ev(node.rep,z));
      if(z===undefined){merges++;layer.push(node.id);continue;}
      distinct++;witnessBudget+=n-i;
      let old={rep:node.rep,id:node.id}, fresh={rep:x,id:next.length};
      delete node.rep;delete node.id;node.z=z;node[ev(x,z)]=fresh;node[ev(old.rep,z)]=old;
      next.push(x);layer.push(fresh.id);
    }
    const all=suffixes(i).map(p=>zs.map(z=>ev(p,z)).join(""));
    if(new Set(all).size!==next.length)throw Error("wrong width");
    if(tests-prevTests!==candidates-1)throw Error("miter count");
    if(new Set(next.map(p=>zs.map(z=>ev(p,z)).join(""))).size!==next.length)throw Error("duplicate");
    edges.push(layer);reps=next;total+=reps.length;widths.push(reps.length);
  }
  for(let x=0;x<f.length;x++){let state=0;for(let i=0;i<n;i++)state=edges[i][2*state+((x>>(n-1-i))&1)];if(ev(reps[state],"")!==f[x])throw Error("wrong output");}
  if(tests!==E-n||distinct!==total-1-n||merges!==E-total+1||E!==2*(total-widths[n]))throw Error("global counts");
  return {widths,total,E,tests,distinct,witnessBudget,probes,merges};
}
function run(){
 let cases=0,points=0,miters=0,merges=0,discriminators=0;
 function one(f,n){let r=check(f,n);cases++;points+=f.length;miters+=r.tests;merges+=r.merges;discriminators+=r.distinct;return r;}
 for(let t=0;t<65536;t++)one(Array.from({length:16},(_,x)=>(t>>>x)&1),4);
 let seed=123456789;function bit(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed>>>31;}
 for(let j=0;j<256;j++)one(Array.from({length:256},bit),8);
 let eq=[];
 for(let m=1;m<=6;m++){
  let sep=one(Array.from({length:2**(2*m)},(_,x)=>Number((x>>m)===(x&((1<<m)-1)))),2*m);
  let inter=one(Array.from({length:2**(2*m)},(_,x)=>{for(let i=0;i<m;i++)if(((x>>(2*i))&1)!==((x>>(2*i+1))&1))return 0;return 1;}),2*m);
  if(sep.widths[m]!==2**m||Math.max(...inter.widths)>3)throw Error("equality controls");
  eq.push({m,separatedMiddle:sep.widths[m],interleavedMax:Math.max(...inter.widths)});
 }
 return {cases,points,miters,merges,discriminators,eq};
}
if(typeof module!=="undefined") module.exports={check,run};
if(typeof require!=="undefined"&&require.main===module) console.log(JSON.stringify(run()));
