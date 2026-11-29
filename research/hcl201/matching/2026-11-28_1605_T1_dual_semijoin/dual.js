
function canonicalFactors(F){return F.map(f=>{let order=f.v.map((v,i)=>[v,i]).sort((a,b)=>a[0]-b[0]),v=order.map(z=>z[0]),a=[...new Set(f.a.map(w=>order.reduce((z,[_,i],j)=>z|((w>>i&1)<<j),0)))].sort((a,b)=>a-b);if(v.length>30||new Set(v).size!==v.length)throw Error("factor");return {v,a}})}
function buildDual(F,h,W,kind="all"){
 const tick=n=>{W.index+=n; if(W.index+W.probe>W.cap)throw Error("CAP")};
 let adj=F.map(()=>[]),occ=Array.from({length:h},()=>[]),full=F.map(f=>(1n<<BigInt(f.a.length))-1n),pins=F.map(f=>f.v.map((_,i)=>[0,1].map(b=>f.a.reduce((m,w,k)=>m|((w>>i&1)===b?1n<<BigInt(k):0n),0n)))),E=[];
 F.forEach((f,i)=>f.v.forEach((v,j)=>occ[v].push([i,j])));
 let pairs=new Map();for(let v=0;v<h;v++){let O=occ[v];for(let a=0;a<O.length;a++)for(let b=a+1;b<O.length;b++){tick(1);let [i,j]=[O[a][0],O[b][0]],k=i+","+j;if(!pairs.has(k))pairs.set(k,{i,j,vi:[],vj:[]});let e=pairs.get(k);e.vi.push(O[a][1]);e.vj.push(O[b][1]);}}
 function groups(f,V){let d=new Map();f.a.forEach((w,k)=>{let y=V.reduce((z,v,j)=>z|((w>>v&1)<<j),0);d.set(y,(d.get(y)||0n)|(1n<<BigInt(k)));tick(V.length+1)});return d}
 for(let {i,j,vi,vj} of pairs.values()){if(kind==="single"&&vi.length>1){ // deliberately only unary messages, not joint projections
 for(let k=0;k<vi.length;k++)add(i,j,[vi[k]],[vj[k]]); }else add(i,j,vi,vj)}
 function add(i,j,vi,vj){let A=groups(F[i],vi),B=groups(F[j],vj),g=[...new Set([...A.keys(),...B.keys()])].map(k=>[A.get(k)||0n,B.get(k)||0n]),e=E.length;E.push({i,j,g,width:vi.length});adj[i].push(e);adj[j].push(e)}
 return {F,h,adj,occ,full,pins,E,maxWidth:Math.max(0,...E.map(e=>e.width)),peakGroups:E.reduce((s,e)=>s+e.g.length,0)}
}
function dualClose(Q,start,guard,W,fresh=false){
 let {F,h,adj,occ,full,pins,E}=Q,D=(start||full).slice(),queue=[],inq=new Uint8Array(E.length),head=0;
 function put(e){if(!inq[e]){inq[e]=1;queue.push(e)}}
 function restrict(i,m){if(m===D[i])return true;W.deletions++;D[i]=m;if(!m)return false;for(let e of adj[i])put(e);return true}
 const tick=n=>{W.probe+=n;if(W.probe+W.index>W.cap)throw Error("CAP")};
 if(D.some(x=>!x))return null;
 if(fresh)for(let e=0;e<E.length;e++)put(e);
 for(let [v,b] of guard)for(let [i,j] of occ[v]){tick(1);if(!restrict(i,D[i]&pins[i][j][b]))return null}
 while(head<queue.length){let k=queue[head++];inq[k]=0;let {i,j,g}=E[k],a=D[i],b=D[j],na=0n,nb=0n;W.queue++;for(let [x,y] of g){tick(2);let u=a&x,v=b&y;if(u&&v){na|=u;nb|=v}}if(!restrict(i,na)||!restrict(j,nb))return null}
 return D;
}
function replayDual(F,guard,W){
 // independent, scalar full-rescan semijoin (no index, masks, or cached probe)
 let A=F.map(f=>f.a.filter(w=>guard.every(([v,b])=>!f.v.includes(v)||(w>>f.v.indexOf(v)&1)===b)));
 const tick=n=>{W.visits+=n;if(W.visits>W.cap)throw Error("CAP")};let E=[];
 for(let i=0;i<F.length;i++)for(let j=i+1;j<F.length;j++){let V=F[i].v.filter(x=>F[j].v.includes(x));if(V.length)E.push([i,j,V.map(x=>F[i].v.indexOf(x)),V.map(x=>F[j].v.indexOf(x))]);}
 if(A.some(a=>!a.length))return false;
 for(;;){let ch=false;for(let [i,j,I,J] of E){let a=A[i],b=A[j],k=(w,V)=>{tick(V.length+1);return V.reduce((s,v,r)=>s|((w>>v&1)<<r),0)},X=new Set(a.map(w=>k(w,I))),Y=new Set(b.map(w=>k(w,J))),u=a.filter(w=>Y.has(k(w,I))),v=b.filter(w=>X.has(k(w,J)));if(!u.length||!v.length)return false;if(u.length!==a.length||v.length!==b.length){A[i]=u;A[j]=v;ch=true}}
 if(!ch)return true}
}
function rootProjection(Q,D){return Q.F.map((f,i)=>({v:f.v,a:f.a.filter((_,j)=>Boolean(D[i]>>BigInt(j)&1n))}))}
function pairOrders(F,h){let all=[],weight=new Map();let deg=Array(h).fill(0);for(let f of F){for(let x of f.v)deg[x]++;for(let i=0;i<f.v.length;i++)for(let j=i+1;j<f.v.length;j++){let k=f.v[i]+","+f.v[j];weight.set(k,(weight.get(k)||0)+1)}}
 let z=deg.map((d,i)=>BigInt(2*i-h+1)),steps=0;
 for(let t=0;t<5;t++){let s=z.slice();for(let f of F){let a=f.v.reduce((a,v)=>a+z[v],0n);for(let v of f.v){s[v]+=a;steps++}}z=s}
 for(let i=0;i<h;i++)for(let j=i+1;j<h;j++)for(let a=0;a<2;a++)for(let b=0;b<2;b++)all.push([i,a,j,b]);
 const w=g=>weight.get(g[0]+","+g[2])||0,delta=g=>{let a=z[g[0]]-z[g[2]];return a<0n?-a:a};
 const overlap=all.slice().sort((a,b)=>w(b)-w(a)),spectral=all.slice().sort((a,b)=>delta(a)<delta(b)?-1:delta(a)>delta(b)?1:0),hybrid=all.slice().sort((a,b)=>w(b)-w(a)||(delta(a)<delta(b)?-1:delta(a)>delta(b)?1:0));
 return {overlap,spectral,hybrid,steps}
}
function newArm(F,h,mode,order,cap=3000000){
 let W={index:0,probe:0,deletions:0,queue:0,cap},A=[],seen=new Set(),epochs=[],first=null,status="UNKNOWN",meta=[],t=Date.now(),probes=0,rootRemoved=0,spectralSteps=0;
 try{for(let round=0;round<30;round++){let T=fused(F,A),O=pairOrders(T,h);spectralSteps+=O.steps;let Q=buildDual(T,h,W,mode==="unary-only"?"single":"all"),D=dualClose(Q,null,[],W,true);
 if(!D){status="UNSAT";break}
 let R=rootProjection(Q,D),removed=T.reduce((s,f,i)=>s+f.a.length-R[i].a.length,0);if(round===0)rootRemoved=removed;
 meta.push({edges:Q.E.length,groups:Q.peakGroups,maxOverlap:Q.maxWidth,removed,round});
 let guards=O[order].filter(g=>!seen.has(g.join(","))),N=[];
 for(let g of guards){probes++;let [i,a,j,b]=g;if(!dualClose(Q,D,[[i,a],[j,b]],W)){N.push(g);if(!first)first={round,probes,index:W.index,probe:W.probe};if(N.length>=16)break}}
 if(!N.length){status="FIXED-POINT";break}epochs.push(N);for(let g of N){A.push(g);seen.add(g.join(","))}
 }}catch(e){if(e.message!=="CAP")throw e}
 return {mode,order,status,W,epochs,first,meta,rootRemoved,probes,spectralSteps,ms:Date.now()-t}
}
function auditArm(F,a){let W={visits:0,cap:50000000},A=[],verified=0,terminal=false,err=null;try{for(let E of a.epochs){let T=fused(F,A);for(let [i,b,j,c] of E){if(replayDual(T,[[i,b],[j,c]],W))throw Error("invalid");verified++}A.push(...E)}terminal=!replayDual(fused(F,A),[],W);if(a.status==="UNSAT"&&!terminal)throw Error("terminal mismatch")}catch(e){err=e.message}return {verified,terminal,W,err}}
function testRun(compile,corpus,registry){
 let out=[];for(let name of ["JOINT-24","RANDOM-3CNF-40","SAT-CONTROL"]){let src=corpus.instances.find(x=>x.id===name)||{id:name,nvars:4,dimacs:"p cnf 4 4\n1 2 3 0\n1 -2 4 0\n-1 3 4 0\n2 3 -4 0\n"},r=registry.instances.find(x=>x.alias==="EB-"+name),G=compile(src),hash={native:sha(J(G.network)),map:sha(J(G.source_map)),cnf:sha(src.dimacs)},N=J(G.network).length*8;if(r&&(hash.native!==r.sha256||hash.map!==r.source_map_sha256||hash.cnf!==r.source_cnf.sha256||N!==r.N_bits||src.dimacs.length*8!==r.source_cnf.N_bits))throw Error("auth");
 let ct=fresh(),S=study(G.network,ct,1e7,"cache");if(!S.results)throw Error("no chart");let gauge=r?S.representatives[10]:S.H[0];if(r&&S.signs[10]!==0)throw Error("gauge sign");let C=chartOf(S,gauge),F=canonicalFactors(C.F),h=C.vars.length,arms=[];
 // same named cap for index and probe events, not wall time or aggregate bit-work
 for(let [mode,order] of [["unary-only","overlap"],["all","overlap"],["all","spectral"],["all","hybrid"]]){let a=newArm(F,h,mode,order,3000000);a.audit=auditArm(F,a);arms.push(a)}
 let sat=null;if(!r){for(let w=0;w<2**h;w++){let a=new Map(S.forced);a.set(gauge,0);C.vars.forEach((v,j)=>a.set(v,w>>j&1));if(!S.results.every(R=>R.W.includes(R.B.reduce((t,v,j)=>t|(a.get(v)<<j),0))))continue;for(let R of S.results){let b=R.B.reduce((t,v,j)=>t|(a.get(v)<<j),0);R.low.forEach((v,j)=>a.set(v,R.proof[b].yes[j]))}let bits=S.representatives.map((v,i)=>(a.get(v)||0)^S.signs[i]);if(!G.network.edges.every(([u,v,s])=>(bits[u]^bits[v])===s)||!G.network.types.every((t,i)=>{let b=bits.slice(4*i,4*i+4);return t==="E"?b.every(x=>x===b[0]):b.reduce((a,b)=>a+b,0)===2}))throw Error("SAT lift");sat={bits,checks:G.network.types.length+G.network.edges.length};break}}
 let cnf=null;if(r){let f=reindex(cnfFactors(src)),Q=clauses(f.F),z=solve(Q,[],1000000,10000);cnf={status:z.s,work:z.W,tree:z.t,check:z.s==="UNSAT"?check(Q,z.t):null}}
 out.push({name,hash,N,source:r||src,gauge,vars:C.vars,chart:F,chartSHA:sha(J(F)),ct,local:{rows:S.rows,regions:S.comps,high:S.H.length,forced:S.forced,yes:S.yes,no:S.no},arms,sat,cnf,vertices:G.network.types.length,edges:G.network.edges.length,map:{representatives:S.representatives,signs:S.signs,forced:S.forced,regions:S.results.map(R=>({B:R.B,low:R.low,owners:R.owners}))}});
 }return out}
