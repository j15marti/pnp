// Reproduce: node checker.js path/to/pinned/compile.js path/to/benchmarks.json path/to/instance-registry-v1.json
function sha(s){const K=[],H=[];for(let p=2;K.length<64;p++){let prime=true;for(let d=2;d*d<=p;d++)if(p%d===0){prime=false;break;}if(prime){if(H.length<8)H.push((Math.sqrt(p)%1*4294967296)|0);K.push((Math.cbrt(p)%1*4294967296)|0);}}let n=s.length,L=((n+9+63)>>6)<<6,b=new Uint8Array(L);for(let i=0;i<n;i++)b[i]=s.charCodeAt(i);b[n]=128;let bits=n*8;for(let i=0;i<8;i++){b[L-1-i]=bits%256;bits=Math.floor(bits/256);}let w=new Int32Array(64),r=(x,k)=>(x>>>k)|(x<<(32-k));for(let i=0;i<L;i+=64){for(let j=0;j<16;j++)w[j]=(b[i+4*j]<<24)|(b[i+4*j+1]<<16)|(b[i+4*j+2]<<8)|b[i+4*j+3];for(let j=16;j<64;j++){let x=w[j-15],y=w[j-2];w[j]=(w[j-16]+(r(x,7)^r(x,18)^(x>>>3))+w[j-7]+(r(y,17)^r(y,19)^(y>>>10)))|0;}let[a,c,d,e,f,g,h,z]=H;for(let j=0;j<64;j++){let t=(z+(r(f,6)^r(f,11)^r(f,25))+((f&g)^(~f&h))+K[j]+w[j])|0,u=((r(a,2)^r(a,13)^r(a,22))+((a&c)^(a&d)^(c&d)))|0;z=h;h=g;g=f;f=(e+t)|0;e=d;d=c;c=a;a=(t+u)|0;}[a,c,d,e,f,g,h,z].forEach((v,j)=>H[j]=(H[j]+v)|0);}return H.map(x=>(x>>>0).toString(16).padStart(8,"0")).join("");}
function pivot(x){return x.toString(2).length-1}
function reduce(x,B,C){for(const [p,v] of B){C.xors++;if((x>>BigInt(p))&1n)x^=v;}return x}
function add(x,B,C){x=reduce(x,B,C);if(!x)return false;B.push([pivot(x),x]);B.sort((a,b)=>b[0]-a[0]);return true}
function rank(xs,C){let B=[];for(let x of xs)add(x,B,C);return B.length}
function normalize(G,C){
 let n=4*G.types.length,P=Array.from({length:n},(_,i)=>i),S=new Uint8Array(n),sz=new Int32Array(n).fill(1);
 function find(i){let j=i,s=0;while(P[j]!==j){C.dsuVisits++;s^=S[j];j=P[j];}return [j,s]}
 function union(a,b,t){let [u,s]=find(a),[v,r]=find(b);if(u===v)return (s^r)===t;if(sz[u]<sz[v]){let x=u;u=v;v=x;}P[v]=u;S[v]=s^r^t;sz[u]+=sz[v];return true}
 for(let i=0;i<G.types.length;i++)if(G.types[i]==="E")for(let j=1;j<4;j++)if(!union(4*i,4*i+j,0))return {terminal:"UNSAT"};
 for(const [a,b,t] of G.edges)if(!union(a,b,t))return {terminal:"UNSAT"};
 let roots=new Map(),fs=[],owners=[];
 for(let i=0;i<G.types.length;i++)if(G.types[i]==="B"){let a=[];for(let j=0;j<4;j++){let [u,s]=find(4*i+j);if(!roots.has(u))roots.set(u,roots.size+1);a.push((1n<<BigInt(roots.get(u)))^BigInt(s));}fs.push(a);owners.push(i);}
 let B=[];
 for(let a of fs){let r=reduce(a.reduce((x,y)=>x^y,0n),B,C);if(r===1n)return {terminal:"UNSAT"};if(r)add(r,B,C);}
 let dict=new Map(), forms=[],clauses=[],clauseOwners=[],taut=0;
 function lit(a){a=reduce(a,B,C);let s=Number(a&1n),v=a^BigInt(s);if(!v)return s?"TRUE":"FALSE";if(!dict.has(v)){dict.set(v,forms.length+1);forms.push(v);}let j=dict.get(v);return s?-j:j}
 for(let i=0;i<fs.length;i++){let a=fs[i],u=lit(a[0]^a[1]),v=lit(a[0]^a[2]);if(u==="TRUE"||v==="TRUE"||typeof u==="number"&&u===-v){taut++;continue;}let q=[u,v].filter(x=>x!=="FALSE");if(!q.length)return {terminal:"UNSAT"};if(q[0]===q[1])q.pop();clauses.push(q);clauseOwners.push(owners[i]);}
 // Drop unused characters to avoid unrelated syndrome equations.
 let used=[...new Set(clauses.flat().map(Math.abs))].sort((a,b)=>a-b),ix=new Map(used.map((x,i)=>[x,i+1]));forms=used.map(x=>forms[x-1]);clauses=clauses.map(q=>q.map(x=>Math.sign(x)*ix.get(Math.abs(x))));
 let R=[],H=[];
 for(let j=0;j<forms.length;j++){let a=forms[j],t=1n<<BigInt(j);for(let [p,v,w] of R){C.xors++;if((a>>BigInt(p))&1n){a^=v;t^=w;}}if(!a)H.push(t);else{R.push([pivot(a),a,t]);R.sort((a,b)=>b[0]-a[0]);}}
 let cols=Array(forms.length).fill(0n);for(let k=0;k<H.length;k++){let r=H[k];for(let j=0;j<forms.length;j++){C.columnTests++;if((r>>BigInt(j))&1n)cols[j]|=1n<<BigInt(k);}}
 return {roots:roots.size,parityRank:B.length,chars:forms.length,imageRank:R.length,H,cols,clauses,clauseOwners,taut,forms};
}
function components(n,clauses){let P=Array.from({length:n},(_,i)=>i);function f(i){while(P[i]!==i)i=P[i];return i}for(let q of clauses)if(q.length===2){let a=f(Math.abs(q[0])-1),b=f(Math.abs(q[1])-1);P[b]=a;}let M=new Map();for(let i=0;i<n;i++){let r=f(i);if(!M.has(r))M.set(r,{vs:[],qs:[],owners:[]});M.get(r).vs.push(i);}for(let j=0;j<clauses.length;j++){let q=clauses[j],c=M.get(f(Math.abs(q[0])-1));c.qs.push(q);c.owners.push(j);}return [...M.values()].map(c=>{let m=new Map(c.vs.map((v,j)=>[v,j+1]));return {...c,qs:c.qs.map(q=>q.map(x=>Math.sign(x)*m.get(Math.abs(x)-1)))};})}
function good(qs,w,C){for(let q of qs){C.clauseChecks++;if(!q.some(x=>Boolean((w>>BigInt(Math.abs(x)-1))&1n)===(x>0)))return false;}return true}
function syn(w,cols,C){let r=0n;for(let i=0;i<cols.length;i++){C.columnTests++;if((w>>BigInt(i))&1n)r^=cols[i];}return r}
function reach(n,qs,C){let a=Array.from({length:2*n},()=>[]),id=x=>2*(Math.abs(x)-1)+(x<0?1:0);for(let q of qs){let u=id(q[0]),v=id(q[q.length-1]);a[u^1].push(v);a[v^1].push(u);}
 let R=[];for(let u=0;u<2*n;u++){let seen=new Uint8Array(2*n),Q=[u];seen[u]=1;for(let k=0;k<Q.length;k++)for(let v of a[Q[k]]){C.implicationVisits++;if(!seen[v]){seen[v]=1;Q.push(v);}}R.push(seen);}return R}
function feasible(n,qs,C){let R=reach(n,qs,C);return !Array.from({length:n},(_,i)=>i).some(i=>R[2*i][2*i+1]&&R[2*i+1][2*i]);}
function model(n,qs,C){if(!feasible(n,qs,C))return null;let p=qs.slice(),w=0n;for(let i=1;i<=n;i++){let q=p.concat([[-i]]);if(feasible(n,q,C))p=q;else{p.push([i]);w|=1n<<BigInt(i-1);}}if(!good(qs,w,C))throw Error("2SAT lift");return w}
function rankOne(qs,cols,C){let n=cols.length,w=model(n,qs,C),out=new Map();if(w===null)return out;let s=syn(w,cols,C);out.set(s,w);let R=reach(n,qs,C),groups=[],seen=new Set();for(let i=0;i<n;i++)if(!seen.has(i)){let g=[];for(let j=0;j<n;j++)if((R[2*i][2*j]&&R[2*j][2*i])||(R[2*i][2*j+1]&&R[2*j+1][2*i])){g.push(j);seen.add(j);}groups.push(g);}
 for(let g of groups){let d=g.reduce((a,j)=>a^cols[j],0n);if(!d)continue;let i=g[0],p=(w>>BigInt(i))&1n?-(i+1):i+1;let t=model(n,qs.concat([[p]]),C);if(t===null)continue;
 // Follow SCC-pair flips toward the alternate model; sink argument guarantees progress.
 let u=w;while(u!==t){let moved=false;for(let h of groups){if(!((u^t)>>BigInt(h[0])&1n))continue;let z=u;for(let j of h)z^=1n<<BigInt(j);if(good(qs,z,C)){u=z;moved=true;let v=syn(u,cols,C);if(v!==s){out.set(v,u);return out;}break;}}if(!moved)throw Error("SCC path");}throw Error("odd SCC not crossed");
 }return out;}
function enumSupport(qs,cols,C){let S=new Map();for(let w=0n;w<(1n<<BigInt(cols.length));w++){C.words++;if(good(qs,w,C)){let s=syn(w,cols,C);if(!S.has(s))S.set(s,w);}}return S}
function isAffine(S,C){if(!S.size)return false;let o=S.keys().next().value,B=[];for(let s of S.keys())add(s^o,B,C);return BigInt(S.size)===(1n<<BigInt(B.length))}
function ledger(){return {dsuVisits:0,xors:0,columnTests:0,clauseChecks:0,implicationVisits:0,words:0,pairTests:0}}
function fiber(X,C,cap=16){if(X.terminal)return {decision:X.terminal};let cs=components(X.chars,X.clauses),B=[],origin=0n,done=[],left=[],sizes={},ranks={},maxSupport=0;
 for(let c of cs){let cols=c.vs.map(v=>X.cols[v]),r=rank(cols,C);sizes[c.vs.length]=(sizes[c.vs.length]||0)+1;ranks[r]=(ranks[r]||0)+1;let S=r<=1?rankOne(c.qs,cols,C):c.vs.length<=cap?enumSupport(c.qs,cols,C):null;if(S&&!S.size)return {decision:"UNSAT",reason:"empty local component",owners:c.owners};if(S)maxSupport=Math.max(maxSupport,S.size);left.push({...c,S});}
 let rounds=0,absorbed=0;while(true){let change=false;rounds++;let next=[];for(let c of left){if(!c.S){next.push(c);continue;}let Q=new Map();for(let s of c.S.keys()){let r=reduce(s,B,C);if(!Q.has(r))Q.set(r,s);}if(!isAffine(Q,C)){next.push(c);continue;}let prior=B.slice(),prevOrigin=origin,o=Q.values().next().value;origin^=o;for(let s of Q.values())add(s^o,B,C);done.push({c,prior,prevOrigin});absorbed++;change=true;}left=next;if(!change)break;}
 // Check affine hull of all remaining exact supports (only if all acquired).
 let decision="UNKNOWN",reason="nonaffine quotient survives",witness=null;
 if(left.every(c=>c.S)){let hull=B.slice(),o=origin;for(let c of left){let s0=c.S.keys().next().value;o^=s0;for(let s of c.S.keys())add(s^s0,hull,C);}if(reduce(o,hull,C)!==0n){decision="UNSAT";reason="affine hull excludes zero";}}
 if(!left.length){if(reduce(origin,B,C)!==0n){decision="UNSAT";reason="exact affine sum excludes zero";}else{decision="SAT";reason="exact affine sum";let t=0n,w=0n;for(let j=done.length-1;j>=0;j--){let {c,prior,prevOrigin}=done[j],hit=false;for(let [s,z] of c.S){if(reduce(t^s^prevOrigin,prior,C)===0n){t^=s;for(let k=0;k<c.vs.length;k++)if((z>>BigInt(k))&1n)w|=1n<<BigInt(c.vs[k]);hit=true;break;}}if(!hit)throw Error("reverse fiber lift");}if(t||syn(w,X.cols,C)||!good(X.clauses,w,C))throw Error("global lift");witness=w.toString(16);}}
 let remRanks={},remSizes={};for(let c of left){if(!c.S){remSizes.unknown=(remSizes.unknown||0)+1;continue;}let Q=new Set([...c.S.keys()].map(s=>reduce(s,B,C))),o=Q.values().next().value,r=rank([...Q].map(s=>s^o),C);remRanks[r]=(remRanks[r]||0)+1;remSizes[Q.size]=(remSizes[Q.size]||0)+1;}
 return {decision,reason,components:cs.length,sizes,ranks,absorbed,absorbedRank:B.length,rounds,remaining:left.length,remRanks,remSizes,maxSupport,witness,ownerTokensDischarged:done.reduce((a,d)=>a+d.c.owners.length,0)};
}
function metrics(F){let qs=F.dimacs.trim().split("\n").slice(1).map(s=>s.trim().split(/\s+/).map(Number).slice(0,-1));let hist={},signed=[];for(let q of qs){let a=q.filter(x=>x>0).length,b=q.length-a;hist[`${a}/${b}`]=(hist[`${a}/${b}`]||0)+1;signed.push({sat:q,unsat:q.map(x=>-x),allTrue:a,allFalse:b,squaredTrue:a,squaredFalse:b,mod3True:a%3,mod3False:b%3});}return {hist,tableHash:sha(JSON.stringify(signed)+"\n"),rows:signed.length};}
function controls(){let C=ledger(),seed=197123,rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n},cases=0,counts={zero:0,one:0,two:0};for(let n=2;n<=8;n++)for(let k=0;k<60;k++){let qs=Array.from({length:2*n},()=>Array.from({length:2},()=> (rand(2)?1:-1)*(1+rand(n)))),cols=Array.from({length:n},()=>BigInt(rand(2)));let a=rankOne(qs,cols,C),b=enumSupport(qs,cols,C);if(a.size!==b.size||[...a].some(([s,w])=>!b.has(s)||syn(w,cols,C)!==s||!good(qs,w,C)))throw Error("rank1 differential");counts[["zero","one","two"][a.size]]++;cases++;}
 // High global rank, independent components of rank one, SAT and UNSAT controls.
 let pairs=[];for(let k of [8,32,128,512])for(let unsat of [false,true]){let qs=[],cols=[];for(let i=0;i<k;i++){let a=2*i+1,b=a+1;qs.push([a,b],[-a,b]);cols.push(1n<<BigInt(i),0n);}if(unsat){qs.push([1]);qs.push([3]);cols[0]=1n<<BigInt(k);cols[2]=1n<<BigInt(k+1);}let c=ledger(),res=fiber({chars:cols.length,cols,clauses:qs},c);if(res.decision!==(unsat?"UNSAT":"SAT"))throw Error("scaling pair");pairs.push({k,unsat,...res,cost:c});}return {cases,counts,cost:C,pairs};}
function run(compile,corpus,registry){let result={format:"affine-fiber-v1",guard:"EMPTY",residual:"ROOT",benchmarks:[],controls:null};for(let name of ["JOINT-24","RANDOM-3CNF-40"]){let F=corpus.instances.find(x=>x.id===name),reg=registry.instances.find(x=>x.alias==="EB-"+name),G=compile(F),raw=JSON.stringify(G.network)+"\n",hash=sha(raw),cnfhash=sha(F.dimacs),maphash=sha(JSON.stringify(G.source_map)+"\n");if(hash!==reg.sha256||raw.length*8!==reg.N_bits||cnfhash!==reg.source_cnf.sha256||maphash!==reg.source_map_sha256)throw Error("auth "+name);let C=ledger(),X=normalize(G.network,C),r=fiber(X,C);result.benchmarks.push({name,hash,N:raw.length*8,cnfhash,maphash,roots:X.roots,parityRank:X.parityRank,chars:X.chars,imageRank:X.imageRank,dependencies:X.H?.length,clauses:X.clauses?.length,taut:X.taut,...r,cost:C,companionMetrics:metrics(F),ownerMapHash:sha(JSON.stringify(X.clauseOwners)+"\n")});}
 result.controls=controls();return result;}

function pairPilot(X,f){let C=f.ledger(),cs=f.components(X.chars,X.clauses),rows=[],B=[],origin=0n,records=[],periodTests=0,pairVisits=0,sumVisits=0,joins=0,periodRows=0,baseRank=0;
 function periods(S){let a=S.values().next().value,P=[];for(let b of S){let d=a^b;if(!d)continue;let ok=true;for(let c of S){periodTests++;if(!S.has(c^d)){ok=false;break}}if(ok)f.add(d,P,C);}return P}
 function support(c){let cols=c.vs.map(v=>X.cols[v]);return new Set((f.rank(cols,C)<=1?f.rankOne(c.qs,cols,C):f.enumSupport(c.qs,cols,C)).keys())}
 function project(s){return new Set([...s].map(x=>f.reduce(x,B,C)))}
 function basis(S){let o=S.values().next().value,T=[];for(let s of S)f.add(s^o,T,C);return T}
 function periodClose(){let changed=false;for(let r of rows){r.S=project(r.S);let P=periods(r.S);if(P.length){for(let [,v] of P)if(f.add(v,B,C)){periodRows++;changed=true;records.push({type:"period",owners:r.owners,rank:B.length,vector:v.toString(16)});}}}if(changed)for(let r of rows)r.S=project(r.S);return changed}
 for(let c of cs){let S=support(c);if(!S.size)throw Error("empty comp");rows.push({S,owners:c.owners.map(i=>X.clauseOwners[i])});}
 while(periodClose()){}baseRank=B.length;
 let rounds=0,stop="no pair with new period";while(true){rounds++;let hit=null;let bs=rows.map(r=>basis(r.S));
  for(let i=0;i<rows.length&&!hit;i++)for(let j=i+1;j<rows.length;j++){pairVisits++;let a=rows[i],b=rows[j];if(a.S.size===1||b.S.size===1)continue;let T=bs[i].slice();for(let [,v] of bs[j])f.add(v,T,C);if(T.length===bs[i].length+bs[j].length)continue;
    let S=new Set();for(let x of a.S)for(let y of b.S){sumVisits++;S.add(x^y);}if(S.size>256)continue;let P=periods(S);if(P.length){hit={i,j,S,P};break;}}
  if(!hit)break;let {i,j,S,P}=hit,a=rows[i],b=rows[j];let before=B.length;for(let [,v] of P)if(f.add(v,B,C))periodRows++;records.push({type:"pair",owners:[a.owners,b.owners],supportSizes:[a.S.size,b.S.size,S.size],rankDelta:B.length-before,vectors:P.map(x=>x[1].toString(16))});rows[i]={S:project(S),owners:a.owners.concat(b.owners)};rows.splice(j,1);joins++;while(periodClose()){}if(joins>=64){stop="64-join pilot cap";break;}}
 let dist={};for(let r of rows)dist[r.S.size]=(dist[r.S.size]||0)+1;
 return {baseRank,finalPeriodRank:B.length,joins,rounds,stop,dist,periodTests,pairVisits,sumVisits,records,cost:C};
}
const fs=require('fs'),c=fs.readFileSync(process.argv[2],'utf8'),compile=new Function(c.slice(c.indexOf('function compile(instance)'),c.indexOf('function auditLocal()'))+';return compile')(),corpus=JSON.parse(fs.readFileSync(process.argv[3])),registry=JSON.parse(fs.readFileSync(process.argv[4])),f={sha,normalize,components,enumSupport,rankOne,ledger,rank,reduce,add,isAffine};let out=[];for(let name of ['JOINT-24','RANDOM-3CNF-40']){let F=corpus.instances.find(x=>x.id===name),R=registry.instances.find(x=>x.alias==='EB-'+name),G=compile(F).network,s=JSON.stringify(G)+'\n';if(sha(s)!==R.sha256||s.length*8!==R.N_bits)throw Error('auth');out.push({name,hash:R.sha256,N:R.N_bits,...pairPilot(normalize(G,ledger()),f)});}console.log(JSON.stringify(out,null,2));
