"use strict";
function run(corpus){
const stats={smallCases:0,satCases:0,unsatCases:0,sourceAssignments:0,selectorAssignments:0,splitSections:0,deletionWitnesses:0,literalTests:0,projectionClauses:0,localSplitAssignments:0},rows=[];
function ok(v,m){if(!v)throw Error(m)}
function truth(l,x){stats.literalTests++;return x[Math.abs(l)]===(l>0?1:0)}
function sat(c,x){return c.some(l=>truth(l,x))}
function norm(F){return [...new Map(F.filter(c=>!c.some(l=>c.includes(-l))).map(c=>{let a=[...new Set(c)].sort((a,b)=>a-b);return [a.join(","),a]})).values()]}
function split(lits,alloc){let z=[],clauses=[];if(lits.length<=3)clauses=[lits];else{for(let k=0;k<lits.length-3;k++)z.push(alloc());clauses.push([lits[0],lits[1],z[0]]);for(let k=1;k<z.length;k++)clauses.push([-z[k-1],lits[k+1],z[k]]);clauses.push([-z[z.length-1],lits[lits.length-2],lits[lits.length-1]]);}return {z,clauses}}
function build(F,n){let m=F.length,v=n+m,blocks=[],flat=[];const s=i=>n+i+1;
function add(lits,kind,i,j=0){let {z,clauses}=split(lits,()=>++v);let start=flat.length;flat.push(...clauses);blocks.push({lits,kind,i,j,z,clauses,start})}
for(let i=0;i<m;i++){let other=Array.from({length:m},(_,j)=>s(j)).filter((_,j)=>j!==i);add([...other,...F[i]],"A",i);for(let l of F[i])add([-s(i),...other,-l],"B",i,l)}
for(let i=0;i<m;i++)for(let j=i+1;j<m;j++)add([-s(i),-s(j)],"D",i,j);return {F,n,m,v,blocks,flat}}
function section(B,x,skip=-1){for(let k=0;k<B.z.length;k++)x[B.z[k]]=skip>=0?+(k<skip):+(k===0?!truth(B.lits[0],x)&&!truth(B.lits[1],x):x[B.z[k-1]]===1&&!truth(B.lits[k+1],x))}
function deletion(G,bi,ci){let B=G.blocks[bi],x=new Uint8Array(G.v+1);x[G.n+B.i+1]=1;if(B.kind==="D")x[G.n+B.j+1]=1;else{for(let l of G.F[B.i])x[Math.abs(l)]=+(l<0);if(B.kind==="B")x[Math.abs(B.j)]=+(B.j>0)}
for(let i=0;i<G.blocks.length;i++)section(G.blocks[i],x,i===bi?ci:-1);
for(let i=0;i<G.flat.length;i++)ok(sat(G.flat[i],x)===(i!==B.start+ci),"deletion witness");stats.deletionWitnesses++}
function projection(G){let map=new Map();for(let i=1;i<=G.n;i++)map.set(i,i);for(let i=G.n+1;i<=G.n+G.m;i++)map.set(i,false);
for(let B of G.blocks)for(let k=0;k<B.z.length;k++){let p=B.lits.slice(0,k+2).filter(l=>Math.abs(l)<=G.n);if(B.kind==="A"){ok(p.length<=1,"nonliteral section");map.set(B.z[k],p.length?-p[0]:true)}else map.set(B.z[k],false)}
let out=[];for(let c of G.flat){stats.projectionClauses++;let a=c.map(l=>{let v=map.get(Math.abs(l));return l>0?v:typeof v==="boolean"?!v:-v});if(a.includes(true))continue;a=a.filter(v=>v!==false);if(a.some(l=>a.includes(-l)))continue;out.push([...new Set(a)].sort((a,b)=>a-b).join(","))}
ok(JSON.stringify(out.sort())===JSON.stringify(G.F.map(c=>c.slice().sort((a,b)=>a-b).join(",")).sort()),"projection")}
function bits(G){return 8*("p cnf "+G.v+" "+G.flat.length+"\n"+G.flat.map(c=>c.join(" ")+" 0\n").join("")).length}
function sample(G){for(let i of new Set([0,Math.floor(G.blocks.length/3),Math.floor(G.blocks.length*2/3),G.blocks.length-1]))for(let j of new Set([0,Math.floor(G.blocks[i].clauses.length/2),G.blocks[i].clauses.length-1]))deletion(G,i,j)}
let seed=827183;function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n}
for(let t=0;t<120;t++){let n=3,F=t%3===0?[[1],[-1]]:[];for(let i=0,k=2+rand(5);i<k;i++){let pool=[1,2,3],c=[];for(let j=0,w=1+rand(3);j<w;j++){let v=pool.splice(rand(pool.length),1)[0];c.push(rand(2)?v:-v)}F.push(c)}F=norm(F);if(F.length<2)F.push(F[0].map(l=>-l));let G=build(F,n);projection(G);let found=false;
for(let a=0;a<8;a++){let x=new Uint8Array(G.v+1);for(let i=1;i<=n;i++)x[i]=(a>>(i-1))&1;let src=F.every(c=>sat(c,x));found||=src;stats.sourceAssignments++;
for(let b=0;b<(1<<G.m);b++){for(let i=0;i<G.m;i++)x[n+i+1]=(b>>i)&1;ok(G.blocks.every(B=>sat(B.lits,x))===(b===0&&src),"wide equivalence");stats.selectorAssignments++;for(let B of G.blocks){section(B,x);ok(B.clauses.every(c=>sat(c,x))===sat(B.lits,x),"section");stats.splitSections++}}}
for(let i=0;i<G.blocks.length;i++)for(let j=0;j<G.blocks[i].clauses.length;j++)deletion(G,i,j);stats.smallCases++;stats[found?"satCases":"unsatCases"]++}
for(let w=1;w<=7;w++){let v=w,{z,clauses}=split(Array.from({length:w},(_,i)=>i+1),()=>++v);for(let a=0;a<(1<<w);a++){let any=false;for(let b=0;b<(1<<z.length);b++){let x=new Uint8Array(v+1);for(let i=1;i<=w;i++)x[i]=(a>>(i-1))&1;for(let i=0;i<z.length;i++)x[z[i]]=(b>>i)&1;let q=clauses.every(c=>sat(c,x));any||=q;stats.localSplitAssignments++}ok(any===(a!==0),"local split")}}
for(let k of [3,8,16,32,64,128])for(let odd of [false,true]){let F=[];for(let i=1;i<=k;i++){let j=i%k+1,s=odd&&i===k;F.push(s?[i,j]:[-i,j],s?[-i,-j]:[i,-j])}let G=build(norm(F),k);projection(G);sample(G);let x=new Uint8Array(G.v+1);for(let B of G.blocks)section(B,x);let v=G.flat.filter(c=>!sat(c,x)).length;ok(v===+odd,"cycle");rows.push({family:"cycle",k,odd,sourceClauses:F.length,targetVars:G.v,targetClauses:G.flat.length,targetN:bits(G),zeroSelectorViolations:v})}
function dpll(F,n){let nodes=0,visits=0;function restrict(C,l){let r=[];for(let c of C){visits+=c.length;if(!c.includes(l))r.push(c.filter(q=>q!==-l))}return r}
function rec(C){nodes++;for(;;){if(C.some(c=>!c.length))return {no:true};if(!C.length)return {sat:true};let u=C.find(c=>c.length===1);if(!u)break;C=restrict(C,u[0])}let v=Math.abs(C.reduce((a,b)=>a.length<=b.length?a:b)[0]);let a=rec(restrict(C,v));if(a.sat)return a;let b=rec(restrict(C,-v));if(b.sat)return b;return {v,a,b}}
let tree=rec(F),replayNodes=0;function verify(t,a){replayNodes++;let x=a.slice();for(;;){let change=false;for(let c of F){if(c.some(l=>x[Math.abs(l)]===(l>0?1:0)))continue;let u=c.filter(l=>x[Math.abs(l)]===-1);if(!u.length)return t.no===true;if(u.length===1){x[Math.abs(u[0])]=u[0]>0?1:0;change=true}}if(!change)break}if(!t.v||x[t.v]!==-1)return false;let b=x.slice();x[t.v]=1;b[t.v]=0;return verify(t.a,x)&&verify(t.b,b)}
return {nodes,visits,replay:verify(tree,new Int8Array(n+1).fill(-1)),replayNodes,tree}}
for(let id of ["JOINT-24","RANDOM-3CNF-40"]){let b=corpus.instances.find(x=>x.id===id),F=b.dimacs.trim().split("\n").filter(s=>!s.startsWith("p")&&!s.startsWith("c")).map(s=>s.trim().split(/\s+/).map(Number).slice(0,-1));let base=dpll(F,b.nvars);ok(base.replay,"source tree");let hash=2166136261;for(let c of b.dimacs)hash=Math.imul(hash^c.charCodeAt(0),16777619)>>>0;let fnv=hash.toString(16).padStart(8,"0");ok(fnv===b.checksum_fnv1a32&&b.dimacs.length*8===b.encoded_bits_ascii,"source consistency");
let N=norm(F),maxWidth=Math.max(...N.map(c=>c.length)),G=build(N,b.nvars);if(maxWidth<=3)projection(G);sample(G);rows.push({family:id,sourceN:b.dimacs.length*8,sourceVars:b.nvars,sourceClauses:F.length,normalizedClauses:N.length,maxWidth,fnv,targetVars:G.v,targetClauses:G.flat.length,targetN:bits(G),literalProjectionTested:maxWidth<=3,base})}
return {stats,rows};
}
const fs=require("fs");console.log(JSON.stringify(run(JSON.parse(fs.readFileSync(process.argv[2],"utf8"))),null,2));
