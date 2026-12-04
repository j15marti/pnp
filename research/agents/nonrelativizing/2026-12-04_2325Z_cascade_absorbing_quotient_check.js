// SQR-2: absorbing, variable-skipping exact residual quotient.
// Truth-table teacher is used ONLY for semantic tests, not physical SAT cost.
"use strict";
function check(f,n){
 const zeros=k=>"0".repeat(k);
 const zs=k=>Array.from({length:2**k},(_,i)=>k?i.toString(2).padStart(k,"0"):"");
 const ev=(p,z)=>f[parseInt(p+z,2)||0];
 let dep=0,eq=0,disc=0,probes=0,attempts=0,trees=new Map(),nodes=[];
 function depends(p,k){
  dep++;
  return zs(n-p.length).some(z=>ev(p,z)!==ev(p,zeros(k)+z.slice(k)));
 }
 function intern(p){
  attempts++;
  let l=p.length, rem=n-l;
  if(!rem||!depends(p,rem))return -1-ev(p,zeros(rem));
  let a=1,b=rem;
  while(a<b){let m=(a+b)>>1;if(depends(p,m))b=m;else a=m+1;}
  p+=zeros(a-1);let v=p.length;
  function fresh(){let id=nodes.length;nodes.push({p,v});return {id,p};}
  if(!trees.has(v)){let t=fresh();trees.set(v,t);return t.id;}
  let t=trees.get(v);
  while(t.z!==undefined){probes++;t=t[ev(p,t.z)];}
  eq++;
  let z=zs(n-v).find(z=>ev(p,z)!==ev(t.p,z));
  if(z===undefined)return t.id;
  disc++;
  let old={p:t.p,id:t.id},nu=fresh();
  delete t.p;delete t.id;t.z=z;t[ev(p,z)]=nu;t[ev(old.p,z)]=old;
  return nu.id;
 }
 let root=intern("");
 for(let i=0;i<nodes.length;i++){let p=nodes[i].p;nodes[i].children=[intern(p+"0"),intern(p+"1")];}
 for(let x=0;x<f.length;x++){
  let id=root;
  while(id>=0){let q=nodes[id];id=q.children[(x>>(n-1-q.v))&1];}
  if(-1-id!==f[x])throw Error("wrong output");
 }
 // Independent exhaustive bottom-up reduction of the full ordered decision tree.
 let canonical=new Map();
 function ref(p){if(p.length===n)return -1-ev(p,"");let a=ref(p+"0"),b=ref(p+"1");if(a===b)return a;let k=[p.length,a,b].join(",");if(!canonical.has(k))canonical.set(k,canonical.size);return canonical.get(k);}
 ref("");
 if(canonical.size!==nodes.length||attempts!==1+2*nodes.length||eq>attempts||dep>attempts*(1+Math.ceil(Math.log2(Math.max(1,n))))||disc>nodes.length)throw Error("bound/minimality");
 return {g:nodes.length,dep,eq,disc,probes,attempts};
}
function run(){
 let cases=0,points=0,dep=0,eq=0,disc=0,attempts=0;
 function one(f,n){let r=check(f,n);cases++;points+=f.length;dep+=r.dep;eq+=r.eq;disc+=r.disc;attempts+=r.attempts;return r;}
 for(let t=0;t<65536;t++)one(Array.from({length:16},(_,x)=>(t>>>x)&1),4);
 let seed=234567891;function bit(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed>>>31;}
 for(let j=0;j<256;j++)one(Array.from({length:256},bit),8);
 let controls=[];
 for(let m=1;m<=6;m++){let n=2*m;let a=one(Array.from({length:2**n},(_,x)=>Number((x>>m)===(x&((1<<m)-1)))),n);let b=one(Array.from({length:2**n},(_,x)=>{for(let i=0;i<m;i++)if(((x>>(2*i))&1)!==((x>>(2*i+1))&1))return 0;return 1;}),n);controls.push({m,separated:a.g,interleaved:b.g});}
 for(let n=1;n<=12;n++){let a=one(Array(2**n).fill(0),n),b=one(Array.from({length:2**n},(_,i)=>i&1),n);if(a.g!==0||b.g!==1)throw Error("absorbing/skip");}
 return {cases,points,dep,eq,disc,attempts,controls};
}
if(typeof module!=="undefined")module.exports={check,run};
if(typeof require!=="undefined"&&require.main===module)console.log(JSON.stringify(run()));
