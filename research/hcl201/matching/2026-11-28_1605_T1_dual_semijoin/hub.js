
function buildHub(F,h,W,kind){
 const tick=n=>{W.index+=n;if(W.index+W.probe>W.cap)throw Error("CAP")};
 const m=F.length;F=F.concat(Array.from({length:h},(_,v)=>({v:[v],a:[0,1]})));
 const adj=F.map(()=>[]),occ=Array.from({length:h},()=>[]),full=F.map(f=>(1n<<BigInt(f.a.length))-1n),pins=F.map(f=>f.v.map((_,i)=>[0,1].map(b=>f.a.reduce((s,w,k)=>s|((w>>i&1)===b?1n<<BigInt(k):0n),0n)))),E=[],multi=new Map();
 function groups(f,V){let d=new Map();f.a.forEach((w,k)=>{let y=V.reduce((z,v,j)=>z|((w>>v&1)<<j),0);d.set(y,(d.get(y)||0n)|(1n<<BigInt(k)));tick(V.length+1)});return d}
 function add(i,j,I,J){let A=groups(F[i],I),B=groups(F[j],J),g=[...new Set([...A.keys(),...B.keys()])].map(k=>[A.get(k)||0n,B.get(k)||0n]),e=E.length;E.push({i,j,g,width:I.length});adj[i].push(e);adj[j].push(e)}
 for(let i=0;i<m;i++)F[i].v.forEach((v,j)=>{occ[v].push([i,j]);add(i,m+v,[j],[0])});
 if(kind!=="hub-only"){
 // Generate factor pairs from shared variable pairs, so high single-coordinate degrees do not force quadratic edge enumeration.
 let buckets=new Map();for(let i=0;i<m;i++){let v=F[i].v;for(let a=0;a<v.length;a++)for(let b=a+1;b<v.length;b++){let k=v[a]+","+v[b];if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(i);tick(1)}}
 for(let B of buckets.values())for(let a=0;a<B.length;a++)for(let b=a+1;b<B.length;b++){tick(1);let i=B[a],j=B[b],k=i+","+j;if(multi.has(k))continue;multi.set(k,true);let V=F[i].v.filter(x=>F[j].v.includes(x));add(i,j,V.map(x=>F[i].v.indexOf(x)),V.map(x=>F[j].v.indexOf(x)))}
 }
 // guard pins applied to unary hubs only; all affected occurrences are woken via hub edges
 for(let v=0;v<h;v++)occ[v]=[[m+v,0]];
 return {F,h,adj,occ,full,pins,E,m,maxWidth:Math.max(0,...E.map(e=>e.width)),peakGroups:E.reduce((s,e)=>s+e.g.length,0)}
}
function runHub(F,h,kind,order,carry,cap=3000000){
 let W={index:0,probe:0,deletions:0,queue:0,cap},A=[],seen=new Set(),epochs=[],status="UNKNOWN",first=null,meta=[],t=Date.now(),probes=0,spectralSteps=0,T=F;
 try{for(let round=0;round<30;round++){T=carry?fused(T,round?epochs[round-1]:[]):fused(F,A);
 let O=pairOrders(T,h);spectralSteps+=O.steps;
 let Q=buildHub(T,h,W,kind),D=dualClose(Q,null,[],W,true);if(!D){status="UNSAT";break}
 let R=rootProjection(Q,D).slice(0,Q.m),removed=T.reduce((s,f,i)=>s+f.a.length-R[i].a.length,0);meta.push({edges:Q.E.length,groups:Q.peakGroups,maxOverlap:Q.maxWidth,removed,round});if(carry)T=R;
 let guards=O[order].filter(g=>!seen.has(g.join(","))),N=[];
 for(let g of guards){probes++;let [i,a,j,b]=g;if(!dualClose(Q,D,[[i,a],[j,b]],W)){N.push(g);if(!first)first={round,probes,index:W.index,probe:W.probe};if(N.length>=16)break}}
 if(!N.length){status="FIXED-POINT";break}epochs.push(N);for(let g of N){A.push(g);seen.add(g.join(","))}
 }}catch(e){if(e.message!=="CAP")throw e}
 return {kind,order,carry,status,W,epochs,first,meta,probes,spectralSteps,ms:Date.now()-t}
}
function replayRoot(F,h){
 let W={index:0,probe:0,deletions:0,queue:0,cap:3e6},Q=buildDual(F,h,W),D=dualClose(Q,null,[],W,true);
 let V={index:0,probe:0,deletions:0,queue:0,cap:3e6},H=buildHub(F,h,V,"hub"),E=dualClose(H,null,[],V,true);
 if(Boolean(D)!==Boolean(E)||D&&D.some((m,i)=>m!==E[i]))throw Error("root disagreement");
 return {equal:true,fullEdges:Q.E.length,hubEdges:H.E.length,fullGroups:Q.peakGroups,hubGroups:H.peakGroups,full:W,hub:V,rootRemoved:D?F.reduce((s,f,i)=>s+f.a.length-rootProjection(Q,D)[i].a.length,0):null}
}
function hubExperiment(X){let F=X.chart,h=X.vars.length;let audit=replayRoot(F,h),arms=[];
 for(let [kind,order,carry] of [["hub-only","overlap",false],["hub","overlap",false],["hub","spectral",false],["hub","hybrid",false],["hub","hybrid",true]]){
 let a=runHub(F,h,kind,order,carry);a.audit=auditArm(F,a);arms.push(a)}
 return {name:X.name,chartSHA:X.chartSHA,audit,arms}
}
