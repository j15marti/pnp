"use strict";
function run(corpus){
let stats={literalReads:0,wideComparisons:0,deletionWitnesses:0,projectedClauses:0,sourceNodes:0,sourceReplayNodes:0},rows=[];
function ok(b,m){if(!b)throw Error(m)}
function lit(l,x){stats.literalReads++;return x[Math.abs(l)]===+(l>0)}
function sat(c,x){return c.some(l=>lit(l,x))}
function build(F,n){let m=F.length,v=n+m,blocks=[],flat=[];ok(m>=2,"m");const z=i=>n+1+i;
function add(L,kind,i,j){let a=[],C=[];if(L.length<=3)C=[L];else{for(let k=0;k<L.length-3;k++)a.push(++v);C.push([L[0],L[1],a[0]]);for(let k=1;k<a.length;k++)C.push([-a[k-1],L[k+1],a[k]]);C.push([-a.at(-1),L.at(-2),L.at(-1)])}blocks.push({L,kind,i,j,a,C,start:flat.length});flat.push(...C)}
for(let i=0;i<m;i++){ok(F[i].length>0&&new Set(F[i].map(Math.abs)).size===F[i].length,"proper");add([z(i),...F[i]],"A",i);for(let l of F[i])add([z(i),-z((i+1)%m),-l],"B",i,l)}
add(Array.from({length:m},(_,i)=>-z(i)),"E",0);return {F,n,m,v,blocks,flat}}
function section(B,x,skip=-1){for(let k=0;k<B.a.length;k++)x[B.a[k]]=skip>=0?+(k<skip):+(k===0?!lit(B.L[0],x)&&!lit(B.L[1],x):x[B.a[k-1]]===1&&!lit(B.L[k+1],x))}
function deletion(G,b,j){let B=G.blocks[b],x=new Uint8Array(G.v+1);x.fill(1,G.n+1,G.n+G.m+1);if(B.kind!=="E"){x[G.n+1+B.i]=0;for(let l of G.F[B.i])x[Math.abs(l)]=+(l<0);if(B.kind==="B")x[Math.abs(B.j)]=+(B.j>0)}
for(let i=0;i<G.blocks.length;i++)section(G.blocks[i],x,i===b?j:-1);
for(let i=0;i<G.flat.length;i++)ok(sat(G.flat[i],x)===(i!==B.start+j),"deletion");stats.deletionWitnesses++}
function projection(G){let M=new Map();for(let i=1;i<=G.n;i++)M.set(i,i);for(let i=G.n+1;i<=G.n+G.m;i++)M.set(i,false);for(let B of G.blocks)for(let a of B.a){if(B.kind==="A"){ok(B.L.length===4,"width");M.set(a,-B.L[1])}else M.set(a,false)}
let P=[];for(let c of G.flat){stats.projectedClauses++;let l=c.map(q=>{let a=M.get(Math.abs(q));return q>0?a:typeof a==="boolean"?!a:-a});if(l.includes(true))continue;l=l.filter(a=>a!==false);if(l.some(a=>l.includes(-a)))continue;P.push([...new Set(l)].sort((a,b)=>a-b).join(","))}
ok(JSON.stringify(P.sort())===JSON.stringify(G.F.map(c=>c.slice().sort((a,b)=>a-b).join(",")).sort()),"projection")}
function bits(G){return 8*("p cnf "+G.v+" "+G.flat.length+"\n"+G.flat.map(c=>c.join(" ")+" 0\n").join("")).length}
function audit(G,all){if(Math.max(...G.F.map(c=>c.length))<=3)projection(G);for(let i=0;i<G.blocks.length;i++){if(!all&&![0,1,Math.floor(G.blocks.length/2),G.blocks.length-1].includes(i))continue;for(let j=0;j<G.blocks[i].C.length;j++)deletion(G,i,j)}}
let seed=111619;function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return(seed>>>8)%n}
for(let t=0;t<100;t++){let F=t%2===0?[[1],[-1]]:[];for(let i=0,k=2+rand(5);i<k;i++){let p=[1,2,3],c=[];for(let j=0,w=1+rand(3);j<w;j++){let v=p.splice(rand(p.length),1)[0];c.push(rand(2)?v:-v)}F.push(c)}let G=build(F,3);audit(G,true);
for(let a=0;a<8;a++){let x=new Uint8Array(G.v+1);for(let i=1;i<=3;i++)x[i]=a>>(i-1)&1;let src=F.every(c=>sat(c,x));for(let b=0;b<2**G.m;b++){for(let i=0;i<G.m;i++)x[4+i]=b>>i&1;for(let B of G.blocks)section(B,x);ok(G.flat.every(c=>sat(c,x))===(src&&b===0),"equiv");stats.wideComparisons++}}}
for(let k of [4,8,16,32,64,128])for(let odd of [0,1]){let F=[];for(let i=1;i<=k;i++){let j=i%k+1;F.push(odd&&i===k?[i,j]:[-i,j],odd&&i===k?[-i,-j]:[i,-j])}let G=build(F,k);audit(G,true);let x=new Uint8Array(G.v+1);for(let B of G.blocks)section(B,x);ok(G.flat.filter(c=>!sat(c,x)).length===odd,"cycle label");rows.push({k,odd,m:F.length,targetVars:G.v,targetClauses:G.flat.length,N:bits(G)})}
function source(F,n){let nodes=0,replayNodes=0,visits=0,replayVisits=0;
function rec(C){nodes++;for(;;){if(C.some(c=>!c.length))return {no:1};if(!C.length)return {yes:1};let u=C.find(c=>c.length===1);if(!u)break;C=restrict(C,u[0])}let v=Math.abs(C.reduce((a,b)=>a.length<=b.length?a:b)[0]);let a=rec(restrict(C,v));if(a.yes)return a;let b=rec(restrict(C,-v));if(b.yes)return b;return {v,a,b}}
function restrict(C,l){let r=[];for(let c of C){visits+=c.length;if(!c.includes(l))r.push(c.filter(q=>q!==-l))}return r}
let tree=rec(F);function verify(t,x){replayNodes++;x=x.slice();for(;;){let change=false;for(let c of F){replayVisits+=c.length;if(c.some(l=>x[Math.abs(l)]===+(l>0)))continue;let u=c.filter(l=>x[Math.abs(l)]===-1);if(!u.length)return t.no===1;if(u.length===1){x[Math.abs(u[0])]=+(u[0]>0);change=true}}if(!change)break}if(!t.v||x[t.v]!==-1)return false;let y=x.slice();x[t.v]=1;y[t.v]=0;return verify(t.a,x)&&verify(t.b,y)}
ok(verify(tree,new Int8Array(n+1).fill(-1)),"source UNSAT replay");stats.sourceNodes+=nodes;stats.sourceReplayNodes+=replayNodes;return {nodes,replayNodes,visits,replayVisits,tree}}
for(let id of ["JOINT-24","RANDOM-3CNF-40"]){let b=corpus.instances.find(x=>x.id===id);let F=b.dimacs.trim().split("\n").filter(s=>!s.startsWith("p")&&!s.startsWith("c")).map(s=>s.trim().split(/\s+/).map(Number).slice(0,-1));let hash=2166136261;for(let c of b.dimacs)hash=Math.imul(hash^c.charCodeAt(0),16777619)>>>0;ok(hash.toString(16).padStart(8,"0")===b.checksum_fnv1a32&&b.dimacs.length*8===b.encoded_bits_ascii,"fingerprint");let proof=source(F,b.nvars);let G=build(F,b.nvars);audit(G,false);rows.push({id,sourceN:b.encoded_bits_ascii,fnv:b.checksum_fnv1a32,m:F.length,width:Math.max(...F.map(c=>c.length)),targetVars:G.v,targetClauses:G.flat.length,N:bits(G),proof})}
return {stats,rows};
}
const fs=require("fs"); console.log(JSON.stringify(run(JSON.parse(fs.readFileSync(process.argv[2],"utf8"))),null,2));
