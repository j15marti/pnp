
function chartOf(S,g){
 const vars=S.H.filter(x=>x!==g),ix=new Map(vars.map((v,i)=>[v,i]));
 let F=S.results.map(R=>{let k=R.B.indexOf(g),b=R.B.filter(x=>x!==g);return {v:b.map(x=>ix.get(x)),a:R.W.filter(w=>k<0||!(w>>k&1)).map(w=>b.reduce((z,x,j)=>z|((w>>R.B.indexOf(x)&1)<<j),0)),owners:R.owners}});
 if(F.some(f=>f.a.length===0))throw Error("gauge empty");return {F,vars};
}
function fused(F,adds){let d=new Map(),out=[];for(let f of F.concat(adds.map(([i,a,j,b])=>({v:[i,j],a:[0,1,2,3].filter(w=>w!==a+2*b)})))){let k=f.v.join(",");if(!d.has(k)){let u={v:f.v.slice(),a:[...new Set(f.a)]};d.set(k,u);out.push(u)}else {let u=d.get(k);u.a=u.a.filter(w=>f.a.includes(w))}}return out}
function scalar(F,h,pins,W,rev=false){
 let D=Array(h).fill(3);for(let [x,b] of pins)D[x]&=1<<b;let T=rev?F.slice().reverse():F;
 while(true){let change=false;for(let f of T){let A=f.v.map(()=>0),n=0;for(let w of f.a){W.visits++;if(W.visits>W.cap)throw Error("CAP");if(f.v.every((x,i)=>D[x]&(1<<(w>>i&1)))){n++;f.v.forEach((x,i)=>A[i]|=1<<(w>>i&1))}}if(!n)return null;for(let j=0;j<f.v.length;j++){let x=f.v[j],a=D[x]&A[j];if(!a)return null;if(a!==D[x]){change=true;D[x]=a}}}if(!change)return D}
}
function parallel(F,h,guards,W){
 let P=guards.length,U=(1n<<BigInt(P))-1n,live=U,D=Array.from({length:h},()=>[U,U]),L=Math.ceil(P/32);
 const tick=n=>{W.ops+=n;W.limb+=n*L;if(W.limb>W.cap)throw Error("CAP")};
 for(let k=0;k<P;k++){let [i,a,j,b]=guards[k],m=U^(1n<<BigInt(k));D[i][a^1]&=m;D[j][b^1]&=m;tick(2)}
 let rounds=0;for(;;){rounds++;let changed=false;for(let f of F){let A=f.v.map(()=>[0n,0n]),any=0n;for(let w of f.a){let m=live;for(let j=0;j<f.v.length;j++){m&=D[f.v[j]][w>>j&1];tick(1)}any|=m;tick(1);for(let j=0;j<f.v.length;j++){A[j][w>>j&1]|=m;tick(1)}}let next=live&any;tick(1);if(next!==live){live=next;changed=true}if(!live)return {failed:guards,rounds};for(let j=0;j<f.v.length;j++)for(let b=0;b<2;b++){let x=f.v[j],old=D[x][b]&live,v=old&A[j][b];tick(2);if(v!==old)changed=true;D[x][b]=v}}
 if(!changed)break}
 let failed=guards.filter((_,k)=>!(live>>BigInt(k)&1n));return {failed,rounds};
}
function runArms(F,h,orderMode){
 let all=[];for(let i=0;i<h;i++)for(let j=i+1;j<h;j++)for(let a=0;a<2;a++)for(let b=0;b<2;b++)all.push([i,a,j,b]);
 let weights=new Map();for(let f of F)for(let i=0;i<f.v.length;i++)for(let j=i+1;j<f.v.length;j++){let k=f.v[i]+","+f.v[j];weights.set(k,(weights.get(k)||0)+1)}
 if(orderMode==="overlap")all.sort((a,b)=>(weights.get(b[0]+","+b[2])||0)-(weights.get(a[0]+","+a[2])||0));
 let out=[];for(let mode of ["scalar","single-pin","batch"]){
 let W={visits:0,ops:0,limb:0,cap:mode==="batch"?80000000:2200000},A=[],epochs=[],seen=new Set(),status="UNKNOWN",t=Date.now(),first=null;
 try{for(let epoch=0;epoch<12;epoch++){
 let C=fused(F,A),root=scalar(C,h,[],W);if(!root){status="UNSAT";break}
 let newA=[],candidates=all.filter(g=>!seen.has(g.join(","))&&(root[g[0]]&(1<<g[1]))&&(root[g[2]]&(1<<g[3])));
 if(mode==="single-pin"){for(let i=0;i<h;i++)for(let a=0;a<2;a++){if(!(root[i]&(1<<a)))continue;let d=scalar(C,h,[[i,a]],W);for(let g of candidates)if((g[0]===i&&g[1]===a&&(!d||!(d[g[2]]&(1<<g[3]))))||(g[2]===i&&g[3]===a&&(!d||!(d[g[0]]&(1<<g[1])))))newA.push(g)}}
 else if(mode==="scalar"){for(let g of candidates){if(!scalar(C,h,[[g[0],g[1]],[g[2],g[3]]],W)){newA.push(g);break}}}
 else {for(let k=0;k<candidates.length;k+=128){let q=parallel(C,h,candidates.slice(k,k+128),W);newA.push(...q.failed);if(q.failed.length&&!first)first={epoch,chunk:k/128,visits:W.visits,ops:W.ops,limb:W.limb};} }
 newA=[...new Map(newA.map(g=>[g.join(","),g])).values()];
 if(!newA.length){status="FIXED-POINT";break}
 if(!first)first={epoch,visits:W.visits,ops:W.ops,limb:W.limb};
 epochs.push(newA);for(let g of newA){seen.add(g.join(","));A.push(g)}
 }
 if(status==="UNKNOWN"&&!scalar(fused(F,A),h,[],W))status="UNSAT";
 }catch(e){if(e.message!=="CAP")throw e}
 // independent reverse scan replay of each batch against prebatch chart
 let audit={visits:0,cap:30000000,accepted:0},old=[],verified=true,terminal=false;try{for(let E of epochs){let T=fused(F,old);for(let g of E){if(scalar(T,h,[[g[0],g[1]],[g[2],g[3]]],audit,true))throw Error("false admission");audit.accepted++}old.push(...E)}terminal=!scalar(fused(F,old),h,[],audit,true);if(status==="UNSAT"&&!terminal)throw Error("false terminal")}catch(e){if(e.message!=="CAP")throw e;verified=false}
 out.push({mode,orderMode,status,W,epochs,first,audit,verified,terminal,ms:Date.now()-t});
 }return out
}
function experiment2(compile,corpus,registry){let out=[];for(let name of ["JOINT-24","RANDOM-3CNF-40","SAT-CONTROL"]){let src=corpus.instances.find(x=>x.id===name)||{id:name,nvars:4,dimacs:"p cnf 4 4\n1 2 3 0\n1 -2 4 0\n-1 3 4 0\n2 3 -4 0\n"},r=registry.instances.find(x=>x.alias==="EB-"+name),G=compile(src),hash={native:sha(J(G.network)),map:sha(J(G.source_map)),cnf:sha(src.dimacs)},N=J(G.network).length*8;if(r&&(hash.native!==r.sha256||hash.map!==r.source_map_sha256||hash.cnf!==r.source_cnf.sha256||N!==r.N_bits||src.dimacs.length*8!==r.source_cnf.N_bits))throw Error("auth");let ct=fresh(),S=study(G.network,ct,1e7,"cache");if(!S.results)throw Error("no matching chart "+name);let gauge=r?S.representatives[10]:S.H[0];if(!S.H.includes(gauge))throw Error("gauge absent");if(S.signs[10]!==0&&r)throw Error("gauge sign");let C=chartOf(S,gauge),h=C.vars.length,root=scalar(fused(C.F,[]),h,[],{visits:0,cap:1e7}),arms=runArms(C.F,h,"overlap");
 let sat=null;if(!r){let W=0;for(let w=0;w<2**h;w++){let a=new Map(S.forced);a.set(gauge,0);C.vars.forEach((v,j)=>a.set(v,w>>j&1));if(!S.results.every(R=>R.W.includes(R.B.reduce((t,v,j)=>t|(a.get(v)<<j),0))))continue;for(let R of S.results){let b=R.B.reduce((t,v,j)=>t|(a.get(v)<<j),0);R.low.forEach((v,j)=>a.set(v,R.proof[b].yes[j]))}let bits=S.representatives.map((v,i)=>(a.get(v)||0)^S.signs[i]);if(!G.network.edges.every(([u,v,s])=>(bits[u]^bits[v])===s)||!G.network.types.every((t,i)=>{let b=bits.slice(4*i,4*i+4);return t==="E"?b.every(x=>x===b[0]):b.reduce((a,b)=>a+b,0)===2}))throw Error("SAT lift");sat={bits,checks:G.network.types.length+G.network.edges.length};break}}
 let cnf=null;if(r){let f=reindex(cnfFactors(src)),C=clauses(f.F),z=solve(C,[],1000000,10000);cnf={status:z.s,work:z.W,check:z.s==="UNSAT"?check(C,z.t):null}}
 out.push({name,hash,N,source:r||src,gauge,vars:C.vars,chart:C.F,chartSHA:sha(J(C.F)),root,ct,local:{rows:S.rows,regions:S.comps,high:S.H.length,forced:S.forced,independent:S.independent,yes:S.yes,no:S.no},arms,sat,cnf,vertices:G.network.types.length,edges:G.network.edges.length})
 }return out}
