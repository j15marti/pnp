function sha256(s){
 const rr=(x,n)=>(x>>>n)|(x<<(32-n)), k=[],h=[];for(let p=2;k.length<64;p++){let prime=true;for(let q=2;q*q<=p;q++)if(p%q===0){prime=false;break}if(prime){if(h.length<8)h.push((Math.sqrt(p)%1*4294967296)|0);k.push((Math.cbrt(p)%1*4294967296)|0)}}
 const len=s.length, a=Array.from(s,c=>c.charCodeAt(0)); if(a.some(x=>x>127))throw Error("ASCII only");a.push(128);while(a.length%64!==56)a.push(0);for(let i=7;i>=0;i--)a.push(Math.floor(len*8/2**(8*i))%256);
 for(let i=0;i<a.length;i+=64){let w=[];for(let j=0;j<16;j++)w.push((a[i+4*j]<<24)|(a[i+4*j+1]<<16)|(a[i+4*j+2]<<8)|a[i+4*j+3]);for(let j=16;j<64;j++){let x=w[j-15],y=w[j-2];w[j]=(w[j-16]+(rr(x,7)^rr(x,18)^(x>>>3))+w[j-7]+(rr(y,17)^rr(y,19)^(y>>>10)))|0}let [A,B,C,D,E,F,G,H]=h;for(let j=0;j<64;j++){let t=(H+(rr(E,6)^rr(E,11)^rr(E,25))+((E&F)^(~E&G))+k[j]+w[j])|0,u=((rr(A,2)^rr(A,13)^rr(A,22))+((A&B)^(A&C)^(B&C)))|0;H=G;G=F;F=E;E=(D+t)|0;D=C;C=B;B=A;A=(t+u)|0}h.forEach((v,j)=>h[j]=(v+[A,B,C,D,E,F,G,H][j])|0)}return h.map(v=>(v>>>0).toString(16).padStart(8,"0")).join("");
}


function compile(instance){
 const lines=instance.dimacs.trimEnd().split("\n"),h=lines.shift().split(" ").map((s,i)=>i>=2?Number(s):s);
 if(h[0]!=="p"||h[1]!=="cnf"||h[2]!==instance.nvars||h[3]!==lines.length)throw Error("header");
 const n=instance.nvars,F=[],parents=[];let next=n;
 const add=(a,id)=>{F.push(a);parents.push(id)};
 lines.forEach((line,i)=>{const a=line.split(/\s+/).map(Number);if(a.pop()!==0||a.some(l=>!Number.isInteger(l)||!l||Math.abs(l)>n))throw Error("bad clause");const id=i+1;if(a.length===0){let v=++next;add([v,v,v],id);add([-v,-v,-v],id)}else if(a.length<=3){while(a.length<3)a.push(a[a.length-1]);add(a,id)}else{let prev=++next;add([a[0],a[1],prev],id);for(let j=2;j<a.length-2;j++){let t=++next;add([-prev,a[j],t],id);prev=t}add([-prev,a[a.length-2],a[a.length-1]],id)}});
 const types=[],used=[],edges=[],groups=new Map(),reps={},owners=[];
 const V=(t,owner)=>{types.push(t);used.push(0);owners.push(owner);return types.length-1};
 const P=v=>{if(used[v]>=4)throw Error("port overflow");return 4*v+used[v]++};
 const E=(a,b,s=0)=>edges.push([a,b,s]);
 const wire=(a,b,s)=>{const v=Array.from({length:5},()=>V("E",["wire",a,b]));for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)if(i!==0||j!==1)E(P(v[i]),P(v[j]));E(a,P(v[0]),s);E(b,P(v[1]),0)};
 const occ=(id,s,p)=>{if(!groups.has(id))groups.set(id,[]);groups.get(id).push([p,s])};
 F.forEach(([a,b,c],i)=>{const L=x=>["x"+Math.abs(x),Number(x<0)],z="z"+i,T=[[L(a),L(b),[z,0]],[[z,1],L(c),["f",0]]];for(let j=0;j<2;j++)for(let k=0;k<2;k++){let v=V("B",["clause",parents[i],i,j,k]);for(const [id,s] of T[j])occ(id,s,P(v));occ("w"+i+"_"+j,0,P(v))}});
 for(const [id,O] of groups){if(O.length%2||O.length<2)throw Error("occurrence parity");reps[id]=O[0];if(O.length===2){wire(O[0][0],O[1][0],O[0][1]^O[1][1]);continue}const a=Array.from({length:(O.length-2)/2},()=>V("E",["carrier",id]));for(let i=1;i<a.length;i++)wire(P(a[i-1]),P(a[i]),0);let k=0;for(const v of a)while(used[v]<4){const [p,s]=O[k++];wire(P(v),p,s)}if(k!==O.length)throw Error("fanout")}
 const seen=new Set(),ports=new Set();for(const [a,b,s] of edges){let u=Math.floor(a/4),v=Math.floor(b/4),key=Math.min(u,v)+":"+Math.max(u,v);if(u===v||seen.has(key)||ports.has(a)||ports.has(b)||![0,1].includes(s))throw Error("not simple signed 4-regular");seen.add(key);ports.add(a);ports.add(b)}
 if(used.some(x=>x!==4)||ports.size!==4*types.length)throw Error("degree");
 const network={format:"STRICT-EB4-v1",types,edges};
 return {network,source_map:{original_n:n,ternary_clauses:F,original_clause_ids:parents,representative_ports:reps,vertex_provenance:owners}};
}

function chartWrapper(G){
 let ops={xor:0,probe:0,dependency:0,query:0,brute:0};const bit=i=>1n<<BigInt(i), low=x=>x&-x, parity=x=>{let p=0;while(x){x&=x-1n;p^=1}return p},ev=(r,x)=>parity((r&x)>>1n)^Number(r&1n),X=(a,b)=>{ops.xor++;return a^b};
 function basis(rows,mask=-2n){let b=new Map();for(let x of rows){while(x&mask){let p=low(x&mask);if(b.has(p))x=X(x,b.get(p));else{b.set(p,x);break}}if(!(x&mask)&&x===1n)return null}let keys=[...b.keys()].sort((a,b)=>a>b?-1:1);for(let i=0;i<keys.length;i++)for(let j=i+1;j<keys.length;j++)if(b.get(keys[j])&keys[i])b.set(keys[j],X(b.get(keys[j]),b.get(keys[i])));return b}
 function flat(rows){let b=basis(rows);return b===null?null:[...b.values()].sort((a,b)=>a<b?-1:1)}
 function dedup(fs){let m=new Map();for(let f of fs){let a=flat(f);if(a!==null)m.set(a.join(","),a)}return [...m.values()]}
 function chart(G){let n=G.types.length*4,p=Int32Array.from({length:n},(_,i)=>i),d=new Uint8Array(n),size=new Int32Array(n).fill(1);function find(a){let t=a,s=0;while(p[t]!==t){s^=d[t];t=p[t]}return [t,s]}function join(a,b,s){let [u,x]=find(a),[v,y]=find(b);if(u===v){if((x^y)!==s)throw Error("inconsistent E");return}if(size[u]<size[v])[u,v]=[v,u];p[v]=u;d[v]=s^x^y;size[u]+=size[v]}
 for(const [a,b,s] of G.edges)join(a,b,s);G.types.forEach((t,i)=>{if(t==="E")for(let j=1;j<4;j++)join(4*i,4*i+j,0)});
 let ids=new Map(),ports=[];for(let i=0;i<n;i++){let [r,s]=find(i);if(!ids.has(r))ids.set(r,ids.size+1);ports.push(bit(ids.get(r))|BigInt(s))}
 let bs=[];G.types.forEach((t,i)=>{if(t==="B")bs.push(ports.slice(4*i,4*i+4))});
 let b=basis(bs.map(a=>a.reduce(X,0n)));if(!b)throw Error("parity UNSAT");let sub=r=>{for(let [p,q] of b)if(r&p)r=X(r,q);return r};let fs=dedup(bs.map(a=>[sub(X(a[0],a[1])),sub(X(a[0],a[2]))]));let free=Array.from({length:ids.size},(_,i)=>i+1).filter(i=>!b.has(bit(i)));return {fs,free,carriers:ids.size,parityRank:b.size,originalB:bs.length};
 }

return chart(G);
}
function post(F){
 const bit=i=>1n<<BigInt(i),low=x=>x&-x,ops={xor:0,pairs:0,probes:0,canonical:0,branch:0},X=(a,b)=>{ops.xor++;return a^b};
 function canon(rows){ops.canonical++;let b=new Map();for(let x of rows){while(x>>1n){let p=low(x&~1n);if(b.has(p))x=X(x,b.get(p));else{b.set(p,x);break}}if(x===1n)return null}let ks=[...b.keys()].sort((a,b)=>a>b?-1:1);for(let i=0;i<ks.length;i++)for(let j=i+1;j<ks.length;j++)if(b.get(ks[j])&ks[i])b.set(ks[j],X(b.get(ks[j]),b.get(ks[i])));return [...b.values()].sort((a,b)=>a<b?-1:1)}
 const key=f=>f.join(","),dedup=F=>{let m=new Map();for(let f of F){let a=canon(f);if(a!==null)m.set(key(a),a)}return [...m.values()]};
 const vars=F=>{let a=0n;for(let f of F)for(let r of f)a|=r&~1n;let v=[];while(a){let x=low(a);v.push(x);a^=x}return v};
 function split(f,p){let i=f.findIndex(r=>r&p);if(i<0)return null;let b=f[i],g=f.filter((_,j)=>i!==j).map(r=>r&p?X(r,b):r);return {b:b^p,g}}
 function eliminate(F,p,cap){ops.probes++;let u=[],t=[];for(let f of F){let s=split(f,p);if(s)t.push(s);else u.push(f)}if(t.length*(t.length-1)/2>cap)return null;let newF=[];for(let i=0;i<t.length;i++)for(let j=i+1;j<t.length;j++){ops.pairs++;let a=t[i],b=t[j],f=canon([...a.g,...b.g,X(X(a.b,b.b),1n)]);if(f!==null)newF.push(f)}return {F:dedup([...u,...newF]),t:t.length,newF:dedup(newF)}}
 function restrict(F,r){let p=low(r&~1n);if(!p)throw Error("pin");return dedup(F.map(f=>f.map(x=>x&p?X(x,r):x)))}
 function close(F,trace){while(true){if(F.some(f=>!f.length))return {F,no:true};let f=F.find(f=>f.length===1);if(!f)return {F,no:false};let r=f[0]^1n;trace.push(r.toString());F=restrict(F,r)}}

 F=dedup(F);let steps=0;F=close(F,[]).F;while(F.length&&!F.some(f=>!f.length)){let V=vars(F),sorted=V.map(p=>({p,c:F.filter(f=>f.some(r=>r&p)).length})).sort((a,b)=>a.c-b.c||(a.p<b.p?-1:1)),pick=null;for(let {p,c} of sorted){if(c>12)break;let a=eliminate(F,p,66);if(a&&a.F.length<=F.length){pick=a;break}}if(!pick)break;steps++;F=close(pick.F,[]).F}return {F,steps,ops};}
function pilot(reg,corpus,compile,sha256,chart,post){
const bit=i=>1n<<BigInt(i),low=x=>x&-x,par=x=>{let p=0;while(x){x&=x-1n;p^=1}return p};
let count={dot:0,xor:0,probe:0,extensionRows:0,gateEval:0,brute:0,queries:0};
const dot=(a,b)=>{count.dot++;return par(a&b)},X=(a,b)=>{count.xor++;return a^b};
function ge(rows){let B=new Map();for(let x of rows){while(x){let p=low(x);if(B.has(p))x=X(x,B.get(p));else{B.set(p,x);break}}}return B}
function reduce(x,B){while(x){let p=low(x);if(!B.has(p))return x;x=X(x,B.get(p))}return x}
function nullspace(rows,vs){let B=ge(rows),piv=[...B.keys()].sort((a,b)=>a>b?-1:1),out=[];for(let v of vs){if(B.has(v))continue;let z=v;for(let p of piv)if(dot(B.get(p),z))z|=p;out.push(z)}return out}
function vars(F){let m=0n;for(let f of F)for(let r of f)m|=r&~1n;let v=[];while(m){v.push(low(m));m^=low(m)}return v}
function ext(F,K,vs){let rows=[];for(let f of F){let u=null;for(let k of K){let sig=f.map(r=>dot(r,k));if(sig.some(Boolean)){u=sig;break}}if(!u)continue;let a=u.indexOf(1);for(let j=0;j<f.length;j++){let r=(f[j]^(u[j]?f[a]:0n))&~1n;if(r){rows.push(r);count.extensionRows++}}}return nullspace(rows,vs)}
function acquire(F,vs,seed,limit=10000){let K=seed?[seed]:[];for(let iter=0;iter<limit;iter++){let B=ge(K),V=ext(F,K,vs),w=V.find(v=>reduce(v,B)!==0n);if(!w)return {K,maximal:true};K.push(w)}return {K,maximal:false}}
function descriptor(F,K){let t=[],u=[],distinct=new Set();for(let f of F){let a=f.map(r=>K.reduce((v,k,i)=>v|(BigInt(dot(r,k))<<BigInt(i)),0n)),j=a.findIndex(v=>v!==0n);if(j<0){u.push(f);continue}if(a.some(v=>v!==0n&&v!==a[j]))throw Error("rank2");let guards=f.flatMap((r,i)=>i===j?[]:[a[i]===0n?r:X(r,f[j])]);t.push({a:a[j],base:f[j],guards});distinct.add(String(a[j]))}return {t,u,groups:distinct.size,rank:ge([...distinct].map(BigInt)).size}}
function basisCompletion(K,vs){let B=ge(K),Y=[];for(let v of vs)if(reduce(v,B)){Y.push(v);B=ge([...K,...Y])}return Y}
function makeCircuit(T,k){let gates=[],C=(op,a,b=0)=>{if(op==="not"&&a<2)return 1-a;if(op==="and"){if(a===0||b===0)return 0;if(a===1)return b;if(b===1||a===b)return a}if(op==="xor"){if(!a)return b;if(!b)return a;if(a===b)return 0}if(op==="or"){if(a===1||b===1)return 1;if(!a)return b;if(!b||a===b)return a}gates.push([op,a,b]);return 2+2*T.length+gates.length-1},and=(a,b)=>C("and",a,b),xor=(a,b)=>C("xor",a,b),not=a=>C("not",a),or=(a,b)=>C("or",a,b);
let B=Array.from({length:k},()=>Array(k+1).fill(0)),occupied=Array(k).fill(0),bad=0;
T.forEach((t,i)=>{let active=2+2*i,rhs=active+1,v=Array.from({length:k},(_,j)=>t.a&bit(j)?active:0);v.push(and(active,rhs));for(let p=0;p<k;p++){let take=and(v[p],not(occupied[p])),elim=and(v[p],occupied[p]);let old=B[p];let row=v.map((x,j)=>xor(x,and(elim,old[j])));B[p]=old.map((x,j)=>or(x,and(take,v[j])));occupied[p]=or(occupied[p],take);v=row.map(x=>and(x,not(take)))}bad=or(bad,v[k])});return {gates,bad}}
function runCircuit(C,input){let a=[0,1,...input];for(let [op,i,j] of C.gates){count.gateEval++;a.push(op==="and"?a[i]&a[j]:op==="or"?a[i]|a[j]:op==="xor"?a[i]^a[j]:1^a[i])}return a[C.bad]===0}
function query(P,C,K,y){count.queries++;let evalr=r=>dot(r&~1n,y)^Number(r&1n),input=[],rows=[];for(let t of P.t){let a=Number(t.guards.every(r=>evalr(r)===0)),rhs=1^evalr(t.base);input.push(a,rhs);if(a)rows.push((t.a<<1n)|BigInt(rhs))}
let b=new Map(),ok=true;for(let v of rows){while(v&~1n){let p=low(v&~1n);if(b.has(p))v=X(v,b.get(p));else{b.set(p,v);break}}if(v===1n){ok=false;break}}let c=runCircuit(C,input);if(c!==ok)throw Error("circuit mismatch");if(!ok)return false;let z=0n;for(let p of [...b.keys()].sort((a,b)=>a>b?-1:1)){let v=b.get(p);if(dot(v,z)^Number(v&1n))z|=p}let x=y;K.forEach((v,i)=>{if(z&bit(i+1))x=X(x,v)});if(P.t.some(t=>t.guards.every(r=>(dot(r&~1n,x)^Number(r&1n))===0)&&(dot(t.base&~1n,x)^Number(t.base&1n))===0))throw Error("bad lift");return true}
let rng=875249;const rnd=()=>{rng=(Math.imul(rng,1664525)+1013904223)>>>0;return (rng>>>16)&1};
function validate(F,K,vs,Q=16){let P=descriptor(F,K),C=makeCircuit(P.t,K.length),Y=basisCompletion(K,vs);if(Y.length+K.length!==vs.length)throw Error("complement");let yes=0,no=0,bruteQueries=0;for(let j=0;j<Q;j++){let y=0n;for(let v of Y)if(rnd())y^=v;let a=query(P,C,K,y);if(a)yes++;else no++;if(K.length<=12){let hit=false;for(let w=0;w<2**K.length;w++){count.brute++;let x=y;K.forEach((v,i)=>{if(w&(1<<i))x^=v});if(P.t.every(t=>!t.guards.every(r=>(dot(r&~1n,x)^Number(r&1n))===0)||(dot(t.base&~1n,x)^Number(t.base&1n))===1)){hit=true;break}}if(hit!==a)throw Error("brute mismatch");bruteQueries++}}return {dim:K.length,touched:P.t.length,groups:P.groups,dependencyNullity:P.groups-P.rank,gateCount:C.gates.length,yes,no,bruteQueries,K:K.map(String)}}
let native=[];for(let alias of ["JOINT-24","RANDOM-3CNF-40"]){let R=reg.instances.find(r=>r.alias==="EB-"+alias),I=corpus.instances.find(i=>i.id===alias),G=compile(I),s=JSON.stringify(G.network)+"\n";if(sha256(s)!==R.sha256||s.length*8!==R.N_bits||sha256(I.dimacs)!==R.source_cnf.sha256||sha256(JSON.stringify(G.source_map)+"\n")!==R.source_map_sha256)throw Error("auth");let C=chart(G.network),p=post(C.fs),F=p.F,vs=vars(F),order=vs.map(v=>({v,c:F.filter(f=>f.some(r=>dot(r,v))).length})).sort((a,b)=>b.c-a.c||(a.v<b.v?-1:1)),seeds=[0n,...order.slice(0,8).map(x=>x.v),...order.slice(-8).map(x=>x.v)];let best=null,candidates=[];for(let seed of seeds){count.probe++;let {K,maximal}=acquire(F,vs,seed);if(!maximal)throw Error("cap");let P=descriptor(F,K);let score=[P.groups-P.rank,K.length,P.t.length];candidates.push({seed:String(seed),dim:K.length,touched:P.t.length,dep:score[0]});if(!best||score[0]>best.score[0]||(score[0]===best.score[0]&&score[1]>best.score[1]))best={K,score}}let v=validate(F,best.K,vs,32);native.push({alias,N:R.N_bits,sha:R.sha256,cnfSha:R.source_cnf.sha256,mapSha:R.source_map_sha256,rootHash:sha256(C.fs.map(f=>f.join(",")).join(";")),postHash:sha256(F.map(f=>f.join(",")).join(";")),rootDimension:C.free.length,rootFactors:C.fs.length,postDimension:vs.length,postFactors:F.length,postSteps:p.steps,postOps:p.ops,candidates,selected:v,decision:"UNKNOWN"})}
let controls=[];for(let k of [2,4,8,16,32,64]){let F=[],K=[],vs=Array.from({length:2*k+1},(_,i)=>bit(i+1));for(let i=0;i<k;i++){K.push(vs[i]);F.push([vs[i]^1n,vs[k+i]^1n]);F.push([vs[i],vs[k+i]])}F.push([K.reduce((a,b)=>a^b,0n),vs[2*k]^1n]);let P=descriptor(F,K),C=makeCircuit(P.t,k),all=vs.slice(k,k*2).reduce((a,b)=>a^b,0n),rhs=par(BigInt(k)); // parity of all-ones word is k mod 2, all k even
if(!query(P,C,K,all)||query(P,C,K,all^vs[2*k]))throw Error("growth pair");controls.push({k,gateCount:C.gates.length,touched:P.t.length,groups:P.groups,dep:P.groups-P.rank,paired:true})}
return {native,controls,count};
}
const fs=require("node:fs");const [r,c]=process.argv.slice(2);console.log(JSON.stringify(pilot(JSON.parse(fs.readFileSync(r)),JSON.parse(fs.readFileSync(c)),compile,sha256,chartWrapper,post),null,2));