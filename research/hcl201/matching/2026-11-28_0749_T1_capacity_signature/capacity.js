const study=function study(G,ct,cap=1e7,mode='clique'){
 const n=G.types.length*4,adj=Array.from({length:n},()=>[]),vtx=new Set(),port=new Set();
 function arc(a,b,s){adj[a].push([b,s]);adj[b].push([a,s])}
 for(let [a,b,s] of G.edges){let u=a>>2,v=b>>2,key=[Math.min(u,v),Math.max(u,v)].join(",");if(a<0||b<0||a>=n||b>=n||u===v||vtx.has(key)||port.has(a)||port.has(b)||!(s===0||s===1))throw Error("strict");vtx.add(key);port.add(a);port.add(b);arc(a,b,s)}
 if(port.size!==n||G.types.some(t=>t!=="E"&&t!=="B"))throw Error("strict");
 for(let v=0;v<G.types.length;v++)if(G.types[v]==="E")for(let j=1;j<4;j++)arc(4*v,4*v+j,0);
 const r=Array(n).fill(-1),p=Array(n).fill(0);let nr=0;
 for(let i=0;i<n;i++)if(r[i]<0){nr++;r[i]=i;let Q=[i];for(let u of Q)for(let [v,s] of adj[u]){ct.transport++;if(r[v]<0){r[v]=i;p[v]=p[u]^s;Q.push(v)}else if(p[v]!== (p[u]^s))return {status:"transport-NO"}}}
 let rows=[],seen=new Map();
 for(let v=0;v<G.types.length;v++)if(G.types[v]==="B"){let P=Array.from({length:4},(_,i)=>[r[v*4+i],p[v*4+i]]),S=[...new Set(P.map(x=>x[0]))].sort((a,b)=>a-b),mask=0;
 for(let w=0;w<2**S.length;w++){ct.rows++;if(P.reduce((s,[x,b])=>s+(((w>>S.indexOf(x))&1)^b),0)===2)mask|=1<<w}
 if(!mask)return {status:"local-NO"};let key=JSON.stringify([S,mask]);if(seen.has(key)){rows[seen.get(key)].owners.push(v);continue}seen.set(key,rows.length);rows.push({P,S,mask,owners:[v]})}
 // early exact row support closure (fixed values). Return partial only if any pins: handled by complete local re-enumeration on controls.
 const pins=new Map();let changed=true;
 while(changed){changed=false;for(let R of rows){let a=[];for(let w=0;w<2**R.S.length;w++){ct.closure++;if((R.mask>>w&1)&&R.S.every((x,j)=>!pins.has(x)||pins.get(x)===(w>>j&1)))a.push(w)}if(!a.length)return {status:"closure-NO"};for(let j=0;j<R.S.length;j++)if(!pins.has(R.S[j])&&a.every(w=>(w>>j&1)===(a[0]>>j&1))){pins.set(R.S[j],a[0]>>j&1);changed=true}}}
 const occ=new Map();for(let i=0;i<rows.length;i++)for(let [x,s] of rows[i].P)if(!pins.has(x)){if(!occ.has(x))occ.set(x,[]);occ.get(x).push([i,s])}
 const H=[...occ.keys()].filter(x=>occ.get(x).length>2).sort((a,b)=>a-b),hi=new Set(H),links=rows.map(()=>[]);for(let a of occ.values())if(a.length===2){links[a[0][0]].push(a[1][0]);links[a[1][0]].push(a[0][0])}
 const comps=[],visited=new Set();for(let i=0;i<rows.length;i++)if(!visited.has(i)){let Q=[i];visited.add(i);for(let j of Q)for(let k of links[j])if(!visited.has(k)){visited.add(k);Q.push(k)}Q.sort((a,b)=>a-b);let B=[...new Set(Q.flatMap(j=>rows[j].S.filter(x=>hi.has(x))))].sort((a,b)=>a-b),low=[...new Set(Q.flatMap(j=>rows[j].S.filter(x=>!hi.has(x)&&!pins.has(x))))].sort((a,b)=>a-b);comps.push({Q,B,low})}
 // Deterministic integer graph diffusion only as a proposal/ranking. Exact components never changed by scores.
 let z=rows.map((_,i)=>BigInt(2*i-rows.length+1)),D=Math.max(1,...links.map(x=>x.length));
 for(let t=0;t<8;t++)z=z.map((x,i)=>{let y=BigInt(2*D-links[i].length)*x;for(let j of links[i]){ct.spectral++;y+=z[j]}return y});
 function match(A,del=-1){ct.calls++;let n=A.length,m=Array(n).fill(-1),p,b,used,bl;
 function lca(a,c){let s=new Set();while(true){a=b[a];s.add(a);if(m[a]===-1)break;a=p[m[a]]}while(true){c=b[c];if(s.has(c))return c;c=p[m[c]]}}
 function mark(v,B,x){while(b[v]!==B){bl[b[v]]=bl[b[m[v]]]=true;p[v]=x;x=m[v];v=p[m[v]]}}
 function find(root){used=Array(n).fill(false);p=Array(n).fill(-1);b=Array.from({length:n},(_,i)=>i);let Q=[root];used[root]=true;for(let v of Q)for(let u of A[v]){ct.match++;if(ct.match>cap)throw Error("CAP");if(u===del||b[v]===b[u]||m[v]===u)continue;if(u===root||(m[u]!==-1&&p[m[u]]!==-1)){let B=lca(v,u);bl=Array(n).fill(false);mark(v,B,u);mark(u,B,v);for(let i=0;i<n;i++)if(i!==del&&bl[b[i]]){b[i]=B;if(!used[i]){used[i]=true;Q.push(i)}}}else if(p[u]===-1){p[u]=v;if(m[u]===-1)return u;u=m[u];used[u]=true;Q.push(u)}}return -1}
 for(let i=0;i<n;i++)if(i!==del&&m[i]===-1){let v=find(i);while(v!==-1){let j=p[v],nv=j===-1?-1:m[j];m[v]=j;if(j!==-1)m[j]=v;v=nv}}
 return m}
 function count(m){return m.filter(x=>x>=0).length/2}
 function factor(C,w){let fixed=new Map(pins);C.B.forEach((x,j)=>fixed.set(x,w>>j&1));let idx=new Map(C.Q.map((x,i)=>[x,i])),E=[],privateBits=C.Q.map(()=>[]),target=C.Q.map(i=>2-rows[i].P.reduce((a,[x,s])=>a+(fixed.has(x)?fixed.get(x)^s:0),0)),aux=[];
 for(let x of C.low){let a=occ.get(x);if(a.length===1){let [i,s]=a[0];privateBits[idx.get(i)].push([x,s]);continue}let [[i,s],[j,t]]=a;let u=idx.get(i),v=idx.get(j);if(s===t)E.push({u,v,x,s,first:true});else{let h=target.length;target.push(1);privateBits.push([]);E.push({u,v:h,x,s,first:true},{u:h,v,x,s:t,first:false});aux.push(h)}}
 let inc=target.map(()=>[]);E.forEach((e,i)=>{inc[e.u].push(2*i);inc[e.v].push(2*i+1)});
 let mandatory=Array(2*E.length).fill(true),edges=E.map((_,i)=>[2*i,2*i+1]),I=[];
 for(let i=0;i<target.length;i++){let d=inc[i].length,g=Math.max(0,target[i]-privateBits[i].length),f=Math.min(d,target[i]);if(g>f)return {no:"interval",i,g,f};I.push([g,f]);for(let j=0;j<d-g;j++){let t=mandatory.length;mandatory.push(j<d-f);for(let a of inc[i])edges.push([a,t])}}
 let opt=mandatory.map((v,i)=>v?-1:i).filter(x=>x>=0),base=mandatory.length;
 let A;if(mode==="dummy"){let ds=opt.map((_,i)=>base+i);if(mandatory.filter(Boolean).length%2)ds.push(base+opt.length);opt.forEach((v,i)=>edges.push([v,ds[i]]));for(let i=0;i<ds.length;i++)for(let j=i+1;j<ds.length;j++)edges.push([ds[i],ds[j]]);A=Array.from({length:base+ds.length},()=>[]);}
 else {if(base%2)opt.push(base++);for(let i=0;i<opt.length;i++)for(let j=i+1;j<opt.length;j++)edges.push([opt[i],opt[j]]);A=Array.from({length:base},()=>[]);}
 for(let [u,v] of edges){A[u].push(v);A[v].push(u)}
 ct.graphNodes+=A.length;ct.graphEdges+=edges.length;
 let m=match(A),k=count(m);if(k*2<A.length){let D=new Set();for(let i=0;i<A.length;i++)if(count(match(A,i))===k)D.add(i);let S=new Set();for(let u of D)for(let v of A[u])if(!D.has(v))S.add(v);
 // independent certificate check using only graph and barrier, no matching solver.
 let seen=new Set(S),odd=0;for(let i=0;i<A.length;i++)if(!seen.has(i)){let Q=[i];seen.add(i);for(let u of Q)for(let v of A[u]){ct.dualCheck++;if(!seen.has(v)){seen.add(v);Q.push(v)}}odd+=Q.length%2}
 if(odd<=S.size)throw Error("barrier failed");return {no:"barrier",S:[...S].sort((a,b)=>a-b),odd,n:A.length}}
 for(let i=0;i<m.length;i++){ct.primalCheck++;if(m[i]<0||m[m[i]]!==i||!A[i].includes(m[i]))throw Error("invalid perfect matching")}
 let val=new Map(fixed),sum=target.map(()=>0);E.forEach((e,i)=>{let bit=Number(m[2*i]===2*i+1);sum[e.u]+=bit;sum[e.v]+=bit;if(e.first)val.set(e.x,bit^e.s);else if((val.get(e.x)^e.s)!==bit)throw Error("sign lift")});
 for(let i=0;i<target.length;i++){let a=target[i]-sum[i];if(a<0||a>privateBits[i].length)throw Error("slack");privateBits[i].forEach(([x,s],j)=>val.set(x,Number(j<a)^s))}
 for(let j of C.Q){ct.lift++;if(rows[j].P.reduce((s,[x,b])=>s+(val.get(x)^b),0)!==2)throw Error("lift")}
 return {yes:C.low.map(x=>val.get(x)),matching:m}}
 // Independent direct local truth check for small low supports, no graph matching.
 function direct(C,w){if(C.low.length>16)return null;let v=new Map(pins);C.B.forEach((x,j)=>v.set(x,w>>j&1));for(let l=0;l<2**C.low.length;l++){C.low.forEach((x,j)=>v.set(x,l>>j&1));let ok=true;for(let i of C.Q){ct.direct++;if(rows[i].P.reduce((a,[x,s])=>a+(v.get(x)^s),0)!==2){ok=false;break}}if(ok)return true}return false}
 const results=[];let maxB=0,yes=0,no=0,barriers=0,interval=0,independent=0,affine=0;const order=comps.map((C,i)=>i).sort((i,j)=>{let a=z[comps[i].Q[0]],b=z[comps[j].Q[0]];return a<b?-1:a>b?1:i-j});
 // Baseline natural component order; spectral ranking is only evaluated as permutation, not a speed claim.
 for(let i=0;i<comps.length;i++){let C=comps[i];let cache=new Map();maxB=Math.max(maxB,C.B.length);if(C.B.length>10)return {status:"UNKNOWN-boundary",maxB,H:H.length};let W=[],proof=[];for(let w=0;w<2**C.B.length;w++){let fixed=new Map(pins);C.B.forEach((x,j)=>fixed.set(x,w>>j&1));let req=C.Q.map(i=>2-rows[i].P.reduce((a,[x,s])=>a+(fixed.has(x)?fixed.get(x)^s:0),0)),total=C.Q.map(i=>rows[i].P.filter(([x])=>!fixed.has(x)).length),key=JSON.stringify(req),mirror=JSON.stringify(total.map((t,j)=>t-req[j]));ct.signature+=req.length;let a;
 if(mode==="cache"&&cache.has(key)){ct.hit++;let e=cache.get(key);a=e.a.yes?{yes:e.a.yes.slice(),reuse:e.w,mirror:false}:{no:"transport",reuse:e.w,mirror:false}}
 else if(mode==="cache"&&cache.has(mirror)){ct.hit++;ct.mirror++;let e=cache.get(mirror);a=e.a.yes?{yes:e.a.yes.map(b=>b^1),reuse:e.w,mirror:true}:{no:"transport",reuse:e.w,mirror:true}}
 else {a=factor(C,w);ct.fresh++;if(mode==="cache")cache.set(key,{a,w})}
 if(a.yes){let v=new Map(fixed);C.low.forEach((x,j)=>v.set(x,a.yes[j]));for(let i of C.Q){ct.cachedLift++;if(rows[i].P.reduce((s,[x,b])=>s+(v.get(x)^b),0)!==2)throw Error("cached lift");}}
 let b=direct(C,w),ok=!!a.yes;if(b!==null){independent++;if(b!==ok)throw Error("factor vs exact")}if(ok){yes++;W.push(w)}else{no++;if(a.no==="barrier")barriers++;else if(a.no==="interval")interval++}proof.push(a)}
 let basis=new Map();if(W.length){for(let w of W){let x=w^W[0];while(x){let k=31-Math.clz32(x);if(basis.has(k))x^=basis.get(k);else{basis.set(k,x);break}}}if(W.length===2**basis.size)affine++}
 results.push({owners:C.Q.map(j=>rows[j].owners),B:C.B,low:C.low,W,proof,affineRank:W.length&&W.length===2**basis.size?basis.size:null})}
 // Exact joined table solver, capped; local matching lifts stored. Independent table filtering is the proof method.
 let nodes=0;
 function solve(assign){if(++nodes>100000)return {unknown:true};let a=new Map(assign);let changed=true;while(changed){changed=false;for(let R of results){let W=R.W.filter(w=>{ct.join++;return R.B.every((x,j)=>!a.has(x)||a.get(x)===(w>>j&1))});if(!W.length)return {no:R.owners[0][0]};for(let j=0;j<R.B.length;j++)if(!a.has(R.B[j])&&W.every(w=>(w>>j&1)===(W[0]>>j&1))){a.set(R.B[j],W[0]>>j&1);changed=true}}}
 let x=H.find(x=>!a.has(x));if(x===undefined){for(let R of results){let w=R.B.reduce((s,x,j)=>s+(a.get(x)<<j),0);R.low.forEach((x,j)=>a.set(x,R.proof[w].yes[j]))}for(let [x,b] of pins)a.set(x,b);let bits=r.map((x,i)=>(a.get(x)||0)^p[i]);for(let [u,v,s] of G.edges)if((bits[u]^bits[v])!==s)throw Error("native edge");for(let v=0;v<G.types.length;v++){let a=bits.slice(4*v,4*v+4);if(G.types[v]==="E"?!a.every(x=>x===a[0]):a.reduce((s,x)=>s+x,0)!==2)throw Error("native vertex")}return {yes:[...a]}}
 let u=solve(new Map([...a,[x,0]]));if(u.yes||u.unknown)return u;let v=solve(new Map([...a,[x,1]]));if(v.yes||v.unknown)return v;return {x,children:[u,v]}}
 let tree=solve(new Map());
 // replay tree by separate propagation pass, accepting only explicitly exhausted branches.
 function checkTree(T,A){let a=new Map(A);while(true){let ch=false;for(let R of results){let S=R.W.filter(w=>{ct.replay++;for(let j=0;j<R.B.length;j++)if(a.has(R.B[j])&&a.get(R.B[j])!==(w>>j&1))return false;return true});if(!S.length)return true;for(let j=0;j<R.B.length;j++){let x=R.B[j];if(!a.has(x)&&S.every(w=>(w>>j&1)===(S[0]>>j&1))){a.set(x,S[0]>>j&1);ch=true}}}if(!ch)break}if(T.x===undefined||a.has(T.x))return false;return T.children.every((C,i)=>checkTree(C,new Map([...a,[T.x,i]])))}
 if(!tree.yes&&!tree.unknown&&!checkTree(tree,new Map()))throw Error("tree replay");
 return {status:tree.yes?"YES":tree.unknown?"UNKNOWN":"NO",nr,rows:rows.length,H:H.length,forced:[...pins],comps:comps.length,maxB,yes,no,barriers,interval,independent,affine,nodes,spectralOrder:order,tree,results}
};

const fresh=()=>Object.fromEntries(["transport","rows","closure","spectral","calls","match","graphNodes","graphEdges","dualCheck","primalCheck","lift","direct","join","replay","signature","hit","mirror","fresh","cachedLift"].map(k=>[k,0]));
function run(G,mode){let ct=fresh(),t=Date.now(),a=study(G,ct,1e7,mode);return {mode,ct,ms:Date.now()-t,...a}}

// Derived experimental harness from Monotone Exact-22 pinned 3a4c3c7694298776e5917ff3e991a6e59d715ad9. Standalone study(G,ct,cap,mode) and run(G,mode).
