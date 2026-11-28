function periodAudit(y,cert){
 let ops=0,cap=5000000;const tick=(n=1)=>{ops+=n;if(ops>cap)throw Error("CAP")};
 const par=x=>{let n=0;while(x){x&=x-1;n^=1}return n};
 function span(xs){let a=new Map();for(let x of xs){while(x){tick();let i=31-Math.clz32(x);if(a.has(i))x^=a.get(i);else{a.set(i,x);break}}}return [...a.values()]}
 function measure(f,support){
 if(!support.length)throw Error("empty support");
 let z=support[0],B=span(support.map(x=>x^z)),d=B.length,dim=f.v.length,sets=new Set(support),pmap=new Map(f.v.map((x,i)=>[x,i]));
 const owners=new Set(f.owners),F=y.rows.filter(r=>r.owners.some(x=>owners.has(x)));
 // integer signed demand coefficients for every physical occupancy row after semantic dedup
 const A=F.map(r=>f.v.map(x=>r.ports.reduce((s,[v,b])=>s+(v===x?(b?-1:1):0),0)));
 const col=f.v.map((_,j)=>A.map(r=>r[j])), active=col.map((a,j)=>a.some(x=>x!==0)?j:-1).filter(x=>x>=0);
 const l=f.v.map((_,j)=>B.reduce((s,v,i)=>s|(((v>>j)&1)<<i),0));
 const groups=new Map();for(let j=0;j<dim;j++){if(!l[j])continue;if(!groups.has(l[j]))groups.set(l[j],Array(A.length).fill(0));let a=groups.get(l[j]);for(let k=0;k<A.length;k++){tick();a[k]+=((z>>j)&1?-1:1)*col[j][k]}}
 let chars=[...groups].filter(([v,a])=>a.some(x=>x!==0)).map(x=>x[0]),rho=span(chars).length,delta=span(active.map(j=>l[j])).length;
 const word=t=>B.reduce((x,v,i)=>x^(((t>>i)&1)?v:0),z);
 const demand=w=>A.map(r=>r.reduce((s,a,j)=>s+a*((w>>j)&1),0)).join(",");
 let chart=Array.from({length:2**d},(_,i)=>word(i)),key=chart.map(demand),pred=0,kept=0,all=0,periods=[];
 for(let t=0;t<chart.length;t++){let predicted=chars.every(c=>!par(c&t));if(predicted)pred++;let real=true;for(let i=0;i<chart.length;i++){tick();if(key[i]!==key[i^t]){real=false;break}}if(predicted!==real)throw Error("character identity");if(!real)continue;all++;let p=chart[t]^z;if(support.every(w=>{tick();return sets.has(w^p)})){kept++;periods.push(p)}}
 if(all!==2**(d-rho)||span(periods).length!==Math.log2(kept))throw Error("period rank");
 return {dimension:d,delta,rho,periodDim:Math.log2(kept),activeColumns:active.length,tagBits:dim,words:support.length,chartWords:chart.length,periods,characters:chars};
 }
 function scan(isFinal){let r=cert.regions.map((f,i)=>measure(f,isFinal?cert.finalSupports[i]:f.a));return {sums:{dimension:r.reduce((s,x)=>s+x.dimension,0),delta:r.reduce((s,x)=>s+x.delta,0),rho:r.reduce((s,x)=>s+x.rho,0),periodDim:r.reduce((s,x)=>s+x.periodDim,0),periodRegions:r.filter(x=>x.periodDim>0).length,cancelRegions:r.filter(x=>x.rho<x.delta).length,affineSections:r.reduce((s,x)=>s+2**x.rho,0),originalTags:r.reduce((s,x)=>s+x.words,0),exactSupportOrbits:r.reduce((s,x)=>s+x.words/2**x.periodDim,0)},regions:r}}
 const root=scan(false),after=scan(true);
 // exact Gram rank of support differences over F2, rederived above; integer character test, not PSD.
 return {model:"STRICT-EB4-v1",instance:y.dig,N:y.N,guard:"EMPTY",residual:"ROOT",root,after,ops,cap}
}
// Use pinned compiler, normalizer, corpus, registry and rank JSON inputs; see active-rank.js. The exported checker receives authenticated normalized y and certificate.
if(typeof module!=="undefined")module.exports=periodAudit;
