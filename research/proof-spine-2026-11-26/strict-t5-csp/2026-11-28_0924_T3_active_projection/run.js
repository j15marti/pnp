const fs=require('node:fs');
const src=fs.readFileSync(process.argv[2],'utf8'),corpus=JSON.parse(fs.readFileSync(process.argv[3],'utf8')); const compile=new Function(src.slice(src.indexOf('function compile('),src.indexOf('function auditLocal('))+';return compile;')();
function sha(s){
 const K=[],H=[];for(let p=2;K.length<64;p++){let ok=true;for(let i=2;i*i<=p;i++)if(p%i===0){ok=false;break}if(ok){if(H.length<8)H.push((Math.sqrt(p)%1*4294967296)>>>0);K.push((Math.cbrt(p)%1*4294967296)>>>0)}}
 const len=s.length,sz=Math.ceil((len+9)/64)*64,b=new Uint8Array(sz);for(let i=0;i<len;i++){if(s.charCodeAt(i)>127)throw Error("ASCII only");b[i]=s.charCodeAt(i)}b[len]=128;let z=len*8;for(let i=0;i<8;i++){b[sz-1-i]=z%256;z=Math.floor(z/256)}
 const rr=(x,n)=>(x>>>n)|(x<<(32-n)),w=new Int32Array(64);
 for(let k=0;k<sz;k+=64){for(let j=0;j<16;j++){let i=k+4*j;w[j]=(b[i]<<24)|(b[i+1]<<16)|(b[i+2]<<8)|b[i+3]}for(let j=16;j<64;j++){let a=w[j-15],c=w[j-2];w[j]=(w[j-16]+(rr(a,7)^rr(a,18)^(a>>>3))+w[j-7]+(rr(c,17)^rr(c,19)^(c>>>10)))|0}
 let [a,c,d,e,f,g,h,i]=H;for(let j=0;j<64;j++){let t=(i+(rr(f,6)^rr(f,11)^rr(f,25))+((f&g)^(~f&h))+K[j]+w[j])|0,u=((rr(a,2)^rr(a,13)^rr(a,22))+((a&c)^(a&d)^(c&d)))|0;i=h;h=g;g=f;f=(e+t)|0;e=d;d=c;c=a;a=(t+u)|0}let q=[a,c,d,e,f,g,h,i];for(let j=0;j<8;j++)H[j]=(H[j]+q[j])>>>0
 }return H.map(x=>x.toString(16).padStart(8,"0")).join("")
}
function run(G,name,hash,N,sourceCNF){
 let start=Date.now(),cost={joins:0,hops:0,table:0,projection:0,rank:0,graph:0,spectral:0},n=G.types.length*4,p=Int32Array.from({length:n},(_,i)=>i),s=new Uint8Array(n);
 function find(x){let q=0;while(p[x]!==x){q^=s[x];x=p[x];cost.hops++}return [x,q]}
 function join(a,b,t){cost.joins++;let [u,i]=find(a),[v,j]=find(b);if(u===v){if((i^j)!==t)throw Error("conflict");return}if(u>v)[u,v]=[v,u];p[v]=u;s[v]=i^j^t}
 for(const [a,b,z] of G.edges)join(a,b,z);for(let v=0;v<G.types.length;v++)if(G.types[v]==="E")for(let j=1;j<4;j++)join(4*v,4*v+j,0);
 let ports=Array.from({length:n},(_,i)=>find(i)),f=[],keys=new Set(),deg=new Map();
 for(let v=0;v<G.types.length;v++)if(G.types[v]==="B"){let inc=ports.slice(4*v,4*v+4),scope=[...new Set(inc.map(z=>z[0]))].sort((a,b)=>a-b),a=[];for(let w=0;w<2**scope.length;w++){cost.table++;if(inc.reduce((q,[x,z])=>q+(((w>>scope.indexOf(x))&1)^z),0)===2)a.push(w)}
 let k=JSON.stringify([scope,a]);if(keys.has(k))continue;keys.add(k);f.push({scope,a,inc,owner:v});for(const [x] of inc)deg.set(x,(deg.get(x)||0)+1)}
 let H=[...deg].filter(([x,d])=>d>2).map(([x])=>x).sort((a,b)=>a-b),hs=new Set(H),id=new Map(H.map((x,i)=>[x,i+1]));
 let adj=new Map();for(let i=0;i<f.length;i++)for(let x of f[i].scope)if(!hs.has(x)){if(!adj.has(x))adj.set(x,[]);adj.get(x).push(i)}
 let seen=new Set(),regions=[],trace=[];
 for(let i=0;i<f.length;i++){if(seen.has(i))continue;let q=[i];seen.add(i);for(let j=0;j<q.length;j++)for(let x of f[q[j]].scope)if(!hs.has(x))for(let k of adj.get(x)||[])if(!seen.has(k)){seen.add(k);q.push(k)}
 let rows=q.map(k=>f[k]),B=[...new Set(rows.flatMap(r=>r.scope.filter(x=>hs.has(x))))].sort((a,b)=>a-b),D=B.filter(x=>rows.some(r=>r.inc.reduce((a,[y,z])=>a+(x===y?(z?-1:1):0),0)!==0));
 let low=[...new Set(rows.flatMap(r=>r.scope.filter(x=>!hs.has(x))))],local=rows.map(r=>({scope:r.scope,a:r.a}));
 while(low.length){let best=null;for(let x of low){let b=local.filter(z=>z.scope.includes(x)),scope=[...new Set(b.flatMap(z=>z.scope))].sort((a,b)=>a-b);if(!best||scope.length<best.scope.length||(scope.length===best.scope.length&&x<best.x))best={x,b,scope}}
 let {x,b,scope}=best;low=low.filter(y=>y!==x);if(!b.length)continue;if(scope.length>12)throw Error("projection cap");let S=scope.filter(y=>y!==x),a=[];for(let w=0;w<2**S.length;w++){let hit=false;for(let bit=0;bit<2;bit++){cost.projection++;if(b.every(z=>z.a.includes(z.scope.reduce((u,y,j)=>u|((y===x?bit:(w>>S.indexOf(y)&1))<<j),0))))hit=true}if(hit)a.push(w)}
 local=local.filter(z=>!b.includes(z));local.push({scope:S,a});trace.push({x,b,scope:S,a})}
 let words=[];if(B.length>12)throw Error("boundary cap");for(let w=0;w<2**B.length;w++){cost.projection++;if(local.every(z=>z.a.includes(z.scope.reduce((u,x,j)=>u|((w>>B.indexOf(x)&1)<<j),0))))words.push(w)}
 if(words.some(w=>!words.includes((2**B.length-1)^w)))throw Error("complement not verified");regions.push({owners:rows.map(r=>r.owner),B,D,words})
 }
 let F=[];for(let r of regions)for(let w=0;w<2**r.B.length;w++)if(!r.words.includes(w))F.push(r.B.map((x,j)=>(w>>j&1)?-id.get(x):id.get(x)));
 let gauge=H[0]??null;if(gauge!==null)F.push([-1]);const key=c=>[...new Set(c)].sort((a,b)=>a-b).join(",");F=[...new Map(F.map(c=>[key(c),c])).values()];const m=H.length;
 function up(db,ass,C,limit=1e7,nn=m){let A=new Int8Array(nn+1);function put(l){let i=Math.abs(l),z=l>0?1:-1;if(A[i]&&A[i]!==z)return false;A[i]=z;return true}for(let l of ass)if(!put(l))return {bad:true,A};
 for(;;){let change=false;for(let c of db){let u=0,last=0,hit=false;for(let l of c){if(++C.v>limit)return {cap:true,A};let z=A[Math.abs(l)];if(z===(l>0?1:-1)){hit=true;break}if(!z){u++;last=l}}if(hit)continue;if(u===0)return {bad:true,A};if(u===1){if(!put(last))return {bad:true,A};change=true}}if(!change)return {bad:false,A}}
 }
 function check(db,ass,C){let A=new Map();function put(l){let i=Math.abs(l),b=l>0;if(A.has(i))return A.get(i)===b;A.set(i,b);return true}for(let l of ass)if(!put(l))return true;for(;;){let Q=[];for(let i=db.length-1;i>=0;i--){let c=db[i],miss=[],ok=false;for(let j=c.length-1;j>=0;j--){let l=c[j];C.v++;if(!A.has(Math.abs(l)))miss.push(l);else if(A.get(Math.abs(l))===(l>0)){ok=true;break}}if(ok)continue;if(!miss.length)return true;if(miss.length===1)Q.push(miss[0])}let before=A.size;for(let l of Q)if(!put(l))return true;if(A.size===before)return false}}
 function reach(db){let ix=l=>l>0?l-1:m-l-1, a=Array.from({length:2*m},(_,i)=>new Set([i]));for(let c of db){if(c.length===1)a[ix(-c[0])].add(ix(c[0]));else if(c.length===2){a[ix(-c[0])].add(ix(c[1]));a[ix(-c[1])].add(ix(c[0]))}}for(let i=0;i<2*m;i++){let q=[...a[i]];for(let j=0;j<q.length;j++)for(let k of a[q[j]]){cost.graph++;if(!a[i].has(k)){a[i].add(k);q.push(k)}}}let path=(x,y)=>a[ix(x)].has(ix(y));let aliases=[],units=[];for(let i=1;i<=m;i++){let p=path(i,-i),q=path(-i,i);if(p&&q)return {bad:true,aliases,units};if(p)units.push(-i);if(q)units.push(i);for(let j=1;j<i;j++)for(let sign of [1,-1])if(path(i,sign*j)&&path(sign*j,i))aliases.push([i,sign*j])}return {bad:false,aliases,units}}
 function dim(R){let parent=Array.from({length:m+1},(_,i)=>i);function root(i){while(parent[i]!==i)i=parent[i];return i}function merge(a,b){a=root(a);b=root(b);if(a!==b)parent[Math.max(a,b)]=Math.min(a,b)}for(let l of R.units)merge(0,Math.abs(l));for(let [a,b] of R.aliases)merge(a,Math.abs(b));let active=regions.map(r=>new Set(r.D.map(x=>root(id.get(x))).filter(i=>i!==0)).size);cost.rank+=regions.reduce((a,r)=>a+r.D.length,0);return {global:new Set(H.map(x=>root(id.get(x))).filter(i=>i!==0)).size,active,sum:active.reduce((a,b)=>a+b,0),max:Math.max(0,...active)}}
 let early={v:0},u=up(F,[],early),baseReach=reach(F),base=dim(baseReach);
 // Exact incidence-graph diffusion as spectral proposal, not a forced semantic constraint.
 let scores=Array(m+1).fill(0),A=Array.from({length:m+1},()=>Array(m+1).fill(0));for(let r of regions){let d=r.D.map(x=>id.get(x));for(let i of d){scores[i]++;for(let j of d)if(i!==j){A[i][j]++;cost.spectral++}}}
 let spectral=scores.slice();for(let k=0;k<2;k++)spectral=spectral.map((v,i)=>v+A[i].reduce((q,a,j)=>{cost.spectral++;return q+a*spectral[j]},0));
 let candidates=[];for(let i=1;i<=m;i++)for(let j=i+1;j<=m;j++)for(let a of [i,-i])for(let b of [j,-j])candidates.push([a,b]);
 function arm(mode){let C={v:0},db=F.slice(),known=new Set(db.map(key)),learn=[],gain=[],prev=base,probes=0,terminal="UNKNOWN",passes=0;let cand=candidates.slice();
 if(mode!=="lex"){let score=mode==="spectral"?spectral:scores;cand.sort((a,b)=>score[Math.abs(b[0])]+score[Math.abs(b[1])]-score[Math.abs(a[0])]-score[Math.abs(a[1])]||key(a).localeCompare(key(b)))}
 const cap=1500000;outer:for(let pass=0;pass<4;pass++){passes++;let old=learn.length;for(let c of cand){if(known.has(key(c)))continue;probes++;let z=up(db,c.map(x=>-x),C,cap);if(z.cap)break outer;if(!z.bad)continue;db.push(c);known.add(key(c));learn.push(c);let R=reach(db);if(R.bad){terminal="UNSAT";break outer}let now=dim(R);if(now.sum<prev.sum||now.global<prev.global){gain.push({prefix:learn.length,global:now.global,sum:now.sum,max:now.max});prev=now}let t=up(db,[],C,cap);if(t.cap)break outer;if(t.bad){terminal="UNSAT";break outer}}if(learn.length===old)break}
 let chk={v:0},DB=F.slice();for(let c of learn){if(!check(DB,c.map(x=>-x),chk))throw Error("RUP replay failed");DB.push(c)}
 if(terminal==="UNSAT"&&!check(DB,[],chk)){let R=reach(DB);if(!R.bad)throw Error("terminal replay failed");let i=Array.from({length:m},(_,j)=>j+1).find(i=>check(DB,[i],chk)&&check(DB,[-i],chk));if(!i)throw Error("independent SCC conflict replay")}
 let last=gain.at(-1),prefix=last?learn.slice(0,last.prefix):[],dbp=F.concat(prefix),rr=reach(dbp);if(rr.bad)throw Error("unexpected prefix contradiction");let end=dim(rr);
 // independent implication checks, verify both violating assignments; guard fixed.
 for(let l of rr.units)if(!check(dbp,[-l],chk))throw Error("unit replay");
 for(let [a,b] of rr.aliases)if(!check(dbp,[a,-b],chk)||!check(dbp,[-a,b],chk))throw Error("alias replay");
 return {mode,terminal,probes,passes,discovery:C.v,verification:chk.v,learn,gain,aliases:rr.aliases,units:rr.units,global:end.global,activeSum:end.sum,activeMax:end.max,activeDims:end.active,rootDischargeAliases:rr.aliases,ablation:base.sum,productivePrefix:prefix.length}
 }
 let arms=m?[arm("lex"),arm("target"),arm("spectral")]:[];
 function tree(db,nn,cap){let C={v:0},nodes=0;function rec(ass){nodes++;let z=up(db,ass,C,cap,nn);if(z.cap)return {unknown:true};if(z.bad)return {leaf:true};let v=0;for(let i=1;i<=nn;i++)if(!z.A[i]){v=i;break}if(!v)return {witness:Array.from(z.A).slice(1).map(x=>x===1?1:0)};let a=rec(ass.concat(-v));if(a.witness||a.unknown)return a;let b=rec(ass.concat(v));if(b.witness||b.unknown)return b;return {v,a,b}}
 let t=rec([]),chk={v:0};function replay(z,ass){if(z.leaf)return check(db,ass,chk);return z.v&&!ass.includes(z.v)&&!ass.includes(-z.v)&&replay(z.a,ass.concat(-z.v))&&replay(z.b,ass.concat(z.v))}
 if(!t.witness&&!t.unknown&&!replay(t,[]))throw Error("tree replay");
 if(t.witness&&!db.every(c=>c.some(l=>Boolean(t.witness[Math.abs(l)-1])===(l>0))))throw Error("witness replay");
 return {tree:t,nodes,discovery:C.v,verification:chk.v,result:t.unknown?"UNKNOWN":t.witness?"SAT":"UNSAT"}
 }
 let rootTree=tree(F,m,600000),sourceTree=tree(sourceCNF.clauses,sourceCNF.n,600000);
 // matched strict-descent clause table feedback on gauged chart. No deduction/terminal from stalls.
 function feedback(mode){let X=Array(m+1).fill(0);for(let i=2;i<=m;i++)X[i]=(Math.imul(i,1103515245)>>>25)&1;let tests=0,changes=0,flips=[];
 function score(X){let bad=0,zero=0;for(let c of F){let k=0,z=0;for(let l of c){tests++;if(Boolean(X[Math.abs(l)])===(l>0)){k++;z+=l>0?1:-1}}if(!k)bad++;else if(((z%3)+3)%3===0)zero++}return [bad,zero]}
 for(let step=0;step<32;step++){let old=score(X),can=[];for(let i=gauge===null?1:2;i<=m;i++){X[i]^=1;let z=score(X);X[i]^=1;if(z[0]<old[0])can.push({i,z})}can.sort((a,b)=>a.z[0]-b.z[0]||a.i-b.i);if(!can.length)break;let first=can[0];if(mode==="residue"){can.sort((a,b)=>a.z[0]-b.z[0]||a.z[1]-b.z[1]||a.i-b.i);if(can[0].i!==first.i)changes++}X[can[0].i]^=1;flips.push(can[0].i)}return {mode,tests,changes,flips,final:score(X),decision:"NONE"}
 }
 let feedbackArms=[feedback("table"),feedback("residue")];let witness=null;
 if(rootTree.result==="SAT"){let A=new Map(H.map((x,i)=>[x,rootTree.tree.witness[i]]));for(let z of trace.slice().reverse()){let hit=false;for(let bit of [0,1]){A.set(z.x,bit);if(z.b.every(q=>q.a.includes(q.scope.reduce((u,x,i)=>u|((A.get(x)??0)<<i),0)))){hit=true;break}}if(!hit)throw Error("lift")}witness=ports.map(([x,z])=>(A.get(x)??0)^z);if(!G.edges.every(([a,b,s])=>(witness[a]^witness[b])===s))throw Error("edge check");for(let v=0;v<G.types.length;v++){let z=witness.slice(4*v,4*v+4);if(G.types[v]==="E"?!z.every(x=>x===z[0]):z.reduce((a,b)=>a+b,0)!==2)throw Error("vertex check")}}
 if(name==="SAT-CONTROL"&&(!witness||arms.some(a=>a.terminal==="UNSAT")))throw Error("SAT control");
 return {name,hash,N,H,gauge,regions,F,traceCount:trace.length,base,early:{cost:early.v,bad:u.bad,forced:Array.from(u.A).filter(x=>x).length},arms,cost,rootTree,sourceTree,feedbackArms,elapsedMs:Date.now()-start,witness}
}
for(const name of ['JOINT-24','RANDOM-3CNF-40','SAT-CONTROL']){const x=name==='SAT-CONTROL'?{nvars:3,dimacs:'p cnf 3 1\n1 2 3 0\n'}:corpus.instances.find(x=>x.id===name),c=compile(x),b=JSON.stringify(c.network)+'\n'; console.log(JSON.stringify(run(c.network,name,sha(b),b.length*8,{n:x.nvars,clauses:x.dimacs.trim().split('\n').slice(1).map(l=>l.split(/\s+/).map(Number).slice(0,-1))})));}
