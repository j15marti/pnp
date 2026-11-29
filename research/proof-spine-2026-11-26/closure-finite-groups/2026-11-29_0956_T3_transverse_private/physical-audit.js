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
 let b=basis(bs.map(a=>a.reduce(X,0n)));if(!b)throw Error("parity UNSAT");let sub=r=>{for(let [p,q] of b)if(r&p)r=X(r,q);return r};let fs=dedup(bs.map(a=>[sub(X(a[0],a[1])),sub(X(a[0],a[2]))]));let free=Array.from({length:ids.size},(_,i)=>i+1).filter(i=>!b.has(bit(i)));return {fs,free,carriers:ids.size,parityRank:b.size,originalB:bs.length,portForms:ports.map(sub)};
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

 F=dedup(F);let steps=0,trace=[],initialUnits=[];F=close(F,initialUnits).F;while(F.length&&!F.some(f=>!f.length)){let V=vars(F),sorted=V.map(p=>({p,c:F.filter(f=>f.some(r=>r&p)).length})).sort((a,b)=>a.c-b.c||(a.p<b.p?-1:1)),pick=null;for(let {p,c} of sorted){if(c>12)break;let a=eliminate(F,p,66);if(a&&a.F.length<=F.length){pick={...a,p};break}}if(!pick)break;steps++;let units=[];F=close(pick.F,units).F;trace.push({p:String(pick.p),units,F:F.map(f=>f.map(String))})}return {F,steps,ops,trace,initialUnits};}

function audit(reg,corpus,old,compile,sha256,chart,post){
const bit=i=>1n<<BigInt(i),par=x=>{let p=0;while(x){x&=x-1n;p^=1}return p},ev=(r,x)=>par(r&x&~1n)^Number(r&1n);
let count={bitXor:0,dot:0,canon:0,physicalPortIdentities:0,treeNodes:0,unitChecks:0,projectionPairs:0,graphVisits:0,cnfLiteralVisits:0};
const xor=(a,b)=>{count.bitXor++;return a^b},dot=(a,b)=>{count.dot++;return par(a&b)};
function rref(rows,affine=true){count.canon++;let a=rows.slice(),p=0,mask=a.reduce((m,r)=>m|r,0n)&(affine?~1n:-1n);while(mask){let b=mask&-mask;mask^=b;let j=a.findIndex((r,i)=>i>=p&&(r&b));if(j<0)continue;[a[p],a[j]]=[a[j],a[p]];for(let i=0;i<a.length;i++)if(i!==p&&(a[i]&b))a[i]=xor(a[i],a[p]);p++}if(affine&&a.includes(1n))return null;return a.filter(Boolean).sort((x,y)=>x<y?-1:1)}
function dedup(F){let m=new Map();for(let f of F){let a=rref(f);if(a!==null)m.set(a.join(","),a)}return [...m.values()]}
function same(a,b){let x=dedup(a).map(f=>f.join(",")).sort(),y=dedup(b).map(f=>f.join(",")).sort();return JSON.stringify(x)===JSON.stringify(y)}
function physical(G,C){let n=4*G.types.length,adj=Array.from({length:n},()=>[]);function edge(a,b,s){adj[a].push([b,s]);adj[b].push([a,s]);if(xor(C.portForms[a],C.portForms[b])!==BigInt(s))throw Error("port identity");count.physicalPortIdentities++}
for(let [a,b,s] of G.edges)edge(a,b,s);G.types.forEach((t,i)=>{if(t==="E")for(let j=1;j<4;j++)edge(i*4,i*4+j,0)});
let ids=new Int32Array(n).fill(-1),sig=new Uint8Array(n),q=0;
for(let p=0;p<n;p++)if(ids[p]<0){ids[p]=q;let S=[p];while(S.length){let a=S.pop();for(let [b,s] of adj[a]){count.graphVisits++;let v=s^sig[a];if(ids[b]<0){ids[b]=q;sig[b]=v;S.push(b)}else if(ids[b]!==q||sig[b]!==v)throw Error("signed component")}}q++}
let parityRows=[],bad=[];for(let i=0;i<G.types.length;i++)if(G.types[i]==="B"){let ports=Array.from({length:4},(_,j)=>4*i+j);let r=ports.reduce((a,p)=>xor(a,bit(ids[p]+1)|BigInt(sig[p])),0n);parityRows.push(r);let f=ports.map(p=>C.portForms[p]);if(f.reduce(xor,0n)!==0n)throw Error("parity identity");count.physicalPortIdentities++;bad.push([xor(f[0],f[1]),xor(f[0],f[2])])}
let R=rref(parityRows);if(R===null)throw Error("parity inconsistency");let U=C.portForms.reduce((a,p)=>a|p&~1n,0n),dimension=rref(C.portForms.map(p=>p&~1n),false).length;if(q-R.length!==C.free.length||dimension!==C.free.length||C.free.some(i=>!(U&bit(i)))||!same(bad,C.fs))throw Error("affine chart not exact");
let mask=C.free.reduce((a,i)=>a|bit(i),0n);if(U&~mask)throw Error("outside chart");
return {physicalPorts:n,components:q,parityRank:R.length,dimension,physicalBadFactors:bad.length}
}
function unit(F,r){count.unitChecks++;if(!F.some(f=>f.length===1&&f[0]===xor(r,1n)))throw Error("unit not entailed");let p=(r&~1n)&-(r&~1n);if(!p)throw Error("constant unit");return dedup(F.map(f=>f.map(x=>x&p?xor(x,r):x)))}
function pin(F,r){let p=(r&~1n)&-(r&~1n);return dedup(F.map(f=>f.map(x=>x&p?xor(x,r):x)))}
function eliminate(F,p){let touched=[],untouched=[];for(let f of F){let b=f.find(r=>r&p);if(b===undefined){untouched.push(f);continue}let g=f.filter(r=>r!==b).map(r=>r&p?xor(r,b):r);touched.push({b,g})}let all=untouched.slice();for(let i=0;i<touched.length;i++)for(let j=i+1;j<touched.length;j++){count.projectionPairs++;let a=touched[i],b=touched[j];all.push([...a.g,...b.g,xor(xor(a.b,b.b),1n)])}return dedup(all)}
function prove(F,T){count.treeNodes++;for(let r of T.units||[])F=unit(F,BigInt(r));if(T.leaf==="empty")return F.some(f=>!f.length);if(!T.p||!T.zero||!T.one)return false;let p=BigInt(T.p);if(p<=1n||p&(p-1n))return false;return prove(pin(F,p),T.zero)&&prove(pin(F,p^1n),T.one)}
function verifyRetain(F,e){let K=e.privateBasis.map(BigInt),Y=e.publicBasis.map(BigInt),v=F.flat().reduce((m,r)=>m|r&~1n,0n);if(K.concat(Y).some(a=>a&~v)||rref([...K,...Y],false).length!==K.length+Y.length||K.length+Y.length!==v.toString(2).split("1").length-1)throw Error("basis");
let groups=new Map(),u=[];function restrict(r){return K.reduce((m,k,i)=>m|(BigInt(dot(r,k))<<BigInt(i)),0n)}function tr(r){return Y.reduce((m,y,i)=>m|(BigInt(dot(r,y))<<BigInt(i+1)),r&1n)}
for(let f of F){let a=f.map(restrict),j=a.findIndex(v=>v!==0n);if(j<0){u.push(f);continue}if(a.some(v=>v!==0n&&v!==a[j]))throw Error("private rank>1");let key=String(a[j]);if(!groups.has(key))groups.set(key,[]);groups.get(key).push({b:f[j],g:f.flatMap((r,i)=>i===j?[]:[a[i]===0n?r:xor(r,f[j])])})}
let keys=[...groups.keys()].map(BigInt);if(rref(keys,false).length!==keys.length)throw Error("dependent private observations");
let all=u.map(f=>f.map(tr));for(let t of groups.values())for(let i=0;i<t.length;i++)for(let j=i+1;j<t.length;j++){count.projectionPairs++;let a=t[i],b=t[j],f=[...a.g,...b.g,xor(xor(a.b,b.b),1n)];if(f.some(r=>restrict(r)))throw Error("not invariant");all.push(f.map(tr))}
if(!same(all,e.projected.map(f=>f.map(BigInt))))throw Error("projected relation mismatch");if(!prove(dedup(all),e.tree))throw Error("tree rejected");return true}
function cnfBaseline(I){let lines=I.dimacs.trimEnd().split("\n").slice(1),F=lines.map(l=>l.split(/\s+/).map(Number).slice(0,-1));let nodes=0,cap=50000;function recurse(F){nodes++;if(nodes>cap)return "UNKNOWN";while(true){if(F.some(c=>!c.length))return "UNSAT";if(!F.length)return "SAT";let u=F.find(c=>c.length===1);if(!u)break;F=restrict(F,u[0])}let freq=new Map();for(let c of F)for(let l of c){count.cnfLiteralVisits++;freq.set(Math.abs(l),(freq.get(Math.abs(l))||0)+1)}let v=[...freq].sort((a,b)=>b[1]-a[1]||a[0]-b[0])[0][0],s=recurse(restrict(F,v));return s==="UNSAT"?recurse(restrict(F,-v)):s}function restrict(F,v){let out=[];for(let c of F){let d=[],hit=false;for(let l of c){count.cnfLiteralVisits++;if(l===v)hit=true;else if(l!==-v)d.push(l)}if(!hit)out.push(d)}return out}let before=count.cnfLiteralVisits,decision=recurse(F);return {decision,nodes,literalVisits:count.cnfLiteralVisits-before}}
let native=[];for(let e of old.out){let I=corpus.instances.find(x=>x.id===e.alias),R=reg.instances.find(x=>x.alias==="EB-"+e.alias),G=compile(I),s=JSON.stringify(G.network)+"\n";if(sha256(s)!==R.sha256||s.length*8!==R.N_bits||sha256(I.dimacs)!==R.source_cnf.sha256||sha256(JSON.stringify(G.source_map)+"\n")!==R.source_map_sha256)throw Error("auth");let C=chart(G.network),ph=physical(G.network,C),P=post(C.fs),F=dedup(C.fs);for(let r of P.initialUnits)F=unit(F,BigInt(r));for(let step of P.trace){F=eliminate(F,BigInt(step.p));for(let r of step.units)F=unit(F,BigInt(r));if(!same(F,step.F.map(f=>f.map(BigInt))))throw Error("post trace mismatch")}if(!same(F,P.F)||sha256(P.F.map(f=>f.join(",")).join(";"))!==e.postHash)throw Error("post chart mismatch");let passed=verifyRetain(F,e),cnf=cnfBaseline(I);native.push({alias:e.alias,N:R.N_bits,sha:R.sha256,...ph,postSteps:P.trace.length,postHash:e.postHash,projectedHash:e.projectionHash,physicalCertificateAccepted:passed,cnfBaseline:cnf})}
let controls=[];for(let k of [1,2,3,4])for(let unsat of [false,true]){let clauses=Array.from({length:k},(_,i)=>[i+1]);if(unsat)clauses.push([-1]);let dimacs=`p cnf ${k} ${clauses.length}\n${clauses.map(c=>c.join(" ")+" 0").join("\n")}\n`;let G=compile({nvars:k,dimacs}),C=chart(G.network),ph=physical(G.network,C);if(C.free.length>20)throw Error("control too large");let hit=null,checked=0;for(let x=0;x<2**C.free.length;x++){let z=C.free.reduce((m,i,j)=>x&(1<<j)?m|bit(i):m,0n);checked++;if(C.fs.every(f=>!f.every(r=>ev(r,z)===0))){hit=z;break}}if((hit===null)!==unsat)throw Error("control wrong");if(hit!==null){let w=C.portForms.map(r=>ev(r,hit));for(let [a,b,s] of G.network.edges)if((w[a]^w[b])!==s)throw Error("edge lift");G.network.types.forEach((t,i)=>{let a=w.slice(4*i,4*i+4);if(t==="E"?a.some(v=>v!==a[0]):a.reduce((x,y)=>x+y,0)!==2)throw Error("occupancy lift")})}controls.push({k,unsat,physicalPorts:ph.physicalPorts,free:C.free.length,checked,physicalWitnessVerified:hit!==null})}
return {native,controls,count}
}
const fs=require("node:fs");const [r,c,o]=process.argv.slice(2);console.log(JSON.stringify(audit(JSON.parse(fs.readFileSync(r)),JSON.parse(fs.readFileSync(c)),JSON.parse(fs.readFileSync(o)),compile,sha256,chartWrapper,post),null,2));
