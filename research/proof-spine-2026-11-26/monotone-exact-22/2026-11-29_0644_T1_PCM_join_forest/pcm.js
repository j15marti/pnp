"use strict";
// Exact affine-union frontier pilot. Node CLI: node frontier.js benchmarks.json compile.js registry.json
function sha256(s){
 const K=[],H=[];for(let p=2;K.length<64;p++){let prime=true;for(let j=2;j*j<=p;j++)if(p%j===0){prime=false;break}if(prime){if(H.length<8)H.push((Math.sqrt(p)%1*4294967296)>>>0);K.push((Math.cbrt(p)%1*4294967296)>>>0)}}
 const b=Array.from(s,c=>c.charCodeAt(0));let bits=b.length*8;b.push(128);while(b.length%64!==56)b.push(0);for(let j=7;j>=0;j--)b.push(Math.floor(bits/2**(8*j))%256);
 const R=(x,k)=>(x>>>k)|(x<<(32-k));for(let t=0;t<b.length;t+=64){let w=new Uint32Array(64);for(let j=0;j<16;j++)w[j]=(b[t+4*j]<<24)|(b[t+4*j+1]<<16)|(b[t+4*j+2]<<8)|b[t+4*j+3];for(let j=16;j<64;j++){let x=w[j-15],y=w[j-2];w[j]=(w[j-16]+(R(x,7)^R(x,18)^(x>>>3))+w[j-7]+(R(y,17)^R(y,19)^(y>>>10)))>>>0}
 let [a,c,d,e,f,g,h,i]=H;for(let j=0;j<64;j++){let t1=(i+(R(f,6)^R(f,11)^R(f,25))+((f&g)^(~f&h))+K[j]+w[j])>>>0,t2=((R(a,2)^R(a,13)^R(a,22))+((a&c)^(a&d)^(c&d)))>>>0;[a,c,d,e,f,g,h,i]=[(t1+t2)>>>0,a,c,d,(e+t1)>>>0,f,g,h]}[a,c,d,e,f,g,h,i].forEach((x,j)=>H[j]=(H[j]+x)>>>0)}
 return H.map(x=>x.toString(16).padStart(8,"0")).join("")
}
function normalized(net){
 let P=net.types.length*4,p=Int32Array.from({length:P},(_,i)=>i),s=new Uint8Array(P),bad=false;
 function find(a){if(p[a]===a)return [a,0];let [r,t]=find(p[a]);s[a]^=t;p[a]=r;return [r,s[a]]}
 function union(a,b,v){let [i,x]=find(a),[j,y]=find(b);if(i===j){if((x^y)!==v)bad=true;return}if(i>j){[i,j]=[j,i];[x,y]=[y,x]}p[j]=i;s[j]=x^y^v}
 for(const [a,b,v] of net.edges)union(a,b,v);
 net.types.forEach((t,i)=>{if(t==="E")for(let j=1;j<4;j++)union(4*i,4*i+j,0)});
 let roots=new Map(),map=Array.from({length:P},(_,i)=>{let [r,t]=find(i);if(!roots.has(r))roots.set(r,roots.size);return [roots.get(r),t]});
 const factors=new Map();let checks=0;
 net.types.forEach((t,i)=>{if(t!=="B")return;let ports=map.slice(4*i,4*i+4),v=[...new Set(ports.map(x=>x[0]))].sort((a,b)=>a-b),rows=[];for(let w=0;w<2**v.length;w++){checks++;if(ports.reduce((a,[r,t])=>a+(((w>>v.indexOf(r))&1)^t),0)===2)rows.push(w)}let key=v.join(",")+":"+rows.join(",");if(!factors.has(key))factors.set(key,{v,rows,owners:[]});factors.get(key).owners.push(i)});
 return {factors:[...factors.values()],n:roots.size,bad,checks,map}
}
function project(w,from,to){let r=0;for(let j=0;j<to.length;j++)r|=((w>>from.indexOf(to[j]))&1)<<j;return r}
function buckets(factors,n,width=8){
 let f=factors.map(x=>({...x})),trace=[],tests=0,verify=0;
 for(;;){let best=null;let used=new Set(f.flatMap(x=>x.v));for(let x of used){let ids=[];for(let i=0;i<f.length;i++)if(f[i].v.includes(x))ids.push(i);let u=[...new Set(ids.flatMap(i=>f[i].v))].sort((a,b)=>a-b);if(u.length<=width&&(!best||u.length<best.u.length||(u.length===best.u.length&&x<best.x)))best={x,ids,u}}
 if(!best)break;let {x,ids,u}=best,v=u.filter(y=>y!==x),rows=[],input=ids.map(i=>f[i]),sets=input.map(t=>new Set(t.rows));let lift=[];
 for(let w=0;w<2**u.length;w++){let good=true;for(let i=0;i<input.length;i++){tests++;if(!sets[i].has(project(w,u,input[i].v))){good=false;break}}if(good)lift.push(w)}
 rows=[...new Set(lift.map(w=>project(w,u,v)))].sort((a,b)=>a-b);
 // Separate boundary-first replay, both eliminated-bit values, direct scalar row comparison.
 for(let z=0;z<2**v.length;z++){let ok=false;for(let b=0;b<2;b++){let assignment=new Map(v.map((y,j)=>[y,(z>>j)&1]));assignment.set(x,b);let all=true;for(let t of input){verify++;let val=t.v.reduce((a,y,j)=>a+(assignment.get(y)<<j),0);if(!t.rows.includes(val)){all=false;break}}if(all)ok=true}if(ok!==rows.includes(z))throw Error("bucket replay")}
 let owners=input.flatMap(t=>t.owners).sort((a,b)=>a-b);trace.push({x,inputs:input,v,rows,owners});let remove=new Set(ids);f=f.filter((_,i)=>!remove.has(i));f.push({v,rows,owners});if(!rows.length)break;
 }return {f,trace,tests,verify}
}

function close(f,n){
 let domains=Array(n).fill(3),visits=0,removed=0,rounds=0,changed=true;
 while(changed){changed=false;rounds++;for(let t of f){let old=t.rows.length;t.rows=t.rows.filter(w=>{visits++;return t.v.every((x,j)=>domains[x]&(1<<((w>>j)&1)))});removed+=old-t.rows.length;if(!t.rows.length)return {status:"UNSAT",domains,visits,removed,rounds};for(let j=0;j<t.v.length;j++){let x=t.v[j],m=0;for(let w of t.rows){visits++;m|=1<<((w>>j)&1)}let d=domains[x]&m;if(d!==domains[x]){domains[x]=d;changed=true}}}}
 return {status:"OPEN",domains,visits,removed,rounds}
}
function forest(f){
 let m=f.length,edges=[],occ=new Map(),pairTests=0,checks=0,comparisons=0;
 for(let i=0;i<m;i++)for(let x of f[i].v){if(!occ.has(x))occ.set(x,[]);occ.get(x).push(i)}
 let target=[...occ.values()].reduce((s,a)=>s+a.length-1,0);
 for(let i=0;i<m;i++)for(let j=0;j<i;j++){pairTests++;let s=f[i].v.filter(x=>f[j].v.includes(x));if(s.length)edges.push({i,j,s})}
 edges.sort((a,b)=>b.s.length-a.s.length||a.i-b.i||a.j-b.j);
 let p=Array.from({length:m},(_,i)=>i),find=x=>{while(p[x]!==x)x=p[x];return x};
 let adj=Array.from({length:m},()=>[]),weight=0,chosen=[];
 for(let e of edges){let a=find(e.i),b=find(e.j);if(a===b)continue;p[a]=b;weight+=e.s.length;adj[e.i].push(e.j);adj[e.j].push(e.i);chosen.push([e.i,e.j])}
 // independent running intersection checker
 let defects=0;
 for(let [x,ids] of occ){let set=new Set(ids),seen=new Set([ids[0]]),q=[ids[0]];for(let i=0;i<q.length;i++)for(let j of adj[q[i]]){checks++;if(set.has(j)&&!seen.has(j)){seen.add(j);q.push(j)}}if(seen.size!==ids.length)defects++}
 if((weight===target)!==(defects===0))throw Error("join tree checker");
 if(defects)return {status:"UNKNOWN",weight,target,defects,pairTests,checks,edges:edges.length,chosen};
 let parent=Array(m).fill(-2),order=[],roots=[],survive=f.map(t=>t.rows.slice());
 for(let i=0;i<m;i++)if(parent[i]===-2){parent[i]=-1;roots.push(i);let q=[i];for(let k=0;k<q.length;k++){let a=q[k];order.push(a);for(let b of adj[a])if(parent[b]===-2){parent[b]=a;q.push(b)}}}
 function compatible(i,u,j,v){comparisons++;return f[i].v.every((x,k)=>{let l=f[j].v.indexOf(x);return l<0||((u>>k)&1)===((v>>l)&1)})}
 let trace=[];
 for(let k=order.length-1;k>=0;k--){let i=order[k],j=parent[i];if(j>=0){let before=survive[j].length;survive[j]=survive[j].filter(w=>survive[i].some(v=>compatible(j,w,i,v)));trace.push([i,j,before,survive[j].length,survive[j].slice()])}}
 let status=roots.some(i=>!survive[i].length)?"UNSAT":"SAT",witness={};
 if(status==="SAT"){let pick=[];for(let i of order){let j=parent[i];pick[i]=j<0?survive[i][0]:survive[i].find(w=>compatible(i,w,j,pick[j]));if(pick[i]===undefined)throw Error("lift");for(let k=0;k<f[i].v.length;k++){let x=f[i].v[k],b=(pick[i]>>k)&1;if(x in witness&&witness[x]!==b)throw Error("agreement");witness[x]=b}}for(let t of f)if(!t.rows.includes(t.v.reduce((a,x,j)=>a+(witness[x]<<j),0)))throw Error("witness")}
 // independent certificate replay: set-of-projected-signatures instead of nested row comparisons
 let independent=f.map(t=>t.rows.slice()),replay=0;
 for(let [i,j,before,after,expected] of trace){let s=f[i].v.filter(x=>f[j].v.includes(x));let sig=(t,w)=>s.map(x=>(w>>t.v.indexOf(x))&1).join("");let tags=new Set(independent[i].map(w=>{replay++;return sig(f[i],w)}));independent[j]=independent[j].filter(w=>{replay++;return tags.has(sig(f[j],w))});if(independent[j].length!==after||independent[j].some((w,k)=>w!==expected[k]))throw Error("replay count")}
 if((roots.some(i=>!independent[i].length)?"UNSAT":"SAT")!==status)throw Error("replay decision");
 return {status,weight,target,defects,pairTests,checks,edges:edges.length,comparisons,replay,chosen,trace,witness};
}
function exactOne(v){return {v,rows:v.map((_,i)=>1<<i)}}
function nativeLift(g,a,b,witness){
 let vals=new Map(Object.entries(witness).map(([x,y])=>[+x,y]));
 for(let t of b.trace.slice().reverse()){for(let x of t.v)if(!vals.has(x))vals.set(x,0);let ok=false;for(let bit=0;bit<2;bit++){vals.set(t.x,bit);if(t.inputs.every(f=>f.rows.includes(f.v.reduce((s,x,j)=>s+((vals.get(x)||0)<<j),0)))){ok=true;break}}if(!ok)throw Error("reverse lift")}
 let ports=a.map.map(([x,s])=>(vals.get(x)||0)^s);
 for(let [x,y,s] of g.network.edges)if((ports[x]^ports[y])!==s)throw Error("edge lift");
 for(let i=0;i<g.network.types.length;i++){let p=ports.slice(4*i,4*i+4);if(g.network.types[i]==="E"?!p.every(x=>x===p[0]):p.reduce((a,b)=>a+b,0)!==2)throw Error("vertex lift")}
 return ports.length;
}

function qDiagnostic(f){
 let selfDual=0,nonMajority=0,tests=0,example=null;
 for(let t of f){let R=new Set(t.rows),mask=(1<<t.v.length)-1;if(!t.rows.every(w=>R.has(w^mask)))continue;selfDual++;
 let fail=false;outer:for(let i=0;i<t.rows.length;i++)for(let j=i;j<t.rows.length;j++)for(let k=j;k<t.rows.length;k++){tests++;let [a,b,c]=[t.rows[i],t.rows[j],t.rows[k]],w=(a&b)|(b&c)|(a&c);if(!R.has(w)){fail=true;if(!example)example={v:t.v,owners:t.owners,rows:t.rows,triple:[a,b,c],majority:w};break outer}}if(fail)nonMajority++;
 }return {factors:f.length,selfDual,nonMajority,tests,example};
}

function run(compile,corpus,reg){
 if(sha256("abc")!=="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad")throw Error("sha");
 let native=[];
 for(let id of ["JOINT-24","RANDOM-3CNF-40"]){
 let c=corpus.instances.find(x=>x.id===id),r=reg.instances.find(x=>x.alias==="EB-"+id),g=compile(c),bytes=JSON.stringify(g.network)+"\n";
 if(sha256(bytes)!==r.sha256||8*bytes.length!==r.N_bits||sha256(c.dimacs)!==r.source_cnf.sha256||sha256(JSON.stringify(g.source_map)+"\n")!==r.source_map_sha256)throw Error("auth");
 let a=normalized(g.network),f=a.factors.map(t=>({...t,rows:t.rows.slice()}));if(a.bad)throw Error("dsu");let cl=close(f,a.n),before=forest(f),b=buckets(f,a.n,6),after=forest(b.f);
 let companion=forest(c.dimacs.trim().split("\n").slice(1).map(line=>{let lits=line.trim().split(/\s+/).map(Number).slice(0,-1),v=[...new Set(lits.map(Math.abs))].sort((a,b)=>a-b),rows=Array.from({length:2**v.length},(_,w)=>w).filter(w=>lits.some(l=>((w>>v.indexOf(Math.abs(l)))&1)===(l>0?1:0)));return {v,rows}}));
 const compact=t=>{let {chosen,trace,witness,...s}=t;return s};
 native.push({id:r.instance_id,N:r.N_bits,guard:"EMPTY",source:"ROOT",normalized:a.n,factors:f.length,occupancyChecks:a.checks,initial:compact(before),forced:cl.domains.filter(x=>x!==3).length,closureVisits:cl.visits,removed:cl.removed,eliminations:b.trace.length,projectionTests:b.tests,replayTests:b.verify,residualFactors:b.f.length,chartHash:sha256(JSON.stringify(b.f)+"\n"),traceHash:sha256(JSON.stringify(b.trace)+"\n"),after:compact(after),qHornRoot:qDiagnostic(f),qHornResidual:qDiagnostic(b.f),companion:compact(companion)})
 }
 let growth=[];
 for(let m of [4,16,64,256])for(let kind of ["independent","two-shared"]){for(let unsat of [false,true]){let f=[];for(let i=0;i<m;i++)f.push(exactOne(kind==="independent"?[3*i,3*i+1,3*i+2]:[0,1,i+2]));if(unsat){for(let x of f[0].v)f.push({v:[x],rows:[0]})}let z=forest(f);if(z.status!==(unsat?"UNSAT":"SAT"))throw Error("growth");growth.push({m,kind,unsat,rows:f.reduce((a,t)=>a+t.rows.length,0),pairTests:z.pairTests,comparisons:z.comparisons,replay:z.replay,weight:z.weight,target:z.target,status:z.status})}}
 // non-join-tree negative control, exact-one triangular overlap, is UNSAT but refused
 let cyclic=forest([exactOne([0,1]),exactOne([1,2]),exactOne([0,2])]);
 let control=[];
 for(let unsat of [false,true]){let c={nvars:3,dimacs:"p cnf 3 "+(unsat?4:1)+"\n1 2 3 0\n"+(unsat?"-1 0\n-2 0\n-3 0\n":"")};let g=compile(c),a=normalized(g.network),b=buckets(a.factors,a.n,6),z=forest(b.f);if(z.status!==(unsat?"UNSAT":"SAT"))throw Error("native control "+z.status);let lift=z.status==="SAT"?nativeLift(g,a,b,z.witness):0;control.push({unsat,status:z.status,N:8*(JSON.stringify(g.network)+"\n").length,hash:sha256(JSON.stringify(g.network)+"\n"),eliminations:b.trace.length,portsVerified:lift,projectionTests:b.tests,replayTests:b.verify,forest:z})}
 return {native,growth,cyclic,control}
}
// Node: node pcm.js benchmarks.json compile.js registry.json
if(typeof process!=="undefined"&&process.argv[2]){const fs=require("fs");const c=fs.readFileSync(process.argv[3],"utf8");const compile=new Function(c.slice(c.indexOf("function compile("),c.indexOf("function auditLocal("))+";return compile")();console.log(JSON.stringify(run(compile,JSON.parse(fs.readFileSync(process.argv[2],"utf8")),JSON.parse(fs.readFileSync(process.argv[4],"utf8"))),null,2))}
