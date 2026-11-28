
function compact(x){
 let F=x.chart,h=x.vars.length,E=x.arms.find(a=>a.mode==="batch").epochs.map(a=>a.slice()),W={visits:0,cap:15000000},t=Date.now(),before=E.map(a=>a.length),status="UNCHANGED";
 if(!E.length)return {before,after:before,status:"NO-ADMISSIONS",W};
 function valid(E,checkLast=true){let A=[];for(let i=0;i<E.length;i++){let T=fused(F,A);for(let g of E[i])if(scalar(T,h,[[g[0],g[1]],[g[2],g[3]]],W,true))return false;A.push(...E[i])}return !scalar(fused(F,A),h,[],W,true)}
 // For last batch, root terminal test suffices because all exclusions valid under unchanged earlier batches.
 try{let i=E.length-1;for(let j=E[i].length-1;j>=0;j--){let a=E[i].slice();a.splice(j,1);let B=E.slice();B[i]=a;if(!scalar(fused(F,B.flat()),h,[],W,true))E=B}
 // Earlier batches must be reverified with each removal; no free assumption of earlier clauses.
 for(let i=E.length-2;i>=0;i--)for(let j=E[i].length-1;j>=0;j--){let B=E.map(a=>a.slice());B[i].splice(j,1);if(valid(B))E=B}
 status="COMPACTED"}catch(e){if(e.message!=="CAP")throw e;status="CAP-PARTIAL"}
 let audit={visits:0,cap:10000000,accepted:0},A=[];for(let e of E){let T=fused(F,A);for(let g of e){if(scalar(T,h,[[g[0],g[1]],[g[2],g[3]]],audit,true))throw Error("compact false admission");audit.accepted++}A.push(...e)}
 if(scalar(fused(F,A),h,[],audit,true))throw Error("compact false terminal");
 let omission=[];for(let i=0;i<E.length;i++){if(!E[i].length)continue;for(let j of [0,E[i].length-1]){let a=E.map(v=>v.slice());a[i].splice(j,1);let w={visits:0,cap:10000000},A=[],ok=true;for(let e of a){let T=fused(F,A);for(let g of e)if(scalar(T,h,[[g[0],g[1]],[g[2],g[3]]],w,true)){ok=false;break}if(!ok)break;A.push(...e)}omission.push({epoch:i,index:j,valid:ok,terminal:ok&&!scalar(fused(F,A),h,[],w,true),visits:w.visits})}}
 return {before,after:E.map(e=>e.length),status,W,audit,epochs:E,omission,ms:Date.now()-t};
}
function matched(x){
 let F=x.chart,h=x.vars.length,all=[];for(let i=0;i<h;i++)for(let j=i+1;j<h;j++)for(let a=0;a<2;a++)for(let b=0;b<2;b++)all.push([i,a,j,b]);
 let adj=Array.from({length:h},()=>Array(h).fill(0)),deg=Array(h).fill(0),spec=Array.from({length:h},(_,i)=>BigInt(2*i-h+1)),spectralOps=0;for(let f of F)for(let i=0;i<f.v.length;i++)for(let j=i+1;j<f.v.length;j++){adj[f.v[i]][f.v[j]]++;adj[f.v[j]][f.v[i]]++;deg[f.v[i]]++;deg[f.v[j]]++}
 let d=Math.max(1,...deg);for(let t=0;t<8;t++)spec=spec.map((v,i)=>{let z=BigInt(2*d-deg[i])*v;for(let j=0;j<h;j++)if(adj[i][j]){z+=BigInt(adj[i][j])*spec[j];spectralOps++}return z});
 const ab=x=>x<0n?-x:x,orders=["overlap","spectral","hybrid"],out=[];
 for(let order of orders){let A=all.slice();A.sort((a,b)=>{let u=a[0],v=a[2],i=b[0],j=b[2];let k=order==="spectral"?0:adj[i][j]-adj[u][v];if(k)return k;let m=ab(spec[u]-spec[v]),n=ab(spec[i]-spec[j]);if(order!=="overlap"&&m!==n)return m<n?-1:1;return u-i||v-j||a[1]-b[1]||a[3]-b[3]});let W={visits:0,ops:0,limb:0,cap:30000000},Q={visits:0,cap:30000000},checked=0,found=[],t=Date.now();for(let i=0;i<A.length;i+=128){let B=A.slice(i,i+128),a=parallel(fused(F,[]),h,B,W).failed,b=B.filter(g=>!scalar(fused(F,[]),h,[[g[0],g[1]],[g[2],g[3]]],Q,true));if(J(a)!==J(b))throw Error("batch mismatch");checked+=B.length;if(a.length){found=a;break}}out.push({order,checked,first:found.length,batch:W,scalar:Q,ms:Date.now()-t,firstGuard:found[0],spectralOps:order==="overlap"?0:spectralOps})}
 return out
}
