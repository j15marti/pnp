function gaugePair(F,hash,chart,cap=4000000,maxProbes=320){
 let visits=0,checkVisits=0,probes=0,events=[],diagnostics=[],cached=new Set(),status="UNKNOWN",why="probe cap",spectral=0,energy=0,ablation=null;
 let f=F.map(x=>({vars:x.vars.slice(),rows:x.rows.slice()}));
 const id=()=>hash(JSON.stringify(f));
 const invariant=()=>f.every(t=>{let mask=2**t.vars.length-1,ss=new Set(t.rows);return t.rows.every(w=>ss.has(w^mask))});
 function probe(pins,reverse=false){let a=new Map(pins),rounds=0,local=0,changed=true;while(changed){changed=false;rounds++;for(let j=0;j<f.length;j++){let t=f[reverse?f.length-1-j:j],keep=[];for(let w of t.rows){local++;if(reverse){checkVisits++;}else{visits++;if(visits>cap)return {cap:true,local,rounds}}let good=true;for(let i=0;i<t.vars.length;i++){let v=t.vars[i];if(a.has(v)&&a.get(v)!==((w>>i)&1)){good=false;break}}if(good)keep.push(w)}if(!keep.length)return {no:true,local,rounds};for(let i=0;i<t.vars.length;i++){let v=t.vars[i];if(a.has(v))continue;let b=(keep[0]>>i)&1;if(keep.every(w=>((w>>i)&1)===b)){a.set(v,b);changed=true}}}}return {no:false,local,rounds,assigned:a.size}}
 function contract(x,y,s){let out=[];for(let t of f){let v=[...new Set(t.vars.map(a=>a===y?x:a))].sort((a,b)=>a-b),r=new Set();for(let w of t.rows){let map=new Map(),ok=true;for(let i=0;i<t.vars.length;i++){let a=t.vars[i],b=(w>>i)&1;if(a===y){a=x;b^=s}if(map.has(a)&&map.get(a)!==b){ok=false;break}map.set(a,b)}if(ok)r.add(v.reduce((a,z,i)=>a+(map.get(z)<<i),0))}out.push({vars:v,rows:[...r].sort((a,b)=>a-b)})}return out}
 const origin=id(),baseline=probe([]);if(baseline.cap)return {status,why:"baseline cap"};if(!invariant())throw Error("noninvariant");
 while(probes<maxProbes&&visits<cap){const before=id();let diag=chart(f);diagnostics.push({residualId:before,d:diag.d,affineRank:diag.affineRank,maxEff:diag.maxEff,globalPeriodRank:diag.globalPeriodRank,visits:diag.visits});spectral+=diag.visits; // exact F2 rank, not real PSD
  // exact sum-of-minima bound for violation indicator, zero unless local relation empty
  energy+=f.length;
  if(f.some(t=>!t.rows.length)||diag.affineContradiction){status="UNSAT";why="terminal after substitution";break}
  let cnt=new Map();f.forEach(t=>t.vars.forEach(v=>cnt.set(v,(cnt.get(v)||0)+1)));let vars=[...cnt].sort((a,b)=>b[1]-a[1]||a[0]-b[0]).map(x=>x[0]);let changed=false,exhausted=true;
  for(let i=0;i<vars.length&&!changed;i++){for(let j=i+1;j<vars.length&&!changed;j++){let x=vars[i],y=vars[j],key=before+":"+x+":"+y;if(cached.has(key))continue;cached.add(key);exhausted=false;
    if(probes+2>maxProbes||visits>=cap){why="probe cap";break}
    let a=probe([[x,0],[y,0]]),b=probe([[x,0],[y,1]]);probes+=2;if(a.cap||b.cap){why="visit cap";break}
    if(!a.no&&!b.no)continue;
    if(a.no&&!probe([[x,0],[y,0]],true).no||b.no&&!probe([[x,0],[y,1]],true).no)throw Error("reverse replay");
    if(!invariant())throw Error("symmetry");
    if(a.no&&b.no){events.push({before,x,y,zeroNo:true,oneNo:true,reason:"exhaustive by complement",terminal:true});status="UNSAT";why="both orientations rejected";changed=true;break}
    let s=a.no?1:0;let next=contract(x,y,s);let old=f;f=next;if(!invariant())throw Error("symmetry after contraction");
    events.push({before,after:id(),x,y,s,forbiddenGuard:[[x,0],[y,1-s]],zeroNo:a.no,oneNo:b.no,credit:"one physical carrier removed",beforeVars:vars.length,afterVars:new Set(f.flatMap(t=>t.vars)).size});if(ablation===null)ablation={unchangedWithoutAdmission:hash(JSON.stringify(old))===before,firstAdmitted:[x,y,s]};changed=true;
  }if(probes+2>maxProbes||visits>=cap)break}
  if(status==="UNSAT")break;if(!changed){if(exhausted)why="all candidate pairs exhausted";break}
 }
 let end=chart(f);return {origin,status,why,visits,checkVisits,probes,baseline,events,diagnostics,rankDiagnosticVisits:spectral+end.visits,energyLocalMinChecks:energy,end:{d:end.d,affineRank:end.affineRank,maxEff:end.maxEff,globalPeriodRank:end.globalPeriodRank},ablation,finalResidual:id()}
}
module.exports={gaugePair};
