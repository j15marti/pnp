function sha256(s){
 const rr=(x,n)=>(x>>>n)|(x<<(32-n)), k=[],h=[];for(let p=2;k.length<64;p++){let prime=true;for(let q=2;q*q<=p;q++)if(p%q===0){prime=false;break}if(prime){if(h.length<8)h.push((Math.sqrt(p)%1*4294967296)|0);k.push((Math.cbrt(p)%1*4294967296)|0)}}
 const len=s.length, a=Array.from(s,c=>c.charCodeAt(0)); if(a.some(x=>x>127))throw Error("ASCII only");a.push(128);while(a.length%64!==56)a.push(0);for(let i=7;i>=0;i--)a.push(Math.floor(len*8/2**(8*i))%256);
 for(let i=0;i<a.length;i+=64){let w=[];for(let j=0;j<16;j++)w.push((a[i+4*j]<<24)|(a[i+4*j+1]<<16)|(a[i+4*j+2]<<8)|a[i+4*j+3]);for(let j=16;j<64;j++){let x=w[j-15],y=w[j-2];w[j]=(w[j-16]+(rr(x,7)^rr(x,18)^(x>>>3))+w[j-7]+(rr(y,17)^rr(y,19)^(y>>>10)))|0}let [A,B,C,D,E,F,G,H]=h;for(let j=0;j<64;j++){let t=(H+(rr(E,6)^rr(E,11)^rr(E,25))+((E&F)^(~E&G))+k[j]+w[j])|0,u=((rr(A,2)^rr(A,13)^rr(A,22))+((A&B)^(A&C)^(B&C)))|0;H=G;G=F;F=E;E=(D+t)|0;D=C;C=B;B=A;A=(t+u)|0}h.forEach((v,j)=>h[j]=(v+[A,B,C,D,E,F,G,H][j])|0)}return h.map(v=>(v>>>0).toString(16).padStart(8,"0")).join("");
}

function compile(instance){
 const lines=instance.dimacs.trimEnd().split("\n"),h=lines.shift().split(" ").map((s,i)=>i>=2?Number(s):s);if(h[0]!=="p"||h[1]!=="cnf"||h[2]!==instance.nvars||h[3]!==lines.length)throw Error("header");
 const n=instance.nvars,F=[];let next=n;
 for(const line of lines){let a=line.split(/\s+/).map(Number);if(a.pop()!==0)throw Error("clause");if(!a.length){let v=++next;F.push([v,v,v],[-v,-v,-v])}else if(a.length<=3){while(a.length<3)a.push(a[a.length-1]);F.push(a)}else{let prev=++next;F.push([a[0],a[1],prev]);for(let j=2;j<a.length-2;j++){let t=++next;F.push([-prev,a[j],t]);prev=t}F.push([-prev,a[a.length-2],a[a.length-1]])}}
 const types=[],used=[],edges=[],groups=new Map();const V=t=>{types.push(t);used.push(0);return types.length-1},P=v=>4*v+used[v]++,E=(a,b,s=0)=>edges.push([a,b,s]),wire=(a,b,s)=>{let v=Array.from({length:5},()=>V("E"));for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)if(i!==0||j!==1)E(P(v[i]),P(v[j]));E(a,P(v[0]),s);E(b,P(v[1]),0)},occ=(id,s,p)=>{if(!groups.has(id))groups.set(id,[]);groups.get(id).push([p,s])};
 F.forEach(([a,b,c],i)=>{const L=x=>["x"+Math.abs(x),Number(x<0)],z="z"+i,T=[[L(a),L(b),[z,0]],[[z,1],L(c),["f",0]]];for(let j=0;j<2;j++)for(let k=0;k<2;k++){let v=V("B");for(const [id,s] of T[j])occ(id,s,P(v));occ("w"+i+"_"+j,0,P(v))}});
 for(const [id,O] of groups){if(O.length===2){wire(O[0][0],O[1][0],O[0][1]^O[1][1]);continue}const a=Array.from({length:(O.length-2)/2},()=>V("E"));for(let i=1;i<a.length;i++)wire(P(a[i-1]),P(a[i]),0);let k=0;for(const v of a)while(used[v]<4){const [p,s]=O[k++];wire(P(v),p,s)}if(k!==O.length)throw Error("fanout")}
 const ports=new Set(),pairs=new Set();for(const [a,b,s] of edges){let u=a>>2,v=b>>2,k=Math.min(u,v)+":"+Math.max(u,v);if(u===v||ports.has(a)||ports.has(b)||pairs.has(k)||![0,1].includes(s))throw Error("invalid");ports.add(a);ports.add(b);pairs.add(k)}if(used.some(x=>x!==4)||ports.size!==4*types.length)throw Error("degree");return {format:"STRICT-EB4-v1",types,edges}
}

function run(reg,corpus){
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
 // For each bad flat, split private rank 0 or 1. A rank-one bad flat
 // requires a*z+b(y)=1 whenever every guard row is zero.
 function project(fs,mask,cap=4096){ops.probe++;let groups=new Map(),untouched=[],touched=[];
 for(let f of fs){let a=0n,base=0n,guards=[];for(let r of f){let v=r&mask;if(!v)guards.push(r);else if(!a){a=v;base=r}else if(a===v)guards.push(X(r,base));else return {status:"RANK2"}}
 if(!a){untouched.push(f);continue}let key=a.toString();if(!groups.has(key))groups.set(key,{a,terms:[]});groups.get(key).terms.push({guard:guards,b:X(base,a)^1n});touched.push(f)}
 let gs=[...groups.values()],piv=new Map(),deps=[];
 for(let i=0;i<gs.length;i++){let x=gs[i].a,c=bit(i);while(x){let p=low(x);if(piv.has(p)){let q=piv.get(p);x=X(x,q.x);c=X(c,q.c)}else{piv.set(p,{x,c});break}}if(!x)deps.push(c)}
 // Components of dependency support; independent groups never need a circuit.
 let par=gs.map((_,i)=>i);function find(i){while(par[i]!==i)i=par[i];return i}function union(i,j){par[find(i)]=find(j)}
 const indices=c=>{let out=[];for(let i=0;i<gs.length;i++)if(c&bit(i))out.push(i);return out};
 for(let c of deps){let v=indices(c);for(let j=1;j<v.length;j++)union(v[0],v[j])}
 let cs=new Map();for(let c of deps){let id=find(indices(c)[0]);if(!cs.has(id))cs.set(id,[]);cs.get(id).push(c)}
 let raw=0,max=0;for(let v of cs.values()){max=Math.max(max,v.length);raw+=2**v.length-1;if(raw>cap)return {status:"CAP",maxNullity:max,groups:gs.length,touched:touched.length}}
 let circuits=[];for(let v of cs.values())for(let j=1;j<2**v.length;j++){let c=0n;for(let i=0;i<v.length;i++)if(j&(1<<i))c=X(c,v[i]);circuits.push(indices(c));ops.dependency++}
 let stats={status:"OK",groups:gs.length,touched:touched.length,untouched:untouched.length,maxNullity:max,dependencies:deps.length,tests:circuits.length,guardTerms:touched.length,dependencyLiterals:circuits.reduce((s,c)=>s+c.length,0)};
 return { ...stats,gs,circuits,untouched,touched,mask };
 }
 function feasible(P,y,local=false){ops.query++;if(!local&&P.untouched.some(f=>f.every(r=>ev(r,y)===0)))return false;let g=P.gs.map(g=>{let m=0;for(let t of g.terms)if(t.guard.every(r=>ev(r,y)===0))m|=1<<ev(t.b,y);return m});if(g.includes(3))return false;return !P.circuits.some(c=>c.every(i=>g[i]!==0)&&c.reduce((v,i)=>v^(g[i]===2?1:0),0)===1)}
 function lift(P,y){if(!feasible(P,y))return null;let rows=[];for(let g of P.gs)for(let t of g.terms)if(t.guard.every(r=>ev(r,y)===0))rows.push(g.a|BigInt(ev(t.b,y)));let b=basis(rows);if(!b)throw Error("lift");let z=0n;for(let [p,r] of b)if(r&1n)z|=p;return y|z}
 function brute(fs,y,vars){for(let j=0;j<2**vars.length;j++){let x=y;for(let i=0;i<vars.length;i++)if(j&(1<<i))x|=bit(vars[i]);ops.brute++;if(fs.every(f=>!f.every(r=>ev(r,x)===0)))return x}return null}
 let seed=792345;function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n}
 const summary=P=>Object.fromEntries(Object.entries(P).filter(([k,v])=>typeof v==="number"||typeof v==="string"));
 let native=[];
 for(let alias of ["JOINT-24","RANDOM-3CNF-40"]){let R=reg.instances.find(r=>r.alias==="EB-"+alias),I=corpus.instances.find(i=>i.id===alias),G=compile(I),s=JSON.stringify(G)+"\n",hash=sha256(s);if(hash!==R.sha256||s.length*8!==R.N_bits||sha256(I.dimacs)!==R.source_cnf.sha256)throw Error("auth "+alias+" "+hash);let C=chart(G),F=C.fs;let order=C.free.map(i=>({i,c:F.filter(f=>f.some(r=>r&bit(i))).length})).sort((a,b)=>a.c-b.c||a.i-b.i).map(t=>t.i);
 let best=null,attempts=0,rank2=0,caps=0;const consider=vs=>{let M=vs.reduce((a,i)=>a|bit(i),0n),P=project(F,M);attempts++;if(P.status==="RANK2"){rank2++;return null}if(P.status==="CAP"){caps++;return null}if(!best||vs.length>best.vars.length||(vs.length===best.vars.length&&P.dependencyLiterals<best.P.dependencyLiterals))best={vars:[...vs],P};return P};
 for(let i of order)consider([i]);
 for(let i of order.slice(0,16)){let vs=[i];for(let j of order){if(vs.includes(j)||vs.length>=12)continue;if(consider([...vs,j]))vs.push(j)}}
 let {vars,P}=best;let localOK=0,localNo=0,queries=0;for(let j=0;j<32;j++){let y=0n;for(let i of C.free)if(!(P.mask&bit(i))&&rnd(2))y|=bit(i);let a=feasible(P,y,true),b=brute(P.touched,y,vars)!==null;if(a!==b)throw Error("native local mismatch");queries++;if(a)localOK++;else localNo++}
 native.push({alias,hash,N:R.N_bits,carriers:C.carriers,parityRank:C.parityRank,free:C.free.length,originalB:C.originalB,factors:F.length,attempts,rank2,caps,selected:vars,projection:summary(P),localQueries:queries,localFeasible:localOK,localInfeasible:localNo,chartHash:sha256(F.map(f=>f.join(",")).join(";")),decision:"UNKNOWN",selectedPrivateMask:P.mask.toString(),projectionDescriptor:{groups:P.gs.map(g=>({a:g.a.toString(),terms:g.terms.map(t=>({guard:t.guard.map(String),b:String(t.b)}))})),dependencies:P.circuits,untouched:P.untouched.map(f=>f.map(String))}});
 }
 let random={systems:0,queries:0,feasible:0,infeasible:0,lifts:0};for(let t=0;t<240;t++){let p=1+rnd(5),s=1+rnd(4),vars=Array.from({length:p},(_,i)=>i+1),mask=vars.reduce((a,i)=>a|bit(i),0n),fs=[];let m=1+rnd(10);for(let j=0;j<m;j++){let a=BigInt(1+rnd(2**p-1))<<1n,b=(BigInt(rnd(2**s))<<BigInt(p+1))|BigInt(rnd(2)),g=(BigInt(rnd(2**s))<<BigInt(p+1))|BigInt(rnd(2));fs.push(rnd(2)?[a|b,g]:[a|b])}fs=dedup(fs);let P=project(fs,mask);if(P.status!=="OK")throw Error("test cap");random.systems++;for(let j=0;j<2**s;j++){let y=BigInt(j)<<BigInt(p+1),a=feasible(P,y),b=brute(fs,y,vars)!==null;if(a!==b)throw Error("random mismatch");random.queries++;if(a){random.feasible++;let x=lift(P,y);if(x===null||fs.some(f=>f.every(r=>ev(r,x)===0)))throw Error("bad lift");random.lifts++}else random.infeasible++}}
 let growth=[];for(let k of [2,4,8,16,32,64,128]){let fs=[],mask=0n,all=0n;for(let i=1;i<=k;i++){mask|=bit(i);all|=bit(i);for(let j=0;j<2;j++){let a=bit(k+2*(i-1)+j+1);fs.push([bit(i)^1n,a^1n])}}let closing=bit(3*k+1);fs.push([all,closing^1n]);let P=project(fs,mask);if(P.status!=="OK")throw Error("growth");let yall=((1n<<BigInt(3*k+2))-1n)&~mask&~1n, yoff=yall^bit(k+1)^bit(k+2);if(feasible(P,yall)||!feasible(P,yoff)||lift(P,yoff)===null)throw Error("growth mismatch");growth.push({k,minimalConflictSupports:(2n**BigInt(k)).toString(),...summary(P)})}
 return {native,random,growth,ops};
}
const fs=require('node:fs'); const [r,c]=process.argv.slice(2);console.log(JSON.stringify(run(JSON.parse(fs.readFileSync(r)),JSON.parse(fs.readFileSync(c))),null,2));
