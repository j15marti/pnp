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

function dual(P){
 const bit=i=>1n<<BigInt(i),low=x=>x&-x;
 let gs=[],ix=new Map();for(let i=0;i<P.t.length;i++){let t=P.t[i],a=String(t.a);if(!ix.has(a)){ix.set(a,gs.length);gs.push({a:t.a,indices:[]})}gs[ix.get(a)].indices.push(i)}
 let piv=new Map(),H=[];for(let i=0;i<gs.length;i++){let x=gs[i].a,w=bit(i);while(x){let p=low(x);if(!piv.has(p)){piv.set(p,[x,w]);break}let [u,v]=piv.get(p);x^=u;w^=v}if(!x)H.push(w)}
 let d=H.length,t=gs.length,cols=gs.map((_,i)=>H.reduce((a,h,j)=>a|((h&bit(i))?bit(j):0n),0n));
 let gates=[],I=2+2*P.t.length;
 function g(op,a,b=0){if(op==="not"&&a<2)return 1-a;if(op==="and"){if(!a||!b)return 0;if(a===1)return b;if(b===1||a===b)return a}if(op==="or"){if(a===1||b===1)return 1;if(!a)return b;if(!b||a===b)return a}if(op==="xor"){if(!a)return b;if(!b)return a;if(a===b)return 0}gates.push([op,a,b]);return I+gates.length-1}
 let and=(a,b)=>g("and",a,b),or=(a,b)=>g("or",a,b),not=a=>g("not",a),xor=(a,b)=>g("xor",a,b),bad=0,act=[],rhs=[];
 for(let group of gs){let a=0,b=0;for(let i of group.indices){let ai=2+2*i,bi=ai+1;a=or(a,and(ai,not(bi)));b=or(b,and(ai,bi))}bad=or(bad,and(a,b));act.push(or(a,b));rhs.push(b)}
 // Inactive group columns generate all attainable syndrome corrections.
 let B=Array.from({length:d},()=>Array(d).fill(0)),occupied=Array(d).fill(0);
 for(let i=0;i<t;i++){let free=not(act[i]),v=Array.from({length:d},(_,j)=>cols[i]&bit(j)?free:0);for(let p=0;p<d;p++){let take=and(v[p],not(occupied[p])),elim=and(v[p],occupied[p]),old=B[p];let row=v.map((x,j)=>xor(x,and(elim,old[j])));B[p]=old.map((x,j)=>or(x,and(take,v[j])));occupied[p]=or(occupied[p],take);v=row.map(x=>and(x,not(take)))}}
 let s=H.map(h=>rhs.reduce((a,b,j)=>h&bit(j)?xor(a,b):a,0));for(let p=0;p<d;p++){let z=and(s[p],occupied[p]);s=s.map((x,j)=>xor(x,and(z,B[p][j])))}for(let b of s)bad=or(bad,b);
 return {gates,bad,groups:t,nullity:d,dependencyBasis:H.map(String)};
}
function supplement(reg,corpus,old,compile,sha256,chart,post){
 let rng=12763;function next(n){rng=(Math.imul(rng,1664525)+1013904223)>>>0;return (rng>>>8)%n}
 const stats={cases:0,queries:0,yes:0,no:0,bruteTrials:0,gateEval:0,extensionChecks:0},bit=i=>1n<<BigInt(i),par=x=>{let p=0;while(x){x&=x-1n;p^=1}return p},low=x=>x&-x,evalr=(r,x)=>par(r&x&~1n)^Number(r&1n);
 function run(C,input){let a=[0,1,...input];for(let [op,i,j] of C.gates){stats.gateEval++;a.push(op==="and"?a[i]&a[j]:op==="or"?a[i]|a[j]:op==="xor"?a[i]^a[j]:1^a[i])}return a[C.bad]===0}
 function desc(F,K){let t=[],u=[];for(let f of F){let a=f.map(r=>K.reduce((v,k,i)=>v|(BigInt(par(r&k))<<BigInt(i)),0n)),j=a.findIndex(v=>v!==0n);if(j<0){u.push(f);continue}if(a.some(v=>v!==0n&&v!==a[j]))throw Error("not rank one");t.push({a:a[j],base:f[j],guards:f.flatMap((r,i)=>i===j?[]:[a[i]===0n?r:r^f[j]])})}return {t,u}}
 function test(P,C,K,y,brute=false){let input=[],piv=new Map(),ok=true;for(let t of P.t){let a=Number(t.guards.every(r=>evalr(r,y)===0)),b=1^evalr(t.base,y);input.push(a,b);if(!a||!ok)continue;let row=(t.a<<1n)|BigInt(b);while(row&~1n){let p=low(row&~1n);if(!piv.has(p)){piv.set(p,row);break}row^=piv.get(p)}if(row===1n)ok=false}
 let z=0n;if(ok){for(let p of [...piv.keys()].sort((a,b)=>a>b?-1:1)){let row=piv.get(p);if(evalr(row,z))z|=p}let x=y;for(let i=0;i<K.length;i++)if(z&bit(i+1))x^=K[i];if(P.t.some(t=>t.guards.every(r=>evalr(r,x)===0)&&evalr(t.base,x)===0))throw Error("bad lift")}
 let actual=run(C,input);if(actual!==ok)throw Error("dual vs GE");stats.queries++;if(actual)stats.yes++;else stats.no++;
 if(brute){let hit=false;for(let w=0;w<2**K.length;w++){stats.bruteTrials++;let x=y;for(let i=0;i<K.length;i++)if(w&(1<<i))x^=K[i];if(P.t.every(t=>!t.guards.every(r=>evalr(r,x)===0)||evalr(t.base,x)===1)){hit=true;break}}if(actual!==hit)throw Error("brute")}
 return actual}
 let native=[];for(let e of old.native){let R=reg.instances.find(x=>x.alias==="EB-"+e.alias),I=corpus.instances.find(x=>x.id===e.alias),G=compile(I),s=JSON.stringify(G.network)+"\n";if(sha256(s)!==R.sha256||s.length*8!==R.N_bits||sha256(I.dimacs)!==R.source_cnf.sha256||sha256(JSON.stringify(G.source_map)+"\n")!==R.source_map_sha256)throw Error("auth");let F=post(chart(G.network).fs).F;if(sha256(F.map(f=>f.join(",")).join(";"))!==e.postHash)throw Error("chart mismatch");let K=e.selected.K.map(BigInt),P=desc(F,K),C=hub(P),bits=F.flat().reduce((m,r)=>m|r&~1n,0n),vs=[];while(bits){vs.push(low(bits));bits^=low(bits)}let B=new Map();function add(v){while(v){let p=low(v);if(!B.has(p)){B.set(p,v);return true}v^=B.get(p)}return false}for(let k of K)if(!add(k))throw Error("K dependency");let Y=vs.filter(add);if(Y.length+K.length!==vs.length)throw Error("basis");
 // Independently verify maximality: E(K) consists exactly of K by rank of all extension equations.
 let E=[];for(let f of F){let u=K.map(k=>f.map(r=>par(r&k))).find(a=>a.includes(1));if(!u)continue;let j=u.indexOf(1);for(let i=0;i<f.length;i++)E.push((f[i]^(u[i]?f[j]:0n))&~1n)}let M=new Map();for(let row of E){let x=row;while(x){let p=low(x);if(!M.has(p)){M.set(p,x);break}x^=M.get(p)}}if(vs.length-M.size!==K.length)throw Error("not maximal");stats.extensionChecks++;
 // Known independent chart local queries; no claim about entire native instance.
 let yes=0;for(let j=0;j<32;j++){let y=0n;for(let v of Y)if(next(2))y^=v;if(test(P,C,K,y))yes++}
 native.push({alias:e.alias,postHash:e.postHash,privateDimension:K.length,remainingBoundary:Y.length,touched:P.t.length,untouched:P.u.length,groups:C.groups,nullity:C.nullity,primalGates:e.selected.gateCount,hubGates:C.gates.length,hubs:C.hubs,hubRank:C.hubRank,hubStates:C.hubStates,localYes:yes,localNo:32-yes,verifiedMaximal:true,decision:"UNKNOWN",dependencyBasis:C.dependencyBasis})}
 let begin={...stats};
 for(let j=0;j<200;j++){let k=1+next(6),b=1+next(4),K=Array.from({length:k},(_,i)=>bit(i+1)),F=[],m=1+next(16);for(let i=0;i<m;i++){let a=BigInt(1+next(2**k-1))<<1n,r=(BigInt(next(2**b))<<BigInt(k+1))|BigInt(next(2)),g=(BigInt(next(2**b))<<BigInt(k+1))|BigInt(next(2));F.push(next(2)?[a|r,g]:[a|r])}let P=desc(F,K),C=hub(P);stats.cases++;for(let y=0;y<2**b;y++)test(P,C,K,BigInt(y)<<BigInt(k+1),true)}
 let abstract=Object.fromEntries(Object.keys(stats).map(k=>[k,stats[k]-begin[k]]));return {native,abstract,total:stats}
}

function hub(P){
 const bit=i=>1n<<BigInt(i),low=x=>x&-x,par=x=>{let p=0;while(x){x&=x-1n;p++}return p};
 let gs=[],ix=new Map();for(let i=0;i<P.t.length;i++){let t=P.t[i],a=String(t.a);if(!ix.has(a)){ix.set(a,gs.length);gs.push({a:t.a,indices:[]})}gs[ix.get(a)].indices.push(i)}
 let piv=new Map(),H=[];for(let i=0;i<gs.length;i++){let x=gs[i].a,w=bit(i);while(x){let p=low(x);if(!piv.has(p)){piv.set(p,[x,w]);break}let [u,v]=piv.get(p);x^=u;w^=v}if(!x)H.push(w)}
 let d=H.length,t=gs.length,cols=gs.map((_,i)=>H.reduce((a,h,j)=>a|((h&bit(i))?bit(j):0n),0n)),J=cols.map((c,i)=>par(c)>1?i:-1).filter(i=>i>=0);
 // RREF-style elimination records coordinate labels in independent original columns.
 let B=new Map(),basis=[];function coord(c,add=false){let x=c,w=0n;while(x){let p=low(x);if(B.has(p)){let [u,v]=B.get(p);x^=u;w^=v}else{if(!add)throw Error("outside span");let b=bit(basis.length);basis.push(c);B.set(p,[x,w^b]);return b}}return w}
 for(let i of J)coord(cols[i],true);let r=basis.length;if(r>12)return dual(P); // bounded experimental cap with exact polynomial symbolic-GE fallback
 let gates=[],I=2+2*P.t.length;
 function g(op,a,b=0){if(op==="not"&&a<2)return 1-a;if(op==="and"){if(!a||!b)return 0;if(a===1)return b;if(b===1||a===b)return a}if(op==="or"){if(a===1||b===1)return 1;if(!a)return b;if(!b||a===b)return a}if(op==="xor"){if(!a)return b;if(!b)return a;if(a===b)return 0}gates.push([op,a,b]);return I+gates.length-1}
 let and=(a,b)=>g("and",a,b),or=(a,b)=>g("or",a,b),not=a=>g("not",a),xor=(a,b)=>g("xor",a,b),bad=0,allow0=[],allow1=[];
 for(let group of gs){let a=0,b=0;for(let i of group.indices){let ai=2+2*i,bi=ai+1;a=or(a,and(ai,not(bi)));b=or(b,and(ai,bi))}bad=or(bad,and(a,b));allow0.push(not(b));allow1.push(not(a))}
 // attainable hub syndrome DP in r coordinates (not 2^|J|).
 let q=2**r,dp=Array(q).fill(0);dp[0]=1;for(let i of J){let h=Number(coord(cols[i]));dp=dp.map((x,j)=>or(and(x,allow0[i]),and(dp[j^h],allow1[i])))}
 // Each nonhub contributes to at most one equation. Compute local attainable parity.
 let E=Array.from({length:d},()=>[1,0]);for(let i=0;i<t;i++)if(par(cols[i])===1){let j=cols[i].toString(2).length-1,[a,b]=E[j];E[j]=[or(and(a,allow0[i]),and(b,allow1[i])),or(and(b,allow0[i]),and(a,allow1[i]))]}
 let good=0;for(let s=0;s<q;s++){let code=0n;for(let j=0;j<r;j++)if(s&(1<<j))code^=basis[j];let p=dp[s];for(let j=0;j<d;j++)p=and(p,E[j][code&bit(j)?1:0]);good=or(good,p)}
 return {gates,bad:or(bad,not(good)),groups:t,nullity:d,dependencyBasis:H.map(String),hubs:J.length,hubRank:r,hubStates:q};
}

const fs=require("node:fs");const [r,c,o]=process.argv.slice(2);console.log(JSON.stringify(supplement(JSON.parse(fs.readFileSync(r)),JSON.parse(fs.readFileSync(c)),JSON.parse(fs.readFileSync(o)),compile,sha256,chartWrapper,post),null,2));
