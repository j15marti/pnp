function neutralAudit(runGenerator, manifest){
let seed=177029; const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed},assert=(b,m)=>{if(!b)throw Error(m)};
let ledger={literalTests:0,adjacencyProbes:0,derivativeChecks:0,subsetsChecked:0,guardCells:0,randomGenerationAttempts:0};
function energy(F,x){let e=0;for(const C of F){let c=0;for(const l of C){c+=x[Math.abs(l)]^+(l<0);ledger.literalTests++}e+=+(c===0)}return e}
function prep(F,n){let adj=Array.from({length:n+1},()=>new Set()),occ=Array.from({length:n+1},()=>[0,0]);for(const C of F){assert(C.length===3&&new Set(C.map(Math.abs)).size===3,"distinct");for(const l of C){occ[Math.abs(l)][+(l<0)]++;for(const k of C)if(Math.abs(l)!==Math.abs(k))adj[Math.abs(l)].add(Math.abs(k))}}assert(occ.slice(1).every(o=>o[0]===2&&o[1]===2),"balance");assert(adj.every(s=>s.size<=8),"degree");return adj}
function inspect(F,n,x,adj,guard,L,exhaust=false,forceMixed=false){
let d=new Int8Array(n+1),c=[0,0,0,0];for(const C of F){let T=C.filter(l=>{ledger.literalTests++;return (x[Math.abs(l)]^+(l<0))===1});c[T.length]++;if(!T.length)for(const l of C)d[Math.abs(l)]--;else if(T.length===1)d[Math.abs(T[0])]++}assert(d.slice(1).every(v=>Math.abs(v)<=2),"delta");assert(d.reduce((s,v)=>s+v,0)===c[1]-3*c[0],"sum");assert(2*c[1]===2*n-3*c[0]-c[2],"conservation");
let blocked=new Uint8Array(n+1);guard.forEach(v=>blocked[v]=1);let f=n-guard.length,S=0,z=0,P=0,M=0;for(let v=1;v<=n;v++)if(!blocked[v]){S+=d[v];z+=+(d[v]===0);P+=+(d[v]>0);M+=+(d[v]<0)}
let groups=[];const available=(v,A)=>{if(blocked[v])return false;for(const u of A){ledger.adjacencyProbes++;if(u===v||adj[u].has(v))return false}return true};
const find=(sign,mag,A)=>{for(let v=1;v<=n;v++)if(Math.sign(d[v])===sign&&(!mag||Math.abs(d[v])===mag)&&available(v,A))return v;return 0};
const add=A=>{assert(A.reduce((s,v)=>s+d[v],0)===0,"neutral");for(let i=0;i<A.length;i++)assert(available(A[i],A.slice(0,i)),"independent");groups.push(A);for(const u of A){blocked[u]=1;for(const v of adj[u])blocked[v]=1}};
const guaranteed=Math.floor(Math.max(0,f-Math.abs(S))/90);
const target=L===null?Math.min(5,Math.max(guaranteed,1)):L;
if(z>=9*target&&!(forceMixed&&P>=27*target&&M>=27*target)){while(groups.length<target){const v=find(0,0,[]);assert(v,"zero pool");add([v])}}
else if(P>=27*target&&M>=27*target){while(groups.length<target){
let u=find(1,0,[]),v=find(-1,Math.abs(d[u]),[u]);assert(u,"pos");
if(v){add([u,v]);continue}
if(d[u]===2){v=find(-1,1,[u]);let w=find(-1,1,[u,v]);assert(v&&w,"negative pair");add([u,v,w]);continue}
let u2=find(1,2,[]);if(u2){v=find(-1,2,[u2]);if(v){add([u2,v]);continue}v=find(-1,1,[u2]);let w=find(-1,1,[u2,v]);assert(v&&w,"negative pair second");add([u2,v,w]);continue}
v=find(-1,2,[u]);let w=find(1,1,[u,v]);assert(v&&w,"positive pair");add([u,v,w]);
}}
else {while(groups.length<target){const v=find(0,0,[]);if(!v)break;add([v])}}
assert(groups.length>=Math.min(target,guaranteed),"guarantee");
if(exhaust){for(let v=1;v<=n;v++){x[v]^=1;assert(energy(F,x)-c[0]===d[v],"derivative");x[v]^=1;ledger.derivativeChecks++}}
let checks=groups.length<=5?2**groups.length:16;for(let q=0;q<checks;q++){let A=[];for(let j=0;j<groups.length;j++)if(groups.length<=5?(q>>j)&1:(rnd()>>>31)){for(const v of groups[j]){x[v]^=1;A.push(v)}}assert(energy(F,x)===c[0],"subset energy");for(const v of A)x[v]^=1;ledger.subsetsChecked++}
return {energy:c[0],c,S,z,P,M,guaranteed,groups:groups.length,groupSizes:[1,2,3].map(k=>groups.filter(g=>g.length===k).length),central: L!==null&&9*c[0]>=6*guard.length+180*L&&3*c[0]<=n-3*guard.length-90*L};
}
function randomF(n){for(let a=0;a<20000;a++){ledger.randomGenerationAttempts++;let st=[];for(let v=1;v<=n;v++)st.push(v,v,-v,-v);for(let i=st.length-1;i>0;i--){let j=rnd()%(i+1);[st[i],st[j]]=[st[j],st[i]]}let F=[];for(let i=0;i<st.length;i+=3)F.push(st.slice(i,i+3));if(F.every(C=>new Set(C.map(Math.abs)).size===3)&&new Set(F.map(C=>C.slice().sort((a,b)=>a-b).join(","))).size===F.length)return F}throw Error("generator exhausted")}
let small=[];for(const n of [6,9,12])for(let j=0;j<6;j++){let F=randomF(n),adj=prep(F,n),guard=[1,2],counts=new Map(),tests=[];for(let b=0;b<2**n;b++){let x=[0,...Array.from({length:n},(_,i)=>(b>>i)&1)],e=energy(F,x),key=`${x[1]}${x[2]}:${e}`;counts.set(key,(counts.get(key)||0)+1);if(b%31===0){let a=inspect(F,n,x,adj,guard,null,true);tests.push({key,groups:a.groups})}}for(const t of tests){assert(counts.get(t.key)>=2**t.groups,"count floor");ledger.guardCells++}small.push({n,assignments:2**n,sampled:tests.length,sat: [...counts].filter(([k])=>k.endsWith(":0")).reduce((s,[,v])=>s+v,0)})}
let common=[];let got=runGenerator(o=>{let lines=o.target.trim().split("\n"),n=+lines[0].split(" ")[2],F=lines.slice(1).map(l=>l.trim().split(/\s+/).slice(0,-1).map(Number)),adj=prep(F,n),L=Math.ceil(2*Math.log2(n)),guard=[1,2,3],x=[0,...Array.from({length:n},()=>rnd()>>>31)],a=inspect(F,n,x,adj,guard,L,false,true);if(a.central)assert(a.groups>=L,"central certificate");let near=[0,...o.near.split("").map(Number)],b=inspect(F,n,near,adj,guard,L);common.push({id:o.id,n,N:o.target.length*8,L,random:a,near:b})});
for(const r of got.rows){let t=manifest.rows.find(x=>x.id===r.id);for(const k of ["sourceSha256","sha256","N","nearWitnessSha256","satWitnessSha256","n","m","guard","residual"])assert(t[k]===r[k],"auth "+k)}
let random=[];for(const n of [192,768,3072]){let F=randomF(n),adj=prep(F,n),L=Math.ceil(2*Math.log2(n));for(let i=0;i<3;i++){let x=[0,...Array.from({length:n},()=>rnd()>>>31)];random.push({n,L,...inspect(F,n,x,adj,[1,2,3],L,false,true)})}}
return {small,common,random,ledger,authentication:got.rows.map(({id,N,sha256,sourceSha256,nearWitnessSha256,satWitnessSha256})=>({id,N,sha256,sourceSha256,nearWitnessSha256,satWitnessSha256}))}
}
const fs=require("fs");const gen=fs.readFileSync(process.argv[2],"utf8").split('const fs = require("fs")')[0];const manifest=JSON.parse(fs.readFileSync(process.argv[3],"utf8"));console.log(JSON.stringify(neutralAudit(new Function(gen+"\nreturn run;")(),manifest),null,2));
