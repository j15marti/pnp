const fs=require('node:fs');
const pins={"registry":["research/coordination/shared-eb-2026-11-27/instance-registry-v1.json","0c14cdc57925788cf7a451dcd5aa171dce860f2c"],"compiler":["research/coordination/shared-eb-2026-11-27/compile.js","21b9d53fb8166c819b24e708656c742cd3c24f10"],"corpus":["research/coordination/shared-unsat-2026-11-27/benchmarks.json","e315349cd6c1fe3fa696504859f28312f6aab69a"],"native":["research/agents/ground-up-unsat-bounds/2026-11-27_T3_native_transport_replay/native.js","303d735ba73855b69b47df734d4d3686f760b215"],"prior":["research/agents/ground-up-unsat-bounds/2026-11-28_T3_tagged_regional_controls/run.js","98045ee1815a03a08fb938c9f19ace5c00997192"],"joint":["research/hcl201/synthesis/2026-11-28_0945_T4_character_fiber/parity-prefix.json","853061a02e56f83c8d677283bfd043014a6a41f1"],"random":["research/proof-spine-2026-11-26/closure-cooperative-contraction/2026-11-28_1010_T1_guarded_binary_activation/RANDOM-3CNF-40.T116.cert.json","6e16f900684c7ca91b1f1e696439cf4de64164a9"]};
const data=Object.fromEntries(Object.keys(pins).map(k=>[k,fs.readFileSync(process.argv[2]+'/'+k,'utf8')]));
const run=function run(data,pins){
 const {sha,norm,up,canon}=new Function(data.native+";return {sha,norm,up,canon};")(),enc=x=>JSON.stringify(x)+"\n",A=(x,m)=>{if(!x)throw Error(m)},sort=x=>[...new Set(x)].sort((a,b)=>a-b);
 const compile=new Function(data.compiler.slice(data.compiler.indexOf("function compile("),data.compiler.indexOf("function auditLocal"))+";return compile;")();
 A(sha("abc")==="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad","sha");
 const src=data.prior.slice(data.prior.indexOf("const run=")+10,data.prior.lastIndexOf(";\nconsole.log(")).replace("const reg=JSON.parse(data.registry)","return {test,solveCNF,verifyCNF,validateNative}; const reg=JSON.parse(data.registry)");
 const {test,solveCNF,verifyCNF,validateNative}=new Function("return ("+src+")")()(data,pins);
 function rank(rows,m){let B=new Map();for(let x of rows)while(x){m.ge++;let p=x&-x;if(!B.has(p)){B.set(p,x);break}x^=B.get(p)}return B.size}
 function dot(x,y){let z=x&y,p=0;while(z){z&=z-1;p^=1}return p}
 function period(T){
  let vs=sort(T.flatMap(f=>f.t)),idx=new Map(vs.map((v,i)=>[v,i])),rows=[],local=[],m={shift:0,orth:0,ge:0};
  for(let f of T){if(!f.allowed.length)return {empty:f.id};let S=new Set(f.allowed),P=[];for(let w of f.allowed){let p=w^f.allowed[0],ok=true;for(let z of f.allowed){m.shift++;if(!S.has(z^p)){ok=false;break}}if(ok)P.push(p)}
   let lr=rank(P.map(BigInt),m);A(P.length===2**lr,"period closure");local.push({id:f.id,width:f.t.length,periodRank:lr});
   for(let z=1;z<2**f.t.length;z++){m.orth++;if(P.every(p=>!dot(z,p))){let row=0n;for(let j=0;j<f.t.length;j++)if(z>>j&1)row|=1n<<BigInt(idx.get(f.t[j]));rows.push(row)}}
  }let r=rank(rows,m);return {h:vs.length,rank:r,kernel:vs.length-r,local,work:m}
 }
 function gac(T,pins0,rev,m){let p=new Map();for(let [v,b] of pins0){if(p.has(v)&&p.get(v)!==b)return true;p.set(v,b)}for(;;){let changed=false;for(let f of rev?T.slice().reverse():T){let n=0,OR=0,AND=(1<<f.t.length)-1;for(let w of f.allowed){m.words++;let ok=true;for(let j=0;j<f.t.length;j++){m.bits++;let a=p.get(f.t[j]);if(a!==undefined&&a!==(w>>j&1)){ok=false;break}}if(ok){n++;OR|=w;AND&=w}}
   if(!n)return true;for(let j=0;j<f.t.length;j++)if(((OR^AND)>>j&1)===0&&!p.has(f.t[j])){p.set(f.t[j],AND>>j&1);changed=true}
  }if(!changed)return false}
 }
 function clauseTable(c,id){let t=sort(c.map(Math.abs)),allowed=[];for(let w=0;w<2**t.length;w++)if(c.some(l=>(w>>t.indexOf(Math.abs(l))&1)===+(l>0)))allowed.push(w);return {id,t,allowed}}
 function immediate(T,m){let M=new Map(),adj=new Map(),vars=new Set(),eq=[];const add=(a,b)=>{if(!adj.has(a))adj.set(a,[]);adj.get(a).push(b);vars.add(Math.abs(a));vars.add(Math.abs(b))};
  for(let f of T)if(f.t.length<=2){let k=f.t.join(","),old=M.get(k)??((1<<(1<<f.t.length))-1),mask=f.allowed.reduce((a,w)=>a|(1<<w),0),z=old&mask;M.set(k,z);m.intersections++;if(!z)return {type:"empty-support",scope:f.t};}
  for(let [k,z] of M){let v=k?k.split(",").map(Number):[];if(v.length===2&&(z===6||z===9))eq.push([v[0],v[1],+(z===6)]);for(let w=0;w<2**v.length;w++)if(!(z>>w&1)){let c=v.map((x,j)=>w>>j&1?-x:x);if(c.length===1)add(-c[0],c[0]);if(c.length===2){add(-c[0],c[1]);add(-c[1],c[0])}}}
  let idx=new Map([...vars].map((v,i)=>[v,i])),B=new Map();for(let [x,y,b] of eq){let z=(1n<<BigInt(idx.get(x)+1))^(1n<<BigInt(idx.get(y)+1))^BigInt(b);while(z>1n){m.ge++;let p=(z&~1n)&-(z&~1n);if(!B.has(p)){B.set(p,z);z=0n;break}z^=B.get(p)}if(z===1n)return {type:"GE",equations:eq}}
  function path(a,b){let q=[a],P=new Map([[a,null]]);for(let i=0;i<q.length;i++){let x=q[i];if(x===b){let r=[];while(x!==null){r.push(x);x=P.get(x)}return r.reverse()}for(let y of adj.get(x)||[]){m.arcs++;if(!P.has(y)){P.set(y,x);q.push(y)}}}return null}
  for(let v of vars){let p=path(v,-v);if(p){let q=path(-v,v);if(q)return {type:"SCC",paths:[p,q]}}}return null
 }
 function replayPeer(g,r,T,kind){
  let raw=data[kind],P=JSON.parse(raw),want=kind==="joint"?"ddea06895dd8921c68059275aecb5dc846525b6a3ab2bfbca500e592a8050f6d":"8a3103aebfd0d4e0b9a3a333272f414ebec883115ebbe1edb7a705a130c7985c";
  A(sha(raw)===want&&P.instance_id===r.instance_id&&P.original_N_bits===r.N_bits,"peer auth");let b=norm(g),physical=kind==="joint"?0:10,guard=[[b.root[physical],b.sign[physical]]],clauses=kind==="joint"?P.proof.prefix.map(x=>x.clause):P.clauses;
  A(T.every(f=>f.allowed.every(w=>f.allowed.includes(w^((1<<f.t.length)-1)))),"complement");let vs=new Set(T.flatMap(f=>f.t));A(vs.has(guard[0][0]),"guard scope");
  let mapped=clauses.map(c=>c.map(l=>{let p=Math.abs(l)-1,v=b.root[p];A(vs.has(v),"peer variable not present");return ((l>0)^b.sign[p])?v:-v}));
  function arm(omit){let F=T.map(f=>({id:f.id,t:f.t,allowed:f.allowed})),m={words:0,bits:0,intersections:0,ge:0,arcs:0},admitted=[],rejected=[],terminal=null;
   for(let i=0;i<mapped.length;i++){if(i===omit)continue;let c=mapped[i],ass=[...guard,...c.map(l=>[Math.abs(l),+(l<0)])];
    if(!gac(F,ass,true,m)){rejected.push(i);continue}
    let t=clauseTable(c,"L"+i);F.push(t);admitted.push(i);terminal=immediate([...F,clauseTable([guard[0][1]?guard[0][0]:-guard[0][0]],"guard")],m);if(terminal){terminal.index=i;break}
    if(gac(F,guard,false,m)){terminal={type:"GAC",index:i};break}
   }return {omit,admitted,rejected,terminal,m,period:period(F)}
  }
  return {parent:"CERT-v1:sha256:"+want,guard,originalGuard:physical,mapped,arms:[arm(-1),arm(0),arm(mapped.length-1)]}
 }
 // Native cycle of duplicate-literal pair constraints plus one nonlinear owner, duplicated for even port incidences.
 function make(n,no){let types=[],edges=[],used=[],occ=new Map(),rows=[];const V=t=>{types.push(t);used.push(0);return types.length-1},P=v=>{A(used[v]<4,"port");return 4*v+used[v]++},E=(a,b,s=0)=>edges.push([a,b,s]);function wire(a,b,s){let v=Array.from({length:5},()=>V("E"));for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)if(i!==0||j!==1)E(P(v[i]),P(v[j]));E(a,P(v[0]),s);E(b,P(v[1]),0)}
  for(let i=0;i<n;i++)rows.push([[i,0],[i,0],[(i+1)%n,1],[(i+1)%n,1]]);
  let extra=[[0,0],[1,0],[2,1],[3,no?0:1]];rows.push(extra,extra.map(x=>x.slice()));
  for(let row of rows){let v=V("B");for(let [id,s] of row){if(!occ.has(id))occ.set(id,[]);occ.get(id).push([P(v),s])}}
  for(let O of occ.values()){A(O.length%2===0,"even");let a=Array.from({length:(O.length-2)/2},()=>V("E"));for(let i=1;i<a.length;i++)wire(P(a[i-1]),P(a[i]),0);let j=0;for(let v of a)while(used[v]<4){let [p,s]=O[j++];wire(P(v),p,s)}A(j===O.length,"fanout")}A(used.every(x=>x===4),"degree");return {format:"STRICT-EB4-v1",types,edges}
 }
 function repair(g){let b=norm(g),T=[],vset=new Set(),m={words:0,ge:0},early={scans:0,lits:0,nodes:0,cap:2000000},u=up(b.C,[],early);
  for(let i=0;i<g.types.length;i++)if(g.types[i]==="B"){let p=[0,1,2,3].map(j=>[b.root[4*i+j],b.sign[4*i+j]]),t=sort(p.map(x=>x[0])),allowed=[];for(let w=0;w<2**t.length;w++){m.words++;if(p.reduce((a,[v,s])=>a+((w>>t.indexOf(v)&1)^s),0)===2)allowed.push(w)}T.push({id:i,t,allowed});t.forEach(v=>vset.add(v))}
  let vs=sort([...vset]),idx=new Map(vs.map((v,i)=>[v,i])),B=new Map(),eq=[],conflict=false;
  // Discover all local affine consequences from explicit original occupancy supports; GE over augmented rows.
  for(let f of T){if(!f.allowed.length){conflict=true;break}for(let k=1;k<2**f.t.length;k++){let s=dot(k,f.allowed[0]);if(!f.allowed.every(w=>dot(k,w)===s))continue;let z=BigInt(s);for(let j=0;j<f.t.length;j++)if(k>>j&1)z^=1n<<BigInt(idx.get(f.t[j])+1);eq.push([f.id,k,s]);while(z>1n){m.ge++;let p=(z&~1n)&-(z&~1n);if(!B.has(p)){B.set(p,z);z=0n;break}z^=B.get(p)}if(z===1n)conflict=true}}
  let free=vs.map((v,i)=>i).filter(i=>!B.has(1n<<BigInt(i+1))),witness=null,checks=0,status=conflict?"UNSAT":"UNKNOWN";
  if(!conflict&&free.length<=12){status="UNSAT";for(let w=0;w<2**free.length;w++){let x=BigInt(1);for(let j=0;j<free.length;j++)if(w>>j&1)x|=1n<<BigInt(free[j]+1);for(let i=vs.length-1;i>=0;i--){let p=1n<<BigInt(i+1);if(B.has(p)){let y=B.get(p)&x,z=0;while(y){y&=y-1n;z^=1}if(z)x|=p}}
    let a=new Map(vs.map((v,i)=>[v,Number(x>>BigInt(i+1)&1n)]));let ok=T.every(f=>{checks++;return f.allowed.includes(f.t.reduce((z,v,j)=>z|(a.get(v)<<j),0))});if(ok){witness=b.root.map((v,i)=>(a.get(v)||0)^b.sign[i]);validateNative(g,witness);status="SAT";break}}
  }
  // Independent two-coloring of discovered pair-factor graph, and a separate exact native witness/NO check.
  let pairs=T.filter(f=>f.t.length===2&&f.allowed.length===2&&(f.allowed[0]^f.allowed[1])===3),adj=new Map();for(let f of pairs){for(let v of f.t){if(!adj.has(v))adj.set(v,[]);adj.get(v).push(f)}}let match=[[],[]],colors=new Map();for(let f of pairs)if(!colors.has(f.id)){colors.set(f.id,0);let q=[f];for(let i=0;i<q.length;i++){let a=q[i],c=colors.get(a.id);for(let v of a.t)for(let d of adj.get(v))if(d.id!==a.id){if(!colors.has(d.id)){colors.set(d.id,1-c);q.push(d)}else A(colors.get(d.id)!==c,"matching color")}}}for(let f of pairs)match[colors.get(f.id)].push(f);
  let groupPeriods=match.map(F=>{let p=period(F);return {owners:F.map(f=>f.id),rank:p.kernel,h:p.h}}),common=period(T);
  let phase=new Map([[vs[0],0]]),queue=[vs[0]],edgeChecks=0;for(let i=0;i<queue.length;i++){let v=queue[i];for(let f of adj.get(v)||[]){edgeChecks++;let z=f.t.find(x=>x!==v),d=dot(3,f.allowed[0]),want=phase.get(v)^d;if(phase.has(z)){A(phase.get(z)===want,"unexpected pair inconsistency")}else{phase.set(z,want);queue.push(z)}}}A(phase.size===vs.length,"connected pair");
  let independent=[];for(let flip of [0,1]){let bad=T.filter(f=>!f.allowed.includes(f.t.reduce((s,v,j)=>s|((phase.get(v)^flip)<<j),0))).map(f=>f.id);independent.push({flip,bad});if(!bad.length)validateNative(g,b.root.map((v,i)=>(phase.get(v)^flip)^b.sign[i]))}A((status==="SAT")===independent.some(x=>!x.bad.length),"independent result");
  let original=solveCNF(b.C,sort(b.C.flat().map(Math.abs))),origCheck=verifyCNF(b.C,original);A(original.status===status,"baseline");
  return {status,vs,eq,free,groupPeriods,common,witness,independent,edgeChecks,checks,work:m,early,baseline:original.m,baselineCheck:origCheck,rootMapSha:sha(enc([b.root,b.sign])),original_ids:{vertices:[0,g.types.length-1],ports:[0,4*g.types.length-1],edges:[0,g.edges.length-1]}}
 }
 let out=[],reg=JSON.parse(data.registry),corp=JSON.parse(data.corpus);
 for(let alias of ["JOINT-24","RANDOM-3CNF-40"]){let s=corp.instances.find(x=>x.id===alias),r=reg.instances.find(x=>x.alias==="EB-"+alias),g=compile(s),raw=enc(g.network);A(sha(raw)===r.sha256&&raw.length*8===r.N_bits&&sha(enc(g.source_map))===r.source_map_sha256&&sha(s.dimacs)===r.source_cnf.sha256&&s.dimacs.length*8===r.source_cnf.N_bits,"root auth");let a=test(g.network,r,false),C=s.dimacs.trim().split("\n").slice(1).map(l=>canon(l.trim().split(/\s+/).map(Number).slice(0,-1))),cnf=solveCNF(C,sort(C.flat().map(Math.abs)));let peer;try{peer=replayPeer(g.network,r,a.regions,alias==="JOINT-24"?"joint":"random")}catch(e){peer={error:String(e)}}out.push({entry:r,normalization:a.normalization,chartSha:a.chartSha,work:a.work,base:a.base,spec:a.specArm,check:a.audit,original:a.original,cnf:{source:r.source_cnf,decision:cnf,check:verifyCNF(C,cnf)},period:period(a.regions),peer})}
 let controls=[];for(let n of [8,16,32,64])for(let no of [false,true]){let g=make(n,no),raw=enc(g),h=sha(raw),alias="EB-COMMON-PERIOD-"+n+"-"+(no?"NO":"YES"),r=repair(g);A(r.status===(no?"UNSAT":"SAT"),"control label");controls.push({entry:{problem_id:"STRICT-EB4-v1",alias,short_id:alias+"@"+h.slice(0,12),instance_id:"STRICT-EB4-v1:sha256:"+h,sha256:h,N_bits:raw.length*8,vertices:g.types.length,edges:g.edges.length,generator:{n,no}},...r})}
 return {out,controls}
};
console.log(JSON.stringify(run(data,pins),null,2));
