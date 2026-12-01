// node check.js benchmarks.json compile.js instance-registry-v1.json
// Pinned inputs listed in report.md. Node replay additionally checks SHA-256.
function audit(corpus,compile,registry,sha256=null){
const bit=i=>1n<<BigInt(i), hi=x=>x.toString(2).length-1;
function reduce(B,x,t=0n){while(x){let p=hi(x);if(!B.has(p))break;let [y,u]=B.get(p);x^=y;t^=u}return [x,t]}
function insert(B,x,t=0n){[x,t]=reduce(B,x,t);if(x)B.set(hi(x),[x,t]);return [x,t]}
function basis(rows){let b=new Map;for(let x of rows)insert(b,x);return [...b.values()].map(a=>a[0])}
function inter(U,V){let B=new Map;for(let u of U)insert(B,u);let out=[];for(let v of V){let [x,t]=insert(B,v,v);if(!x&&t)out.push(t)}return basis(out)}
function par(x){let p=0;while(x){x&=x-1n;p^=1}return p}
function affine(n,rows){let B=new Map;for(let [x,t] of rows){let [r,c]=insert(B,x,BigInt(t));if(!r&&c)return null}let rem=[];for(let i=0;i<n;i++){let x=bit(i),t=0n;for(let p=n-1;p>=0;p--)if((x&bit(p))&&B.has(p)){let [a,b]=B.get(p);x^=a;t^=b}rem.push([x,Number(t)])}return {rem,dim:n-B.size}}
function factor(lits,fn){return {rows:lits.map(x=>x[0]),signs:lits.map(x=>x[1]),fn}}
const occ=k=>x=>x.reduce((a,b)=>a+b,0)===k;
function local(F){let U=basis(F.rows),out=[];for(let k=0;k<2**U.length;k++){let B=new Map;U.forEach((u,i)=>insert(B,u,BigInt((k>>i)&1)));let x=F.rows.map((r,i)=>{let [z,t]=reduce(B,r);if(z)throw Error("local span");return Number(t)^F.signs[i]});if(F.fn(x))out.push(k)}return {U,out}}
function evalDP(F,cap=12){let locals=F.map(local),m=F.length,P=[],prev=[],w=0,states=new Set([0]),steps=0,declined=false;
for(let i=0;i<m;i++){let {U,out}=locals[i],rest=basis(locals.slice(i+1).flatMap(x=>x.U)),nextP=basis([...P,...U]),next=inter(nextP,rest);w=Math.max(w,prev.length,next.length);
if(w>cap)declined=true;
if(!declined&&states.size){let ns=new Set;for(let a of states)for(let b of out){steps++;let B=new Map;let ok=true;for(let j=0;j<prev.length;j++)insert(B,prev[j],BigInt((a>>j)&1));for(let j=0;j<U.length;j++){let [r,t]=insert(B,U[j],BigInt((b>>j)&1));if(!r&&t){ok=false;break}}if(ok){let z=0;next.forEach((u,j)=>{let [r,t]=reduce(B,u);if(r)throw Error("parent span");z+=Number(t)*2**j});ns.add(z)}}states=ns}P=nextP;prev=next}
return {width:w,answer:declined?null:states.has(0),pairs:steps}}
function dpll(clauses){let nodes=0;function rec(F){nodes++;for(;;){if(F.some(c=>!c.length))return false;if(!F.length)return true;let u=F.find(c=>c.length===1);if(!u)break;F=F.filter(c=>!c.includes(u[0])).map(c=>c.filter(x=>x!==-u[0]))}let l=F.reduce((a,b)=>a.length<=b.length?a:b)[0];return rec([...F,[l]])||rec([...F,[-l]])}return {answer:rec(clauses),nodes}}
function cnf(s){return s.dimacs.trim().split("\n").slice(1).map(l=>l.trim().split(/\s+/).map(Number).slice(0,-1))}
function fnv(s){let h=2166136261;for(let c of s)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return h.toString(16).padStart(8,"0")}
function native(G){let n=G.types.length*4,P=Array.from({length:n},(_,i)=>i),s=new Uint8Array(n),size=new Int32Array(n).fill(1);function find(x){if(P[x]===x)return [x,0];let [r,t]=find(P[x]);s[x]^=t;P[x]=r;return [r,s[x]]}function join(a,b,t){let [x,u]=find(a),[y,v]=find(b);if(x===y){if((u^v)!==t)throw Error("wire contradiction");return}if(size[x]<size[y])[x,y]=[y,x];P[y]=x;s[y]=u^v^t;size[x]+=size[y]}G.edges.forEach(([a,b,t])=>join(a,b,t));G.types.forEach((t,i)=>{if(t==="E")for(let j=1;j<4;j++)join(4*i,4*i+j,0)});
let ids=new Map,raw=[];G.types.forEach((t,i)=>{if(t==="B"){let row=[];for(let j=0;j<4;j++){let [r,c]=find(4*i+j);if(!ids.has(r))ids.set(r,ids.size);row.push([ids.get(r),c])}raw.push(row)}});
let A=affine(ids.size,raw.map(l=>[l.reduce((a,[i])=>a^bit(i),0n),l.reduce((a,[,s])=>a^s,0)]));if(!A)return {phases:ids.size,parityContradiction:true};
let F=raw.map(l=>factor(l.map(([i,c])=>[A.rem[i][0],A.rem[i][1]^c]),occ(2)));
return {phases:ids.size,affineDim:A.dim,...evalDP(F)}}
let seed=0x13572468;function rnd(n){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n}
let comparisons=0,sat=0,unsat=0,maxWidth=0;for(let j=0;j<1000;j++){let n=1+rnd(8),m=1+rnd(10),F=Array.from({length:m},()=>factor(Array.from({length:4},()=>[BigInt(rnd(2**n)),rnd(2)]),occ(2)));let truth=false;for(let k=0;k<2**n;k++){comparisons++;if(F.every(f=>f.fn(f.rows.map((r,i)=>par(r&BigInt(k))^f.signs[i]))))truth=true}let z=evalDP(F);if(z.answer!==truth)throw Error("differential");maxWidth=Math.max(maxWidth,z.width);truth?sat++:unsat++}
let prism=[];for(let n of [4,6,8,10,12,24,48,96]){let raw=Array.from({length:n},(_,i)=>[i,(i+1)%n,(i+2)%n]),A=affine(n,raw.map(l=>[l.reduce((a,i)=>a^bit(i),0n),1]));let F=raw.map(l=>factor(l.map(i=>A.rem[i]),occ(1)));let z=evalDP(F);if(z.answer!==(n%3===0))throw Error("prism");prism.push({n,dim:A.dim,...z})}
let growing=[];for(let m of [4,16,64,128]){let F=[],v=i=>bit(i+1)-1n;for(let i=0;i<m;i++){let a=v(i),b=v(i+1);F.push(factor([[a,0],[b,0],[a,1],[b,1]],occ(2)));F.push(factor([[a,0],[b,0],[0n,1],[0n,0]],occ(2)))}let ok=evalDP(F);F.push(factor([[v(m),0],[v(m),0],[0n,1],[0n,1]],occ(2)));F.unshift(factor([[v(0),0],[v(0),0],[0n,0],[0n,0]],occ(2)));let no=evalDP(F);if(!ok.answer||no.answer!==false)throw Error("chain");growing.push({m,globalRank:m+1,ok,bad:no})}
let sources=[];for(let id of ["JOINT-24","RANDOM-3CNF-40"]){let x=corpus.instances.find(t=>t.id===id),F=cnf(x),d=dpll(F);if(fnv(x.dimacs)!==x.checksum_fnv1a32||x.dimacs.length*8!==x.encoded_bits_ascii)throw Error("corpus");let G=compile(x).network,bytes=JSON.stringify(G)+"\n",reg=registry.instances.find(t=>t.alias==="EB-"+id);if(bytes.length*8!==reg.N_bits)throw Error("native length");if(sha256&&(sha256(bytes)!==reg.sha256||sha256(x.dimacs)!==reg.source_cnf.sha256))throw Error("SHA-256");let N=native(G);sources.push({id,sourceBits:x.encoded_bits_ascii,fnv:fnv(x.dimacs),dpll:d,nativeBits:bytes.length*8,nativeFNV:fnv(bytes),registrySHA:reg.sha256,shaVerified:!!sha256,...N})}
return {random:{instances:1000,comparisons,sat,unsat,maxWidth},prism,growing,sources}
}
const fs=require('node:fs'),crypto=require('node:crypto');
const [corpus,compiler,registry]=process.argv.slice(2).map(p=>fs.readFileSync(p,'utf8'));
const body=compiler.slice(compiler.indexOf('function compile('),compiler.indexOf('function auditLocal('));
const compile=new Function(body+'; return compile;')();
console.log(JSON.stringify(audit(JSON.parse(corpus),compile,JSON.parse(registry),s=>crypto.createHash('sha256').update(s,'utf8').digest('hex')),null,2));
