
function guardedFeedback(I,cap=400000){
 const n=I.nvars,orig=I.dimacs.trimEnd().split("\n").slice(1).map(s=>s.trim().split(/\s+/).map(Number).slice(0,-1));
 const guards=Array.from({length:5},(_,i)=>Array.from({length:Math.min(i+1,4)},(_,j)=>[j+1,+(j<i)]));guards[4]=[[1,1],[2,1],[3,1],[4,1]];
 const canon=a=>[...new Set(a)].sort((x,y)=>Math.abs(x)-Math.abs(y)||x-y);
 function arm(mode){
 let events=0,verification=0,nodes=0,flips=0,tieChanges=0,learned=0,pairs=0,peakRows=0,peakLits=0,ms=Date.now(),proofs=[],stage="guard",capped=false;
 const tick=(k=1)=>{if(events+k>cap)throw Error("CAP");events+=k},vt=(k=1)=>verification+=k;
 function propagate(F,a,charge=tick,reverse=false){let loop=true;while(loop){loop=false;for(let h=0;h<F.length;h++){let c=F[reverse?F.length-1-h:h],free=0,l=0,hit=false;for(let x of c){charge();let z=a[Math.abs(x)];if(z===+(x>0)){hit=true;break}if(z===-1){free++;l=x}}if(hit)continue;if(!free)return false;if(free===1){a[Math.abs(l)]=+(l>0);loop=true}}}return true}
 function residual(F,a,charge){let out=[];for(let i=0;i<F.length;i++){let c=F[i],free=[],hit=false;for(let l of c){charge();let z=a[Math.abs(l)];if(z===+(l>0)){hit=true;break}if(z===-1)free.push(l)}if(!hit)out.push({id:i+1,c:canon(free)})}return out}
 function solve(F,a,pref){nodes++;if(!propagate(F,a))return {no:1};let freq=new Map();for(let c of F){let hit=false;for(let x of c){tick();if(a[Math.abs(x)]===+(x>0)){hit=true;break}}if(hit)continue;for(let x of c){tick();if(a[Math.abs(x)]===-1)freq.set(Math.abs(x),(freq.get(Math.abs(x))||0)+1)}}if(!freq.size)return {yes:a.map(z=>z<0?0:z)};let v=[...freq].sort((a,b)=>b[1]-a[1]||a[0]-b[0])[0][0],b=pref?.[v]??0,l=a.slice(),r=a.slice();l[v]=b;r[v]=1-b;let x=solve(F,l,pref);if(x.yes)return x;let y=solve(F,r,pref);if(y.yes)return y;return {v,b,x,y}}
 function check(F,a,t){if(!propagate(F,a,vt,true)){if(!t.no)throw Error("leaf mismatch");return}if(t.no||!t.v||a[t.v]!==-1)throw Error("bad branch");let l=a.slice(),r=a.slice();l[t.v]=t.b;r[t.v]=1-t.b;check(F,l,t.x);check(F,r,t.y)}
 function score(R,a){let bad=0,z=0,table=[];for(let c of R){let k=0,s=0;for(let l of c){tick();if(a[Math.abs(l)]===+(l>0)){k++;s+=Math.sign(l)}}let sr=(s%3+3)%3;if(!k)bad++;else if(!sr)z++;table.push([k,k%3,sr])}return {bad,z,table}}
 try{for(let gi=0;gi<guards.length;gi++){stage="guard-"+gi;let a=Array(n+1).fill(-1);for(let [v,z] of guards[gi])a[v]=z;let pin=a.slice();if(!propagate(orig,a)){if(propagate(orig,pin.slice(),vt,true))throw Error("early closure mismatch");proofs.push({guard:guards[gi],early:true});continue}
 let R=residual(orig,a,tick),origR=R.map(x=>({id:x.id,c:x.c.slice()})),F=R.map(x=>x.c),L=[],map=new Map(R.map(x=>[x.c.join(","),x.id])),next=orig.length+1;
 let w=mode.includes("4")?4:mode.includes("2")?2:0;
 if(w){stage="resolution-"+gi;outer:for(let i=0;i<R.length;i++)for(let j=0;j<i;j++){pairs++;tick();for(let p of R[i].c){tick();if(!R[j].c.includes(-p))continue;let q=canon(R[i].c.filter(x=>x!==p).concat(R[j].c.filter(x=>x!==-p)));if(q.length>w||q.some(x=>q.includes(-x)))continue;let key=q.join(",");if(map.has(key))continue;let id=next++;map.set(key,id);R.push({id,c:q});L.push({id,parents:[R[i].id,R[j].id],pivot:p,c:q});learned++;if(L.length>=40)break outer}}}
 peakRows=Math.max(peakRows,R.length);peakLits=Math.max(peakLits,R.reduce((s,x)=>s+x.c.length,0));F=R.map(x=>x.c);
 let pref=null,step=[],initial=null,final=null;
 if(mode.includes("flip")||mode.includes("feedback")){stage="feedback-"+gi;pref=a.map(z=>z<0?0:z);let allTrue=a.map(z=>z<0?1:z);initial={false:score(F,pref).table,true:score(F,allTrue).table};let cur=score(F,pref);
 for(;;){let cand=[];for(let v=1;v<=n;v++)if(a[v]<0){let q=pref.slice();q[v]^=1;let s=score(F,q);if(s.bad<cur.bad)cand.push({v,q,s})}if(!cand.length)break;cand.sort((x,y)=>x.s.bad-y.s.bad||x.v-y.v);let first=cand[0];if(mode.includes("residue"))cand.sort((x,y)=>x.s.bad-y.s.bad||x.s.z-y.s.z||x.v-y.v);let z=cand[0];if(z.v!==first.v)tieChanges++;pref=z.q;cur=z.s;flips++;step.push([z.v,cur.bad,cur.z])}final=cur.table;}
 stage="terminal-"+gi;let tree=solve(F,a.slice(),pref);
 // Verify resolution from independently reconstructed guard residual, then reverse-scan proof tree.
 let pa=pin.slice();if(!propagate(orig,pa,vt,true)||pa.some((z,j)=>z!==a[j]))throw Error("closure mismatch");
 let RR=residual(orig,pa,vt),M=new Map(RR.map(x=>[x.id,x.c]));for(let row of L){let x=M.get(row.parents[0]),y=M.get(row.parents[1]);vt(x.length+y.length);if(!x.includes(row.pivot)||!y.includes(-row.pivot))throw Error("pivot");let z=canon(x.filter(p=>p!==row.pivot).concat(y.filter(p=>p!==-row.pivot)));if(z.join(",")!==row.c.join(","))throw Error("resolution");M.set(row.id,z)}
 if(tree.yes){if(!orig.every(c=>c.some(l=>{vt();return tree.yes[Math.abs(l)]===+(l>0)})))throw Error("SAT witness");proofs.push({guard:guards[gi],forced:pa,learned:L,steps:step,initial,final,tree});return {mode,status:"SAT",events,verification,nodes,flips,tieChanges,learned,pairs,peakRows,peakLits,ms:Date.now()-ms,proofs}}
 check([...M.values()],pa.slice(),tree);proofs.push({guard:guards[gi],forced:pa,learned:L,steps:step,initial,final,tree});
 }}catch(e){if(e.message!=="CAP")throw e;capped=true}
 return {mode,status:capped?"UNKNOWN":"UNSAT",events,verification,nodes,flips,tieChanges,learned,pairs,peakRows,peakLits,ms:Date.now()-ms,stage,proofs}
 }return {guards,arms:["base","flip","d2","d4","feedback2","feedback2-residue","feedback4","feedback4-residue"].map(arm)}
}
module.exports={guardedFeedback};
