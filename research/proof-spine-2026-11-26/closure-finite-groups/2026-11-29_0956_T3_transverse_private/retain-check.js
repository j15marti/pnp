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

function solve(F,limit){
 const bit=i=>1n<<BigInt(i),low=x=>x&-x,ops={xor:0,pairs:0,probes:0,canonical:0,branch:0},X=(a,b)=>{ops.xor++;return a^b};
 function canon(rows){ops.canonical++;let b=new Map();for(let x of rows){while(x>>1n){let p=low(x&~1n);if(b.has(p))x=X(x,b.get(p));else{b.set(p,x);break}}if(x===1n)return null}let ks=[...b.keys()].sort((a,b)=>a>b?-1:1);for(let i=0;i<ks.length;i++)for(let j=i+1;j<ks.length;j++)if(b.get(ks[j])&ks[i])b.set(ks[j],X(b.get(ks[j]),b.get(ks[i])));return [...b.values()].sort((a,b)=>a<b?-1:1)}
 const key=f=>f.join(","),dedup=F=>{let m=new Map();for(let f of F){let a=canon(f);if(a!==null)m.set(key(a),a)}return [...m.values()]};
 const vars=F=>{let a=0n;for(let f of F)for(let r of f)a|=r&~1n;let v=[];while(a){let x=low(a);v.push(x);a^=x}return v};
 function split(f,p){let i=f.findIndex(r=>r&p);if(i<0)return null;let b=f[i],g=f.filter((_,j)=>i!==j).map(r=>r&p?X(r,b):r);return {b:b^p,g}}
 function eliminate(F,p,cap){ops.probes++;let u=[],t=[];for(let f of F){let s=split(f,p);if(s)t.push(s);else u.push(f)}if(t.length*(t.length-1)/2>cap)return null;let newF=[];for(let i=0;i<t.length;i++)for(let j=i+1;j<t.length;j++){ops.pairs++;let a=t[i],b=t[j],f=canon([...a.g,...b.g,X(X(a.b,b.b),1n)]);if(f!==null)newF.push(f)}return {F:dedup([...u,...newF]),t:t.length,newF:dedup(newF)}}
 function restrict(F,r){let p=low(r&~1n);if(!p)throw Error("pin");return dedup(F.map(f=>f.map(x=>x&p?X(x,r):x)))}
 function close(F,trace){while(true){if(F.some(f=>!f.length))return {F,no:true};let f=F.find(f=>f.length===1);if(!f)return {F,no:false};let r=f[0]^1n;trace.push(r.toString());F=restrict(F,r)}}
 function search(F,limit){ops.branch++;if(ops.branch>limit)return {status:"UNKNOWN"};let t=[],c=close(F,t);if(c.no)return {status:"UNSAT",units:t,leaf:"empty"};if(!c.F.length)return {status:"SAT",units:t};let v=vars(c.F),counts=v.map(p=>[p,c.F.filter(f=>f.some(r=>r&p)).length]).sort((a,b)=>b[1]-a[1]);let p=counts[0][0],a=search(restrict(c.F,p),limit);if(a.status!=="UNSAT")return {status:a.status,units:t,p:String(p),zero:a};let b=search(restrict(c.F,p^1n),limit);return {status:b.status,units:t,p:String(p),zero:a,one:b}}
 // A separate checking path recomputes closure only from explicit asserted units.
 function replay(F,T){for(let r0 of T.units||[]){let r=BigInt(r0);if(!F.some(f=>f.length===1&&f[0]===(r^1n)))return false;F=restrict(F,r)}if(T.leaf==="empty")return F.some(f=>!f.length);if(!T.p||!T.zero||!T.one)return false;let p=BigInt(T.p);return p>1n&&(p&(p-1n))===0n&&replay(restrict(F,p),T.zero)&&replay(restrict(F,p^1n),T.one)}

let tree=search(F,limit);return {tree,replay:tree.status==='UNSAT'&&replay(F,tree),ops};}
function retain(reg,corpus,old,compile,sha256,chart,post,solve){
const bit=i=>1n<<BigInt(i),low=x=>x&-x,par=x=>{let p=0;while(x){x&=x-1n;p^=1}return p},ev=(r,x)=>par(r&x&~1n)^Number(r&1n);
let ops={xor:0,dot:0,groupPairs:0,canon:0,probes:0};
const X=(a,b)=>{ops.xor++;return a^b},dot=(r,v)=>{ops.dot++;return par(r&v)};
function basis(rows){let B=new Map();for(let x of rows){while(x){let p=low(x);if(!B.has(p)){B.set(p,x);break}x=X(x,B.get(p))}}return B}
function complement(K,vs){let B=basis(K),Y=[];for(let v of vs){let x=v;while(x){let p=low(x);if(!B.has(p)){B.set(p,x);Y.push(v);break}x=X(x,B.get(p))}}return Y}
function nullspace(rows,n){let B=basis(rows),piv=[...B.keys()].sort((a,b)=>a>b?-1:1),out=[];for(let i=0;i<n;i++){let v=bit(i);if(B.has(v))continue;let z=v;for(let p of piv)if(dot(B.get(p),z))z|=p;out.push(z)}return out}
function descriptor(F,K){let groups=[],ix=new Map(),u=[];for(let f of F){let a=f.map(r=>K.reduce((v,k,i)=>v|(BigInt(dot(r,k))<<BigInt(i)),0n)),j=a.findIndex(v=>v!==0n);if(j<0){u.push(f);continue}if(a.some(v=>v!==0n&&v!==a[j]))throw Error("rank2");let key=String(a[j]);if(!ix.has(key)){ix.set(key,groups.length);groups.push({a:a[j],terms:[]})}groups[ix.get(key)].terms.push({base:f[j],guards:f.flatMap((r,i)=>i===j?[]:[a[i]===0n?r:X(r,f[j])])})}
let H=[],piv=new Map();for(let i=0;i<groups.length;i++){let a=groups[i].a,w=bit(i);while(a){let p=low(a);if(!piv.has(p)){piv.set(p,[a,w]);break}let [x,y]=piv.get(p);a=X(a,x);w=X(w,y)}if(!a)H.push(w)}return {groups,u,H}}
function canon(rows){ops.canon++;let B=new Map();for(let x of rows){while(x&~1n){let p=low(x&~1n);if(!B.has(p)){B.set(p,x);break}x=X(x,B.get(p))}if(x===1n)return null}let p=[...B.keys()].sort((a,b)=>a>b?-1:1);for(let i=0;i<p.length;i++)for(let j=i+1;j<p.length;j++)if(B.get(p[j])&p[i])B.set(p[j],X(B.get(p[j]),B.get(p[i])));return [...B.values()].sort((a,b)=>a<b?-1:1)}
function dedup(F){let m=new Map();for(let f of F){let a=canon(f);if(a!==null)m.set(a.join(","),a)}return [...m.values()]}
let out=[];
for(let e of old.native){let R=reg.instances.find(x=>x.alias==="EB-"+e.alias),I=corpus.instances.find(x=>x.id===e.alias),G=compile(I),s=JSON.stringify(G.network)+"\n";if(sha256(s)!==R.sha256||s.length*8!==R.N_bits||sha256(I.dimacs)!==R.source_cnf.sha256||sha256(JSON.stringify(G.source_map)+"\n")!==R.source_map_sha256)throw Error("auth");let F=post(chart(G.network).fs).F;if(sha256(F.map(f=>f.join(",")).join(";"))!==e.postHash)throw Error("chart mismatch");let K=e.selected.K.map(BigInt),P=descriptor(F,K),freq=P.groups.map((_,i)=>P.H.filter(h=>h&bit(i)).length),J=freq.map((f,i)=>f>1?i:-1).filter(i=>i>=0);
 // Retain shared hub character contributions to each dependency row, not the raw hubs.
 let Rrows=P.H.map(h=>J.reduce((a,i)=>h&bit(i)?a^P.groups[i].a:a,0n)).filter(Boolean);
 // For disjoint dependency rows of length >2, retain one original observation per row as needed.
 // Test greedy extension: retain one group character from first remaining dependency, recompute K'.
 let rounds=0,retained=[];
 let Kp=K;
 function restricted(){return nullspace(Rrows,K.length).map(v=>K.reduce((a,k,i)=>v&bit(i)?a^k:a,0n))}
 Kp=restricted();let Q=descriptor(F,Kp);
 while(Q.H.length&&rounds<16){ops.probes++;let h=Q.H[0],g=Q.groups[Number(low(h).toString(2).length-1)],orig=g.terms[0].base;let rr=K.reduce((a,k,i)=>a|(BigInt(dot(orig,k))<<BigInt(i)),0n);if(!rr)throw Error("zero retained");Rrows.push(rr);retained.push(rr.toString());let prev=Kp.length;Kp=restricted();if(Kp.length>=prev)throw Error("no dimension change");Q=descriptor(F,Kp);rounds++}
 if(Q.H.length){out.push({alias:e.alias,decision:"UNKNOWN",why:"residual dependency",remaining:Q.H.length});continue}
 let used=F.flat().reduce((a,r)=>a|r&~1n,0n),vs=[];while(used){vs.push(low(used));used^=low(used)}let Y=complement(Kp,vs);if(Y.length+Kp.length!==vs.length)throw Error("basis");let tr=r=>Y.reduce((a,v,i)=>a|(BigInt(dot(r,v))<<BigInt(i+1)),r&1n);
 let projected=Q.u.map(f=>f.map(tr)),rawPairs=0;let capped=false;for(let g of Q.groups){let T=g.terms;for(let i=0;i<T.length;i++)for(let j=i+1;j<T.length;j++){ops.groupPairs++;rawPairs++;if(rawPairs>200000){capped=true;break}let a=T[i],b=T[j];let rows=[...a.guards,...b.guards,X(X(a.base,b.base),1n)];for(let r of rows)for(let k of Kp)if(dot(r,k))throw Error("projected row depends on K");projected.push(rows.map(tr))}if(capped)break}
 if(capped){out.push({alias:e.alias,decision:"UNKNOWN",why:"pair cap"});continue}
 projected=dedup(projected);let S=solve(projected,5000);
 out.push({alias:e.alias,postHash:e.postHash,initialDimension:vs.length,initialFactors:F.length,initialPrivate:K.length,retainedRank:basis(Rrows).size,extraRetention:rounds,projectedPrivate:Kp.length,projectedDimension:Y.length,untouched:Q.u.length,groups:Q.groups.length,pairProbes:rawPairs,projectedFactors:projected.length,projectionHash:sha256(projected.map(f=>f.join(",")).join(";")),decision:S.tree.status,replay:S.replay,nodes:S.ops.branch,solveOps:S.ops,retainedRows:Rrows.map(String),privateBasis:Kp.map(String),publicBasis:Y.map(String),projected:projected.map(f=>f.map(String)),tree:S.tree})
}
return {out,ops}
}
const fs=require("node:fs");const [r,c,o]=process.argv.slice(2);console.log(JSON.stringify(retain(JSON.parse(fs.readFileSync(r)),JSON.parse(fs.readFileSync(c)),JSON.parse(fs.readFileSync(o)),compile,sha256,chartWrapper,post,solve),null,2));
