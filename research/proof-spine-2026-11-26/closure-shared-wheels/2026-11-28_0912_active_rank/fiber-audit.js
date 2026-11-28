function fiberAudit(y,cert){
 let ops=0;
 function rank(xs){let a=new Map();for(let x of xs){while(x){ops++;let i=31-Math.clz32(x);if(a.has(i))x^=a.get(i);else{a.set(i,x);break}}}return [...a.values()]}
 function scan(final){let result=[];for(const [i,f] of cert.regions.entries()){
 let S=final?cert.finalSupports[i]:f.a,owners=new Set(f.owners),F=y.rows.filter(r=>r.owners.some(x=>owners.has(x))),D=new Map();
 for(let w of S){let key=F.map(r=>2-r.ports.reduce((s,[v,b])=>{ops++;let j=f.v.indexOf(v);return s+(j<0?0:(((w>>j)&1)^b))},0)).join(",");if(!D.has(key))D.set(key,[]);D.get(key).push(w)}
 let fibers=[];for(const [key,words] of D){let base=words[0],B=rank(words.map(w=>w^base)),dim=B.length,aff=words.length===2**dim;let set=new Set(words),period=words.map(w=>w^base).filter(p=>words.every(w=>{ops++;return set.has(w^p)})),PB=rank(period);let reps=[...set].filter(w=>period.every(p=>w<=(w^p)));let reconstructed=new Set();for(let r of reps)for(let p of period){ops++;reconstructed.add(r^p)}if(reconstructed.size!==set.size||words.some(w=>!reconstructed.has(w))||period.length!==2**PB.length)throw Error("fiber lift");fibers.push({key,words,base,B,aff,periodBasis:PB,reps})}
 result.push({id:i,scope:f.v,owners:f.owners,fibers})
 }
 let all=result.flatMap(f=>f.fibers);return {summary:{words:all.reduce((s,f)=>s+f.words.length,0),demandFibers:all.length,affineFibers:all.filter(f=>f.aff).length,nontrivialAffineFibers:all.filter(f=>f.aff&&f.B.length).length,periodicFibers:all.filter(f=>f.periodBasis.length).length,cosetRepresentatives:all.reduce((s,f)=>s+f.reps.length,0),periodBasisVectors:all.reduce((s,f)=>s+f.periodBasis.length,0)},regions:result}}
 return {model:"STRICT-EB4-v1",instance:y.dig,N:y.N,guard:"EMPTY",residual:"ROOT",root:scan(false),after:scan(true),ops}
}
if(typeof module!=="undefined")module.exports=fiberAudit;
