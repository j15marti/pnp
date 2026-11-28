const pins={
  "compiler": [
    "research/coordination/shared-eb-2026-11-27/compile.js",
    "21b9d53fb8166c819b24e708656c742cd3c24f10"
  ],
  "corpus": [
    "research/coordination/shared-unsat-2026-11-27/benchmarks.json",
    "e315349cd6c1fe3fa696504859f28312f6aab69a"
  ],
  "registry": [
    "research/coordination/shared-eb-2026-11-27/instance-registry-v1.json",
    "0c14cdc57925788cf7a451dcd5aa171dce860f2c"
  ],
  "norm": [
    "research/coordination/2026-11-28_0800_UCAC_review/indexed-interface.js",
    "6277d9ebab00ac99bcd5892b9e8aa0d7d36eb4b7"
  ],
  "audit": [
    "research/coordination/2026-11-28_0900_UCAC_review/tagged-audit.js",
    "da892344d80175e8403dd9fef7c2b893744e6ddf"
  ],
  "joint": [
    "research/proof-spine-2026-11-26/closure-proof-synthesis/2026-11-28_1029_X01_47/joint.47.pruned.cert.json",
    "eb452dcb91a1ea47befd94dfbc062c03381a1ec3"
  ],
  "random": [
    "research/proof-spine-2026-11-26/closure-proof-synthesis/2026-11-28_1029_X01_47/random.47.pruned.cert.json",
    "2166e1fd739881eb78d442cf6a906bbf25779121"
  ]
};
const run=async function(d,loadPeers,pins){
const ck=(v,m)=>{if(!v)throw Error(m)},enc=x=>JSON.stringify(x)+"\n",bit=(x,i)=>(x>>i)&1;
const compile=Function(d.compiler.slice(d.compiler.indexOf("function compile("),d.compiler.indexOf("function auditLocal("))+";return compile")(),sha=Function(d.norm.slice(0,d.norm.indexOf("function experiment("))+";return sha")(),norm=Function(d.norm.slice(d.norm.indexOf("function experiment("),d.norm.indexOf("let F=rows.map"))+"return {n,H,L,rows,g,roots,find,dig,N,cnfSha,mapSha,joins,hops,wordChecks}};return experiment")(),acquire=Function(d.audit.slice(0,d.audit.indexOf("function global()"))+"return {rowsOut,initial,highEq,work,meter,words,allowed};};return audit")();
ck(sha("abc")==="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad","sha");
function one(id){
const x=id==="SAT-CONTROL"?{id,nvars:3,dimacs:"p cnf 3 1\n1 2 3 0\n"}:JSON.parse(d.corpus).instances.find(x=>x.id===id),reg=JSON.parse(d.registry).instances.find(x=>x.alias==="EB-"+id),y=norm(x,reg,compile,sha);ck(id==="SAT-CONTROL"||reg,"registry");
const started=Date.now(),M={gac:0,walsh:0,shifts:0,rank:0,hull:0,demand:0,scc:0,join:0,cnf:0},cap=10000000;let total=0;function tick(k,n=1){total+=n;M[k]+=n;if(total>cap)throw Error("CAP "+id)}
const par=x=>{let s=0;while(x){x&=x-1;s^=1}return s};
function add(B,v,b=0){while(v){tick("rank");let k=v.toString(2).length-1;if(B.has(k)){let q=B.get(k);v^=q[0];b^=q[1]}else{B.set(k,[v,b]);return true}}return !b}
function basis(V){let B=new Map();for(let v of V)add(B,BigInt(v));return [...B.values()].map(q=>Number(q[0]))}
function fuse(F){let D=new Map(),rest=[];for(let f of F){if(f.owner!==undefined||f.v.length!==2){rest.push(f);continue}let k=f.v.join(",");if(!D.has(k))D.set(k,{...f,a:f.a.slice()});else{let g=D.get(k);tick("join",g.a.length);g.a=g.a.filter(w=>f.a.includes(w))}}return rest.concat([...D.values()])}
function gac(F,pins=[],rev=false){F=fuse(F);let A=new Map(pins),changed=true;while(changed){changed=false;for(let f of rev?F.slice().reverse():F){let ones=0,zeros=0,ct=0;for(let w of f.a){tick("gac");if(f.v.every((v,j)=>!A.has(v)||A.get(v)===bit(w,j))){ct++;ones|=w;zeros|=w^((1<<f.v.length)-1)}}if(!ct)return null;for(let j=0;j<f.v.length;j++)if(!A.has(f.v[j])&&(!bit(ones,j)||!bit(zeros,j))){A.set(f.v[j],bit(ones,j));changed=true}}}return A}
const localCache=new Map();
function local(f,A){let S=f.a.filter(w=>f.v.every((v,j)=>!A.has(v)||A.get(v)===bit(w,j))),k=f.v.length,cacheKey=f.v+"|"+S+"|"+(f.owner??"-");if(localCache.has(cacheKey))return localCache.get(cacheKey);ck(S.length,"empty support");let V=basis(S.map(w=>w^S[0])),r=V.length,Q=new Set(S),w=Array.from({length:2**k},(_,i)=>Number(Q.has(i)));for(let h=1;h<w.length;h*=2)for(let i=0;i<w.length;i+=2*h)for(let j=0;j<h;j++){let a=w[i+j],b=w[i+j+h];w[i+j]=a+b;w[i+j+h]=a-b;tick("walsh")}
let freq=w.flatMap((a,i)=>a&&i?[i]:[]),per=[];for(let t of S.map(a=>a^S[0])){let direct=S.every(a=>{tick("shifts");return Q.has(a^t)}),spectral=freq.every(a=>{tick("shifts");return !par(a&t)});ck(direct===spectral,"period");if(direct)per.push(t)}
let H=basis(per),hull=[];for(let m=1;m<2**k;m++){tick("hull");if(V.every(v=>!par(m&v)))hull.push([m,par(m&S[0])])}
let D=null,dr=null;if(f.terms){let C=new Map(),chars=f.v.map((_,j)=>V.reduce((z,v,i)=>z|(bit(v,j)<<i),0));for(let terms of f.terms){let co=new Map();for(let [j,s] of terms){tick("demand");let c=chars[j];if(c)co.set(c,(co.get(c)||0)+(bit(S[0],j)^s?1:-1))}for(let [c,a] of co)if(a)add(C,BigInt(c))}
dr=C.size;D=r-dr;ck(D<=H.length,"demand subgroup dimension");for(let u=0;u<2**r;u++){tick("demand");if([...C.values()].every(([c])=>!par(Number(c)&u))){let t=V.reduce((z,v,j)=>z^(bit(u,j)?v:0),0);ck(per.includes(t),"demand subgroup membership")}}}
let z={S,H,freq,hull,D,dr,r};localCache.set(cacheKey,z);return z}
function spectral(F,A,vars){F=fuse(F);let idx=new Map(vars.map((v,i)=>[v,i])),P=new Map(),E=new Map(),sumH=0,sumD=0,strict=0,rows=0,dim=0,dr=0;let gm=(f,m)=>f.v.reduce((z,v,j)=>z^(bit(m,j)?1n<<BigInt(idx.get(v)):0n),0n);
for(let f of F){let z=local(f,A);sumH+=z.H.length;rows+=z.S.length;for(let m of z.freq)add(P,gm(f,m));for(let [m,b] of z.hull)if(!add(E,gm(f,m),b))return {terminal:"GE",rows};if(z.D!==null){sumD+=z.D;strict+=Number(z.H.length>z.D);dim+=z.r;dr+=z.dr}}
for(let [v,b] of A)if(idx.has(v)){let m=1n<<BigInt(idx.get(v));add(P,m);if(!add(E,m,b))return{terminal:"GE",rows}}
return {rows,localFeasibility:sumH,localDemand:sumD,strictLocal:strict,common:vars.length-P.size,affineRank:E.size,localAffineDim:dim,demandCharacterRank:dr}}
function binary(F,vars){let tab=new Map(),idx=new Map(vars.map((v,i)=>[v,i])),reach=vars.flatMap((_,i)=>[1n<<BigInt(2*i),1n<<BigInt(2*i+1)]);for(let f of F){if(f.v.length!==2)continue;let [a,b]=f.v,key=a+","+b,mask=f.a.reduce((z,w)=>z|(1<<w),0);tab.set(key,(tab.get(key)??15)&mask)}
for(let [k,m] of tab){if(!m)return "DIRECT";let [a,b]=k.split(",").map(Number),i=idx.get(a),j=idx.get(b);for(let w=0;w<4;w++)if(!(m&(1<<w))){let u=2*i+bit(w,0),v=2*j+bit(w,1);reach[u]|=1n<<BigInt(v^1);reach[v]|=1n<<BigInt(u^1)}}
for(let k=0;k<reach.length;k++)for(let i=0;i<reach.length;i++){tick("scc");if((reach[i]>>BigInt(k))&1n)reach[i]|=reach[k]}for(let i=0;i<reach.length;i+=2)if(((reach[i]>>BigInt(i+1))&1n)&&((reach[i+1]>>BigInt(i))&1n))return "SCC";return null}
let initial=gac(y.rows);ck(initial!==null,"raw closure");let rawSpec=spectral(y.rows,initial,Array.from({length:y.n},(_,i)=>i));
let a=acquire(y);total+=a.work;ck(total<=cap,"acquire cap");const back=new Map([...y.roots].map(([p,i])=>[i,p])),gauge=y.H.length?10:null,vars=y.H.map(v=>back.get(v)).filter(v=>v!==gauge).sort((a,b)=>a-b);
ck(gauge===null||y.find(gauge).join()===gauge+',0'&&y.H.includes(y.roots.get(gauge)), 'gauge root');ck(a.rowsOut.every(r=>r.a.every(w=>r.a.includes(w^((1<<r.v.length)-1)))), 'global complement');const base=a.rowsOut.map((r,owner)=>{let orig=r.v.map(v=>back.get(v)),v=orig.filter(v=>v!==gauge).sort((a,b)=>a-b),allowed=r.a.filter(w=>!orig.includes(gauge)||!bit(w,orig.indexOf(gauge))).map(w=>v.reduce((z,x,j)=>z|(bit(w,orig.indexOf(x))<<j),0)).sort((a,b)=>a-b),owners=new Set(r.owners),terms=y.rows.filter(f=>f.owners.some(o=>owners.has(o))).map(f=>f.ports.filter(([i])=>v.includes(back.get(i))).map(([i,s])=>[v.indexOf(back.get(i)),s]));return {v,a:allowed,owner,terms,owners:r.owners}})
const chart=base.map(f=>[f.v,f.a]),chartHash=sha(enc(chart)),A=gac(base),early=A&&spectral(base,A,vars);ck(A!==null,"early contradiction");const gid=gauge===null?"EMPTY":"GUARD-v1:sha256:"+sha(enc(["PNP-GUARD-v1","STRICT-EB4-v1:sha256:"+y.dig,"EB-PORT-PINS-v1",sha(enc([[gauge,0]]))])),map={roots:[...y.roots],ports:Array.from({length:4*y.g.types.length},(_,i)=>y.find(i)),regions:a.rowsOut.map(r=>({owners:r.owners,v:r.v,I:r.I,sections:r.sections}))},mapHash=sha(enc(map)),rid="RESIDUAL-v1:sha256:"+sha(enc(["PNP-RESIDUAL-v1","STRICT-EB4-v1:sha256:"+y.dig,gid,"T3-GUARDED-REGION-v1",chartHash,mapHash]));
function pair(q){let [[x,a],[y,b]]=q;return{v:[x,y],a:[0,1,2,3].filter(w=>w!==a+2*b)}}
function solve(F){let nodes=0;function rec(p){nodes++;let a=gac(F,p);if(a===null)return ["L"];let v=vars.find(v=>!a.has(v));if(v===undefined)return ["SAT",[...a]];let l=rec([...a,[v,0]]);if(l[0]==="SAT")return l;let r=rec([...a,[v,1]]);return r[0]==="SAT"?r:["B",v,l,r]}let tree=rec([]);return {nodes,tree,status:tree[0]==="SAT"?"SAT":"UNSAT"}}
let baseline=solve(base);function replay(tree,p=[]){let A=gac(base,p,true);if(tree[0]==='L')return A===null;if(tree[0]==='SAT')return A!==null&&base.every(f=>f.a.some(w=>f.v.every((v,j)=>new Map(tree[1]).get(v)===bit(w,j))));let v=tree[1];return A!==null&&vars.includes(v)&&!A.has(v)&&replay(tree[2],[...p,[v,0]])&&replay(tree[3],[...p,[v,1]])}ck(replay(baseline.tree),'baseline replay');baseline.replay=true;let blind=[],F=base.slice(),stochastic=[],terminal=null;
// deterministic restricted blind probes in co-occurrence scope; independent stochastic sample, no import.
let pairs=[...new Set(base.flatMap(f=>f.v.flatMap((x,i)=>f.v.slice(i+1).map(y=>x+","+y))))].sort((a,b)=>{let x=a.split(",").map(Number),y=b.split(",").map(Number);return x[0]-y[0]||x[1]-y[1]});
for(let k of pairs.slice(0,8)){let [x,y]=k.split(",").map(Number);for(let w=0;w<4;w++){let p=[[x,bit(w,0)],[y,bit(w,1)]];if(gac(F,p)===null){F.push(pair(p));blind.push(p);let close=gac(F,[],true);if(!close){terminal="GAC";break}let s=spectral(F,close,vars),b=binary(F,vars);if(s.terminal||b){terminal=s.terminal||b;break}}}if(terminal)break}
let seed=417;for(let j=0;j<Math.min(16,pairs.length);j++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;let [x,y]=pairs[seed%pairs.length].split(",").map(Number),w=(seed>>>16)&3,p=[[x,bit(w,0)],[y,bit(w,1)]];stochastic.push({p,refuted:gac(base,p)===null})}
let cnf=x.dimacs.trim().split("\n").filter(s=>s&&!/^[cp]/.test(s)).map(s=>s.trim().split(/\s+/).map(Number).slice(0,-1)),cnfNodes=0;function cs(A){cnfNodes++;let change=true;while(change){change=false;for(let C of cnf){let sat=false,unknown=[];for(let l of C){tick("cnf");if(!A.has(Math.abs(l)))unknown.push(l);else if(A.get(Math.abs(l))===Number(l>0)){sat=true;break}}if(sat)continue;if(!unknown.length)return false;if(unknown.length===1){let l=unknown[0];A.set(Math.abs(l),Number(l>0));change=true}}}let v=Array.from({length:x.nvars},(_,i)=>i+1).find(v=>!A.has(v));if(v===undefined)return true;return cs(new Map([...A,[v,0]]))||cs(new Map([...A,[v,1]]))}
let cnfStatus=cs(new Map())?"SAT":"UNSAT",satLift=null;if(baseline.status==="SAT"){let values=new Map(baseline.tree[1]);if(gauge!==null)values.set(gauge,0);for(let r of a.rowsOut){let w=r.v.reduce((z,v,j)=>z|((values.get(back.get(v))??0)<<j),0);ck(r.a.includes(w),"SAT section");r.I.forEach((v,j)=>values.set(back.get(v),r.sections[w][j]))}let val=p=>{let [r,s]=y.find(p);return (values.get(r)??0)^s};ck(y.g.edges.every(([p,q,s])=>(val(p)^val(q))===s)&&y.g.types.every((t,i)=>{let b=[0,1,2,3].map(j=>val(4*i+j));return t==="E"?b.every(x=>x===b[0]):b.reduce((s,x)=>s+x,0)===2}),"native lift");satLift=Array.from({length:y.g.types.length*4},(_,i)=>val(i))}
return {id,x,y,a,base,vars,chartHash,mapHash,gid,rid,gauge,rawSpec,early,baseline,blind,terminal,stochastic,cnfStatus,cnfNodes,satLift,runPeer:function(raw){let C=JSON.parse(raw);ck(C.instance_id==="STRICT-EB4-v1:sha256:"+y.dig&&C.original_N_bits===y.N&&C.internal_guard_id===gid&&enc(C.internal_guard)===enc([[gauge,0]])&&C.chart_sha256===chartHash,"peer auth/adapter: own "+chartHash+" peer "+C.chart_sha256+" guard "+gid);function arm(omit,measure){let F=base.slice(),accepted=[],rejected=[],trace=[],terminal=null,first=null,work=total;for(let [i,p] of C.forbidden_pairs.entries()){if(i===omit)continue;ck(p[0][0]<p[1][0]&&p.every(([v,b])=>vars.includes(v)&&[0,1].includes(b)),"pair");if(gac(F,p)!==null){if(omit<0)throw Error("invalid peer "+i);rejected.push(i+1);continue}F.push(pair(p));accepted.push(i+1);let A=gac(F,[],true);if(!A){terminal="GAC";first=i+1;break}if(measure){let s=spectral(F,A,vars),b=binary(F,vars);trace.push({i:i+1,p,forced:A.size,s,b});if(s.terminal||b){terminal=s.terminal||b;first=i+1;break}}}return {omit,accepted,rejected,trace,terminal,first,work:total-work}}
let full=arm(-1,true),gacOnly=arm(-1,false),ablation=[];for(let i=0;i<C.forbidden_pairs.length;i++){if(total>cap-2000000){ablation.push({remaining:C.forbidden_pairs.length-i,status:"not attempted reserve"});break}ablation.push(arm(i,false))}return{parent:"CERT-v1:sha256:"+sha(raw),full,gacOnly,ablation,peer:C}},finish:()=>({meter:M,total,cap,elapsed:Date.now()-started,localCache:localCache.size})}}
let states=[];for(let id of ["JOINT-24","RANDOM-3CNF-40","SAT-CONTROL"]){try{states.push(one(id))}catch(e){states.push({id,error:String(e)})}}
let p=await loadPeers(),out=[];for(let s of states){if(s.error){out.push(s);continue}let {id,y,a,base,vars,chartHash,mapHash,gid,rid,gauge,rawSpec,early,baseline,blind,terminal,stochastic,cnfStatus,cnfNodes,satLift}=s,peer=null;try{if(id!=="SAT-CONTROL")peer=s.runPeer(p[id==="JOINT-24"?"joint":"random"])}catch(e){peer={error:String(e)}}let cert={format:"T3-PERIOD-ADMISSION-v1",problem_id:"STRICT-EB4-v1",instance:"EB-"+id+"@"+y.dig.slice(0,12),instance_id:"STRICT-EB4-v1:sha256:"+y.dig,original_N_bits:y.N,cnf:{id:"DIMACS-CNF-v1:sha256:"+y.cnfSha,N:s.x.dimacs.length*8,status:cnfStatus,nodes:cnfNodes},source_pins:pins,guard_id:gid,residual_id:rid,chartHash,mapHash,gauge,original_ids:{vertices:[0,y.g.types.length-1],ports:[0,4*y.g.types.length-1],edges:[0,y.g.edges.length-1]},parent_certificate_ids:peer?.parent?[peer.parent]:[],rawSpec,early,baseline,blind,blindTerminal:terminal,stochastic,peer,satLift,acquisition:{work:a.work,meter:a.meter,words:a.words,allowed:a.allowed,regions:base.length,joins:y.joins,hops:y.hops,wordChecks:y.wordChecks},counts:s.finish()};out.push({certificate_id:"CERT-v1:sha256:"+sha(enc(cert)),cert})}return out
};
const fs=require('node:fs');const load=async keys=>Object.fromEntries(keys.map(k=>[k,fs.readFileSync(k+'.txt','utf8')]));(async()=>console.log(JSON.stringify(await run(await load(['compiler','corpus','registry','norm','audit']),()=>load(['joint','random']),pins),null,2)))().catch(e=>{console.error(e);process.exitCode=1});
