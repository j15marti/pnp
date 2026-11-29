// Native root pilot, uses pinned compiler, corpus and registry. No native terminal certification.
const fs=require("node:fs"), seedResearch=require("./seed.js"), sha256=require("./sha.js");
function native(G,seedResearch,sha256){
 const {bit,has,top,indices,xor,rank,support}=seedResearch(),n=G.types.length*4,P=Int32Array.from({length:n},(_,i)=>i),D=new Uint8Array(n),sz=new Int32Array(n).fill(1);
 function find(a){let x=0;while(P[a]!==a){x^=D[a];a=P[a]}return [a,x]}
 function join(a,b,t){let [p,x]=find(a),[q,y]=find(b);if(p===q){if((x^y)!==t)throw Error("wire contradiction");return}if(sz[p]<sz[q])[p,q]=[q,p];P[q]=p;D[q]=x^y^t;sz[p]+=sz[q]}
 const used=new Set(),pairs=new Set();for(const [a,b,t] of G.edges){let u=a>>2,v=b>>2,k=Math.min(u,v)+":"+Math.max(u,v);if(u===v||used.has(a)||used.has(b)||pairs.has(k)||a<0||b<0||a>=n||b>=n||!(t===0||t===1))throw Error("bad network");used.add(a);used.add(b);pairs.add(k);join(a,b,t)}
 if(used.size!==n)throw Error("degree");
 for(let v=0;v<G.types.length;v++)if(G.types[v]==="E")for(let j=1;j<4;j++)join(4*v,4*v+j,0);
 const roots=new Map(),B=[];for(let v=0;v<G.types.length;v++)if(G.types[v]==="B"){const vals=[];for(let j=0;j<4;j++){let [p,x]=find(4*v+j);if(!roots.has(p))roots.set(p,roots.size);vals.push([bit(roots.get(p)),x])}B.push({owner:v,vals})}
 const combine=vs=>[xor(vs.map(v=>v[0])),vs.reduce((a,v)=>a^v[1],0)],basis=new Map();
 function affReduce(a){let [x,c]=a;for(const p of [...basis.keys()].sort((a,b)=>b-a))if(has(x,p)){let [y,d]=basis.get(p);x^=y;c^=d}return [x,c]}
 for(const b of B){const [x,c]=affReduce(combine(b.vals));if(!x){if(c)throw Error("parity contradiction")}else basis.set(top(x),[x,c])}
 const obs=[],om=new Map(),clauses=[],owners=new Map();
 function observation(a){const [x,c]=affReduce(a),key=x.toString(16)+":"+c;if(!om.has(key)){om.set(key,obs.length);obs.push([x,c])}return om.get(key)+1}
 for(const {owner,vals:v} of B){let c=[observation(combine([v[0],v[1]])),observation(combine([v[0],v[2]]))].sort((a,b)=>a-b),key=c.join(",");if(!owners.has(key)){clauses.push(c);owners.set(key,[])}owners.get(key).push(owner)}
 const eb=new Map(),eq=[],rhs=[];
 for(let j=0;j<obs.length;j++){let [x,c]=obs[j],rel=bit(j);while(x&&eb.has(top(x))){let [a,b,d]=eb.get(top(x));x^=a;c^=b;rel^=d}if(x)eb.set(top(x),[x,c,rel]);else{eq.push(rel);rhs.push(c)}}
 const H=Array(obs.length).fill(0n);let target=0n;for(let k=0;k<eq.length;k++){if(rhs[k])target|=bit(k);for(const i of indices(eq[k]))H[i]|=bit(k)}
 const p=Array.from({length:obs.length},(_,i)=>i);function f(i){while(p[i]!==i)i=p[i];return i}
 for(const c of clauses)p[f(c[0]-1)]=f(c[1]-1);
 const cm=new Map();for(let i=0;i<obs.length;i++){let k=f(i);if(!cm.has(k))cm.set(k,[]);cm.get(k).push(i)}
 const groups=[...cm.values()],gid=Array(obs.length);groups.forEach((g,i)=>g.forEach(v=>gid[v]=i));
 const Cg=groups.map(()=>[]);for(const c of clauses)Cg[gid[c[0]-1]].push(c);
 const cb=new Map(),wgen=[];let depCount=0,partialEvents=0;
 for(let i=0;i<H.length;i++){let x=H[i],r=bit(i);while(x&&cb.has(top(x))){const [a,b]=cb.get(top(x));x^=a;r^=b}if(x){cb.set(top(x),[x,r]);continue}depCount++;const sums=new Map();for(const j of indices(r)){sums.set(gid[j],(sums.get(gid[j])||0n)^H[j]);partialEvents++}for(const a of sums.values())if(a)wgen.push(a)}
 const W=rank(wgen),wp=[...W.keys()].sort((a,b)=>b-a);function reduce(x){for(const p of wp)if(has(x,p))x^=W.get(p);return x}
 const qH=H.map(reduce),qtarget=reduce(target),qb=new Map();
 for(let i=0;i<qH.length;i++){let x=qH[i],r=bit(i);while(x&&qb.has(top(x))){let [a,b]=qb.get(top(x));x^=a;r^=b}if(x)qb.set(top(x),[x,r])}
 let x=qtarget,r=0n;while(x&&qb.has(top(x))){let [a,b]=qb.get(top(x));x^=a;r^=b}
 const required=groups.map(()=>0n);for(const i of indices(r))required[gid[i]]^=qH[i];
 const local=[],stats={carrier:roots.size,parityRank:basis.size,balanceOwners:B.length,observations:obs.length,binaryClauses:clauses.length,syndromeRank:eq.length,groups:groups.length,sharedRank:W.size,privateRank:qb.size,dependencyCircuits:depCount,partialEvents,attempts:0,localUnknown:0,localEmpty:0,maxLocalRank:0,maxGroupSize:0,localSupportTotal:0,filteredSupportTotal:0,transitions:0,peak:1};
 for(let i=0;i<groups.length;i++){const g=groups[i],ren=new Map(g.map((v,j)=>[v+1,j+1])),c=Cg[i].map(cl=>cl.map(l=>ren.get(l))),h=g.map(j=>H[j]),s=support(g.length,c,h,20000,4);
  stats.maxGroupSize=Math.max(stats.maxGroupSize,g.length);stats.maxLocalRank=Math.max(stats.maxLocalRank,s.r);stats.attempts+=s.attempts;if(s.status!=="OK"){stats.localUnknown++;continue}
  stats.localSupportTotal+=s.S.size;let filtered=[...s.S.keys()].filter(t=>reduce(t)===required[i]);stats.filteredSupportTotal+=filtered.length;if(!filtered.length)stats.localEmpty++;local.push({i,S:filtered});
 }
 const chartHash=sha256(JSON.stringify({obs:obs.map(([a,c])=>[a.toString(16),c]),clauses,eq:eq.map(a=>a.toString(16)),rhs,owners:[...owners]})+"\n");
 if(x||stats.localEmpty)return {...stats,chartHash,status:"UNSAT_CANDIDATE",reason:x?"quotient inconsistent":"local private tag impossible"};
 if(stats.localUnknown)return {...stats,chartHash,status:"UNKNOWN",reason:"local rank cap"};
 let beta=target;const sets=local.map(({S})=>{beta^=S[0];return S.map(t=>t^S[0])});if(reduce(beta))throw Error("shared target");
 let dp=new Set([0n]);for(const S of sets.sort((a,b)=>a.length-b.length)){let next=new Set();for(const a of dp)for(const b of S){stats.transitions++;next.add(a^b);if(next.size>4096||stats.transitions>500000)return {...stats,peak:Math.max(stats.peak,next.size),chartHash,status:"UNKNOWN",reason:"shared DP cap"}}dp=next;stats.peak=Math.max(stats.peak,dp.size)}
 return {...stats,chartHash,status:dp.has(beta)?"SAT_CANDIDATE":"UNSAT_CANDIDATE",reason:"complete shared DP"};
}
const c=fs.readFileSync(process.argv[2],"utf8"), compile=eval("("+c.slice(c.indexOf("function compile("),c.indexOf("function auditLocal"))+")");
const corpus=JSON.parse(fs.readFileSync(process.argv[3],"utf8")),registry=JSON.parse(fs.readFileSync(process.argv[4],"utf8"));
for(const alias of ["JOINT-24","RANDOM-3CNF-40"]){const i=corpus.instances.find(x=>x.id===alias),r=registry.instances.find(x=>x.alias==="EB-"+alias),G=compile(i).network,s=JSON.stringify(G)+"\n";if(sha256(s)!==r.sha256||s.length*8!==r.N_bits||sha256(i.dimacs)!==r.source_cnf.sha256)throw Error("hash");console.log(JSON.stringify({alias,hash:r.sha256,N:r.N_bits,...native(G,seedResearch,sha256)}));}
