function compile(instance){
 const lines=instance.dimacs.trimEnd().split("\n"),h=lines.shift().split(" ").map((s,i)=>i>=2?Number(s):s);if(h[2]!==instance.nvars||h[3]!==lines.length)throw Error("header");
 const n=instance.nvars,F=[],parents=[];let next=n;const add=(a,id)=>{F.push(a);parents.push(id)};
 lines.forEach((line,i)=>{const a=line.split(/\s+/).map(Number);if(a.pop()!==0)throw Error("clause");const id=i+1;if(!a.length){let v=++next;add([v,v,v],id);add([-v,-v,-v],id)}else if(a.length<=3){while(a.length<3)a.push(a[a.length-1]);add(a,id)}else{let prev=++next;add([a[0],a[1],prev],id);for(let j=2;j<a.length-2;j++){let t=++next;add([-prev,a[j],t],id);prev=t}add([-prev,a[a.length-2],a[a.length-1]],id)}});
 const types=[],used=[],edges=[],groups=new Map(),reps={},owners=[];
 const V=(t,owner)=>{types.push(t);used.push(0);owners.push(owner);return types.length-1};
 const P=v=>{if(used[v]>=4)throw Error("port");return 4*v+used[v]++};const E=(a,b,s=0)=>edges.push([a,b,s]);
 const wire=(a,b,s)=>{const v=Array.from({length:5},()=>V("E",["wire",a,b]));for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)if(i!==0||j!==1)E(P(v[i]),P(v[j]));E(a,P(v[0]),s);E(b,P(v[1]),0)};
 const occ=(id,s,p)=>{if(!groups.has(id))groups.set(id,[]);groups.get(id).push([p,s])};
 F.forEach(([a,b,c],i)=>{const L=x=>["x"+Math.abs(x),Number(x<0)],z="z"+i,T=[[L(a),L(b),[z,0]],[[z,1],L(c),["f",0]]];for(let j=0;j<2;j++)for(let k=0;k<2;k++){let v=V("B",["clause",parents[i],i,j,k]);for(const [id,s] of T[j])occ(id,s,P(v));occ("w"+i+"_"+j,0,P(v))}});
 for(const [id,O] of groups){reps[id]=O[0];if(O.length===2){wire(O[0][0],O[1][0],O[0][1]^O[1][1]);continue}const a=Array.from({length:(O.length-2)/2},()=>V("E",["carrier",id]));for(let i=1;i<a.length;i++)wire(P(a[i-1]),P(a[i]),0);let k=0;for(const v of a)while(used[v]<4){const [p,s]=O[k++];wire(P(v),p,s)}if(k!==O.length)throw Error("fanout")}
 const seen=new Set(),ports=new Set();for(const [a,b,s] of edges){let u=Math.floor(a/4),v=Math.floor(b/4),key=Math.min(u,v)+":"+Math.max(u,v);if(u===v||seen.has(key)||ports.has(a)||ports.has(b)||![0,1].includes(s))throw Error("graph");seen.add(key);ports.add(a);ports.add(b)}if(used.some(x=>x!==4)||ports.size!==4*types.length)throw Error("degree");
 return {network:{format:"STRICT-EB4-v1",types,edges},source_map:{original_n:n,ternary_clauses:F,original_clause_ids:parents,representative_ports:reps,vertex_provenance:owners}};
}

function sha(s){let K=[],H=[];for(let p=2;K.length<64;p++){let prime=true;for(let i=2;i*i<=p;i++)if(p%i===0){prime=false;break}if(!prime)continue;if(H.length<8)H.push((Math.sqrt(p)%1*4294967296)>>>0);K.push((Math.cbrt(p)%1*4294967296)>>>0)}let b=Array.from(s,c=>c.charCodeAt(0));if(b.some(x=>x>127))throw Error("ASCII");let l=b.length*8;b.push(128);while(b.length%64!==56)b.push(0);for(let j=7;j>=0;j--)b.push(Math.floor(l/2**(j*8))%256);const rr=(x,n)=>(x>>>n)|(x<<(32-n));for(let i=0;i<b.length;i+=64){let w=[];for(let j=0;j<16;j++)w.push((b[i+j*4]<<24)|(b[i+j*4+1]<<16)|(b[i+j*4+2]<<8)|b[i+j*4+3]);for(let j=16;j<64;j++){let x=w[j-15],y=w[j-2];w[j]=(w[j-16]+(rr(x,7)^rr(x,18)^(x>>>3))+w[j-7]+(rr(y,17)^rr(y,19)^(y>>>10)))|0}let [a,c,d,e,f,g,h,k]=H;for(let j=0;j<64;j++){let t=(k+(rr(f,6)^rr(f,11)^rr(f,25))+((f&g)^(~f&h))+K[j]+w[j])|0,u=((rr(a,2)^rr(a,13)^rr(a,22))+((a&c)^(a&d)^(c&d)))|0;[a,c,d,e,f,g,h,k]=[(t+u)|0,a,c,d,(e+t)|0,f,g,h]}H=H.map((x,j)=>(x+[a,c,d,e,f,g,h,k][j])>>>0)}return H.map(x=>x.toString(16).padStart(8,"0")).join("")}

function chart(net){
 const n=net.types.length*4,adj=Array.from({length:n},()=>[]),root=new Int32Array(n).fill(-1),sign=new Uint8Array(n);let visits=0,rows=0;
 const add=(a,b,s)=>{adj[a].push([b,s]);adj[b].push([a,s])};for(const [a,b,s] of net.edges)add(a,b,s);for(let i=0;i<net.types.length;i++)if(net.types[i]==="E")for(let j=1;j<4;j++)add(4*i,4*i+j,0);
 for(let a=0;a<n;a++)if(root[a]<0){root[a]=a;let q=[a];for(let j=0;j<q.length;j++){let u=q[j];for(const [v,s] of adj[u]){visits++;let z=sign[u]^s;if(root[v]<0){root[v]=a;sign[v]=z;q.push(v)}else if(sign[v]!==z)throw Error("parity")}}}
 const F=[];for(let i=0;i<net.types.length;i++)if(net.types[i]==="B"){let p=[0,1,2,3].map(j=>4*i+j),v=[...new Set(p.map(x=>root[x]))].sort((a,b)=>a-b),r=[];for(let w=0;w<2**v.length;w++){rows++;if(p.reduce((a,x)=>a+(((w>>v.indexOf(root[x]))&1)^sign[x]),0)===2)r.push(w)}F.push({v,r,owners:[i]})}
 return {F,root,sign,visits,rows};
}

function project(F){F=F.slice();let trace=[],checks=0,replay=0,probes=0;const sub=(x,idx)=>idx.reduce((a,j,i)=>a|(((x>>j)&1)<<i),0);
 while(F.length){let M=new Map();for(const f of F)for(const x of f.v){if(!M.has(x))M.set(x,[]);M.get(x).push(f)}let best=null;
 for(const [x,fs] of M){probes++;let u=[x,...[...new Set(fs.flatMap(f=>f.v))].filter(y=>y!==x).sort((a,b)=>a-b)];if(u.length<=8&&(!best||u.length<best.u.length||u.length===best.u.length&&x<best.x))best={x,fs,u}}if(!best)break;
 const {x,fs,u}=best,idx=fs.map(f=>f.v.map(y=>u.indexOf(y))),sets=fs.map(f=>new Set(f.r)),r=[],lift={};for(let w=0;w<2**(u.length-1);w++){let ok=false;for(let b=0;b<2;b++){let z=(w<<1)|b,good=true;for(let i=0;i<fs.length;i++){checks++;if(!sets[i].has(sub(z,idx[i]))){good=false;break}}if(good){ok=true;lift[w]=b}}if(ok)r.push(w)}
 let known=0,words=new Set([0]);for(let i=0;i<fs.length;i++){let mask=idx[i].reduce((a,j)=>a|(1<<j),0),out=new Set();for(const a of words)for(const z of fs[i].r){replay++;let b=idx[i].reduce((t,j,k)=>t|(((z>>k)&1)<<j),0);if(((a^b)&known&mask)===0)out.add(a|b)}known|=mask;words=out}
 const other=new Set([...words].map(z=>z>>1));if(other.size!==r.length||r.some(z=>!other.has(z)))throw Error("projection audit");
 const owners=fs.flatMap(f=>f.owners);trace.push({x,u,r,lift,owners});F=F.filter(f=>!fs.includes(f));if(u.length>1||!r.length)F.push({v:u.slice(1),r,owners});if(!r.length)break;
 }return {F,trace,checks,replay,probes};
}

function syndrome(F){let occ=new Map(),cols=F.map(f=>f.v.map(()=>0n)),d=0;F.forEach((f,i)=>f.v.forEach((v,j)=>{if(!occ.has(v))occ.set(v,[]);occ.get(v).push([i,j])}));for(const O of occ.values()){let [a,b]=O[0];for(const [i,j] of O.slice(1)){let p=1n<<BigInt(d++);cols[a][b]^=p;cols[i][j]^=p}}return {d,S:F.map((f,i)=>f.r.map(r=>[cols[i].reduce((a,c,j)=>a^((r>>j)&1?c:0n),0n),0]))}}

function solve(S,t,{bank=true,reverse=false,cap=4096,clock=2500000}={}){
 let cnt={checks:0,probes:0,rewrites:0,basis:0,joins:0,lift:0},B=[],steps=[],peak=1,stage=0,used=0,terminalRows=0;
 const tick=k=>{cnt[k]++;if(++used>clock)throw Error("CAP")};
 const pivot=x=>1n<<BigInt(x.toString(2).length-1);
 const red=(x,b=B)=>{for(const p of b){tick("basis");if(x&pivot(p))x^=p}return x};
 const make=(A,b)=>{let M=new Map();for(let j=0;j<A.length;j++){let [x,c]=A[j],y=red(x,b);tick("rewrites");if(!M.has(y)||c<M.get(y).c)M.set(y,{c,j})}return M};
 let M=S.map(A=>make(A,[]));const startRows=M.reduce((a,m)=>a+m.size,0);
 const ret=(status,extra={})=>({status,...extra,rank:B.length,steps:steps.map(([i,p])=>[i,p.toString(16)]),startRows,terminalRows,stage,peak,cnt,used});
 try{
 if(M.some(m=>!m.size))return ret("UNSAT");
 const ids=M.map((_,i)=>i);if(reverse)ids.reverse();
 if(bank){let changed=true;while(changed){changed=false;for(const i of ids){let A=M[i],a=A.keys().next().value;for(const x of A.keys()){let p=x^a;if(!p)continue;tick("probes");let good=true;for(const [y,o] of A){tick("checks");if(A.get(y^p)?.c!==o.c){good=false;break}}if(!good)continue;
 steps.push([i,p]);B.push(p);let bit=pivot(p);M=M.map(m=>{let out=new Map();for(const [y,o] of m){tick("rewrites");let z=y&bit?y^p:y;if(!out.has(z)||o.c<out.get(z).c)out.set(z,o)}return out});changed=true;break}if(changed)break}}}
 terminalRows=M.reduce((a,m)=>a+m.size,0);
 // target-conditioned suffix affine spans, independent of energy
 const C=Array(M.length+1),T=Array(M.length+1);C[M.length]=[];T[M.length]=red(t);
 function basis(xs){let b=[];for(let x of xs){x=red(x,b);if(x)b.push(x)}return b}
 for(let i=M.length-1;i>=0;i--){let a=M[i].keys().next().value;T[i]=T[i+1]^a;C[i]=basis([...C[i+1],...[...M[i].keys()].map(x=>x^a)])}
 let D=new Map([[0n,{c:0,w:[]}]]);
 for(let i=0;i<M.length;i++){let E=new Map();for(const [x,o] of D)for(const [y,v] of M[i]){tick("joins");let z=x^y,c=o.c+v.c;if(red(z^T[i+1],C[i+1]))continue;if(!E.has(z)||c<E.get(z).c)E.set(z,{c,w:[...o.w,v.j]});if(E.size>cap){peak=Math.max(peak,E.size);throw Error("CAP")}}D=E;stage=i+1;peak=Math.max(peak,D.size);if(!D.size)return ret("UNSAT")}
 let v=D.get(red(t));if(!v)return ret("UNSAT");let w=v.w.slice(),cost=v.c;
 // reverse each quotient; find owner option realizing missing period at equal minimum cost.
 for(let k=steps.length-1;k>=0;k--){const [i,p]=steps[k],old=B.slice(0,k);let x=t;for(let j=0;j<S.length;j++){tick("lift");x^=S[j][w[j]][0]}let delta=red(x,old);if(!delta)continue;if(delta!==p)throw Error("lift delta");let [a,c]=S[i][w[i]],need=red(a,old)^p,j=S[i].findIndex(([y,e])=>{tick("lift");return e===c&&red(y,old)===need});if(j<0)throw Error("lift option");w[i]=j}
 let x=0n,c=0;for(let i=0;i<S.length;i++){x^=S[i][w[i]][0];c+=S[i][w[i]][1]}if(x!==t||c!==cost)throw Error("lift audit");
 return ret("SAT",{cost,w});
 }catch(e){if(e.message!=="CAP")throw e;return ret("UNKNOWN")}
}

function auditBank(S,steps){let P=[],checks=0;const red=(x)=>{for(const p of P){let b=1n<<BigInt(p.toString(2).length-1);if(x&b)x^=p}return x};for(const [i,h] of steps){let p=BigInt("0x"+h);if(!p||red(p)!==p)throw Error("independence");let costs=new Map();for(const [x,c] of S[i]){let y=red(x);costs.set(y,Math.min(c,costs.get(y)??Infinity))}for(const [x,c] of costs){checks++;if(costs.get(x^p)!==c)throw Error("period audit")}P.push(p)}return {checks,rank:P.length,reduce:red}}

function brute(S,t){let best=Infinity;function rec(i,x,c){if(i===S.length){if(x===t)best=Math.min(best,c);return}for(const [y,v] of S[i])rec(i+1,x^y,c+v)}rec(0,0n,0);return best}

function dpll(F,cap=10000){let nodes=0,visits=0;function go(A){if(++nodes>cap)return {unknown:true};A=new Map(A);let change=true,unresolved=[];while(change){change=false;unresolved=[];for(let i=0;i<F.length;i++){const f=F[i],r=f.r.filter(w=>{visits++;return f.v.every((x,j)=>!A.has(x)||A.get(x)===((w>>j)&1))});if(!r.length)return {conflict:i};if(f.v.some(x=>!A.has(x)))unresolved.push([f,r]);for(let j=0;j<f.v.length;j++)if(!A.has(f.v[j])&&r.every(w=>((w>>j)&1)===((r[0]>>j)&1))){A.set(f.v[j],(r[0]>>j)&1);change=true}}}if(!unresolved.length)return {sat:[...A]};let count=new Map();for(const [f] of unresolved)for(const x of f.v)if(!A.has(x))count.set(x,(count.get(x)||0)+1);let x=[...count].sort((a,b)=>b[1]-a[1]||a[0]-b[0])[0][0];let l=go([...A,[x,0]]);if(l.sat||l.unknown)return l;let r=go([...A,[x,1]]);if(r.sat||r.unknown)return r;return {x,l,r}}
 let tree=go([]);return {status:tree.sat?"SAT":tree.unknown?"UNKNOWN":"UNSAT",nodes,visits,tree}}

function verify(F,tree){let visits=0,nodes=0;function go(t,A){nodes++;A=new Map(A);let again=true;while(again){again=false;for(let i=F.length-1;i>=0;i--){let f=F[i],R=f.r.filter(w=>{visits++;for(let j=f.v.length-1;j>=0;j--)if(A.has(f.v[j])&&A.get(f.v[j])!==((w>>j)&1))return false;return true});if(!R.length)return true;for(let j=0;j<f.v.length;j++)if(!A.has(f.v[j])&&R.every(w=>((w>>j)&1)===((R[0]>>j)&1))){A.set(f.v[j],(R[0]>>j)&1);again=true}}}return t.x!==undefined&&go(t.l,[...A,[t.x,0]])&&go(t.r,[...A,[t.x,1]])}return {ok:go(tree,[]),visits,nodes}}

function cnfFactors(a){return a.dimacs.trimEnd().split("\n").slice(1).map((s,i)=>{let l=s.split(/\s+/).map(Number).slice(0,-1),v=[...new Set(l.map(Math.abs))].sort((a,b)=>a-b),r=[];for(let w=0;w<2**v.length;w++)if(l.some(x=>Boolean((w>>v.indexOf(Math.abs(x)))&1)===(x>0)))r.push(w);return {v,r,owners:[i+1]}})}

function run(corpus,registry){
 if(sha("")!=="e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"||sha("abc")!=="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad")throw Error("sha");
 let roots=[],controls=[],rand={n:0,sat:0,unsat:0,checks:0,rank:0,orderChecks:0},nativeControls=[];
 for(const id of ["JOINT-24","RANDOM-3CNF-40"]){const a=corpus.instances.find(x=>x.id===id),r=registry.instances.find(x=>x.alias==="EB-"+id),g=compile(a),bytes=JSON.stringify(g.network)+"\n",hash=sha(bytes),map=sha(JSON.stringify(g.source_map)+"\n");if(hash!==r.sha256||bytes.length*8!==r.N_bits||map!==r.source_map_sha256||sha(a.dimacs)!==r.source_cnf.sha256)throw Error("authentication "+id);
 let c=chart(g.network),p=project(c.F),z=syndrome(p.F),raw=solve(z.S,0n,{bank:false,clock:1200000,cap:2048}),b=solve(z.S,0n,{bank:true,clock:12000000,cap:2048}),audit=auditBank(z.S,b.steps),d=dpll(p.F),v=verify(p.F,d.tree),cf=cnfFactors(a),cd=dpll(cf),cv=verify(cf,cd.tree);
 if(d.status!=="UNSAT"||!v.ok||cd.status!=="UNSAT"||!cv.ok)throw Error("root baseline");
 roots.push({id,hash,N:r.N_bits,map,chartHash:sha(JSON.stringify(p.F)+"\n"),carrierCount:new Set(c.root).size,eliminated:p.trace.length,remaining:p.F.length,syndromeDim:z.d,normalization:{visits:c.visits,rows:c.rows},projection:{checks:p.checks,replay:p.replay,probes:p.probes},raw,b,audit:{checks:audit.checks,rank:audit.rank},d,v,cd,cv});
 }
 let seed=731;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
 for(let j=0;j<240;j++){let dim=1+rnd(5),m=1+rnd(5),S=Array.from({length:m},()=>Array.from({length:1+rnd(5)},()=>[BigInt(rnd(1<<dim)),rnd(4)])),t=BigInt(rnd(1<<dim)),x=solve(S,t),y=solve(S,t,{reverse:true}),ref=brute(S,t);if(x.status!==(ref<Infinity?"SAT":"UNSAT")||y.status!==x.status||(ref<Infinity&&(x.cost!==ref||y.cost!==ref)))throw Error("diff");let a=auditBank(S,x.steps),b=auditBank(S,y.steps);if(a.rank!==b.rank)throw Error("confluence rank");for(let p of x.steps)if(b.reduce(BigInt("0x"+p[1])))throw Error("confluence subspace");rand.n++;rand[x.status.toLowerCase()]++;rand.checks+=a.checks+b.checks;rand.rank+=x.rank;rand.orderChecks++}
 for(let m of [4,8,16,32,64]){let e=i=>1n<<BigInt(i),S=[];for(let i=m;i>=1;i--)S.push([[0n,0],[e(i),0],[e(i-1),0]]);S.push([[0n,0],[e(0),0]]);let a=e(m+1),b=e(m+2);S.push([[0n,0],[a,2],[b,3]]);for(let t of [a,a^b]){let q=solve(S,t),v=auditBank(S,q.steps);if(q.status!==(t===a?"SAT":"UNSAT")||q.rank!==m+1||(t===a&&q.cost!==2))throw Error("growth");controls.push({m,t:t===a?"a":"a+b",status:q.status,cost:q.cost,rank:q.rank,startRows:q.startRows,terminalRows:q.terminalRows,joins:q.cnt.joins,used:q.used,checks:v.checks})}}
 return {roots,rand,controls};
}
if(require.main===module){const fs=require('node:fs');console.log(JSON.stringify(run(JSON.parse(fs.readFileSync(process.argv[2],'utf8')),JSON.parse(fs.readFileSync(process.argv[3],'utf8'))),null,2))}
module.exports={solve,auditBank,run};
