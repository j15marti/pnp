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
  "native": [
    "research/coordination/2026-11-28_1800_UCAC_review/native-audit.js",
    "9ab054db4fc788f8e55d0504a9355634e7d12629"
  ],
  "frontier": [
    "research/coordination/2026-11-28_1800_UCAC_review/period-frontier.js",
    "68f9db8db2778387cb30ff9ffc784eda59b3f694"
  ]
};
const run=function(d,pins){
const compile=new Function(d.compiler.slice(d.compiler.indexOf("function compile"),d.compiler.indexOf("function auditLocal"))+";return compile")();
const ns=d.native.replace("let rootFactors=fs.size","let history=[];let rootFactors=fs.size").replace("ids.forEach(j=>fs.delete(j));","history.push({v,parents});ids.forEach(j=>fs.delete(j));").replace("return {fs:[...fs.values()],find,stats,rootFactors,rootCarriers}","return {fs:[...fs.values()],find,stats,rootFactors,rootCarriers,history}");
const {sha,native,closure,solve,check}=new Function(ns+";return {sha,native,closure,solve,check}")();
const {greedy,frontier}=new Function(d.frontier+";return {greedy,frontier}")();
const ck=(v,m)=>{if(!v)throw Error(m)},enc=x=>JSON.stringify(x)+"\n",reg=JSON.parse(d.registry),corp=JSON.parse(d.corpus);
ck(sha("abc")==="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad","sha");
function experiment(fs,order,guards=[],target=0,period=true,cap=50000,scap=4096){
let c={xor:0,periodTests:0,wordBits:0,transitions:0,stored:1,peak:1,scans:0};
let first=new Map(),cols=fs.map(f=>f.vs.map(()=>0n)),n=0;
for(let i=0;i<fs.length;i++)for(let j=0;j<fs[i].vs.length;j++){let v=fs[i].vs[j];if(first.has(v)){let [a,b]=first.get(v),z=1n<<BigInt(n++);cols[a][b]^=z;cols[i][j]^=z}else first.set(v,[i,j])}
const originalRows=n;for(let g of guards){for(let v of g){let [i,j]=first.get(v);cols[i][j]^=1n<<BigInt(n)}n++}
const hi=x=>x.toString(2).length-1;
function ins(B,x){while(x){c.xor++;let k=hi(x);if(!B.has(k)){B.set(k,x);return}x^=B.get(k)}}
function red(B,x){for(let k of [...B.keys()].sort((a,b)=>b-a)){c.scans++;if(x&(1n<<BigInt(k))){x^=B.get(k);c.xor++}}return x}
function inside(B,x){while(x){c.xor++;let k=hi(x);if(!B.has(k))return false;x^=B.get(k)}return true}
if(fs.some(f=>!f.ws.length))return {status:"NO",reason:"empty",c};
function map(i,w){let z=0n;for(let j=0;j<cols[i].length;j++){c.wordBits++;if(w>>j&1)z^=cols[i][j]}return z}
let P=new Map(),tag=new Map(),gens=[],raw=fs.map((f,i)=>{let a=new Map();for(let w of f.ws){let z=map(i,w);if(!a.has(z))a.set(z,w)}return a});
if(period)for(let i=0;i<fs.length;i++){let f=fs[i],S=new Set(f.ws),a=f.ws[0];for(let w of f.ws){let h=w^a;if(!h)continue;let ok=true;for(let v of f.ws){c.periodTests++;if(!S.has(v^h)){ok=false;break}}if(!ok)continue;let z=map(i,h),co=1n<<BigInt(gens.length);gens.push([i,h]);while(z){let k=hi(z);c.xor++;if(!P.has(k)){P.set(k,z);tag.set(k,co);break}z^=P.get(k);co^=tag.get(k)}}}
let t=BigInt(target)<<BigInt(originalRows),offs=[],sets=[];
for(let i=0;i<fs.length;i++){let a=raw[i].keys().next().value;offs.push(a);t^=a;let M=new Map();for(let [z,w] of raw[i]){let q=red(P,z^a);if(!M.has(q))M.set(q,w)}sets.push(M)}
let tq=red(P,t),suffix=[...Array(order.length+1)];suffix[order.length]=new Map();
for(let j=order.length-1;j>=0;j--){let B=new Map(suffix[j+1]);for(let z of sets[order[j]].keys())ins(B,z);suffix[j]=B}
let pre=new Map(),widths=[0],rank=suffix[0].size;for(let j=0;j<order.length;j++){for(let z of sets[order[j]].keys())ins(pre,z);widths.push(pre.size+suffix[j+1].size-rank)}
let info={targetClass:tq.toString(16),rows:n,rank,periodRank:P.size,width:Math.max(...widths),widths,words:sets.reduce((a,b)=>a+b.size,0)};
function out(status,reason,extra={}){return {status,reason,...info,c,...extra}}
if(!inside(suffix[0],tq))return out("NO","affine hull");
let states=new Set([0n]),parents=[];
for(let j=0;j<order.length;j++){let i=order[j],next=new Map();for(let x of states)for(let y of sets[i].keys()){if(c.transitions>=cap)return out("UNKNOWN","transition cap",{layer:j});c.transitions++;let z=x^y;if(next.has(z)||!inside(suffix[j+1],z^tq))continue;next.set(z,[x,y]);c.peak=Math.max(c.peak,next.size);if(next.size>scap)return out("UNKNOWN","state cap",{layer:j})}c.stored+=next.size;if(!next.size)return out("NO","empty frontier",{layer:j+1});ck(next.size<=2**widths[j+1],"cut");parents.push(next);states=new Set(next.keys())}
let ws=fs.map(()=>0),z=tq;for(let j=order.length-1;j>=0;j--){let [x,y]=parents[j].get(z),i=order[j];ws[i]=sets[i].get(y);z=x}
let rem=BigInt(target)<<BigInt(originalRows);ws.forEach((w,i)=>rem^=map(i,w));let combo=0n;while(rem){let k=hi(rem);ck(P.has(k),"lift");rem^=P.get(k);combo^=tag.get(k)}for(let i=0;i<gens.length;i++)if(combo>>BigInt(i)&1n){let [j,h]=gens[i];ws[j]^=h}
let W=new Map();for(let i=0;i<fs.length;i++){ck(fs[i].ws.includes(ws[i]),"word lift");fs[i].vs.forEach((v,j)=>{let b=ws[i]>>j&1;ck(!W.has(v)||W.get(v)===b,"agreement");W.set(v,b)})}guards.forEach((g,i)=>ck(g.reduce((a,v)=>a^W.get(v),0)===(target>>i&1),"guard lift"));
return out("SAT","verified row lift",{witness:[...W]})
}
function fullLift(network,chart,witness){let W=new Map(witness);for(let {v,parents} of [...chart.history].reverse()){let ok=false;for(let b=0;b<2;b++){W.set(v,b);if(parents.every(f=>f.ws.includes(f.vs.reduce((z,x,j)=>z|((W.get(x)||0)<<j),0)))){ok=true;break}}ck(ok,"reverse lift")}let bits=Array.from({length:network.types.length*4},(_,p)=>{let [v,s]=chart.find(p);return (W.get(v)||0)^s});for(let i=0;i<network.types.length;i++){let a=bits.slice(4*i,4*i+4);ck(network.types[i]==="E"?a.every(b=>b===a[0]):a.reduce((x,y)=>x+y,0)===2,"native vertex")}for(let [a,b,s] of network.edges)ck((bits[a]^bits[b])===s,"native edge");return bits.length}
function rootTrial(input,r){
let {network,source_map}=compile(input),raw=enc(network),h=sha(raw),N=raw.length*8;
if(r)ck(h===r.sha256&&N===r.N_bits&&sha(input.dimacs)===r.source_cnf.sha256&&sha(enc(source_map))===r.source_map_sha256,"auth");
let chart=native(network),fs=chart.fs,active=[...new Set(fs.flatMap(f=>f.vs))],domains=new Map(active.map(v=>[v,3])),early={rows:0,bits:0};let live=closure(fs,domains,early);
if(!live)return {input:input.id,h,N,early,status:"NO"};
// Restrict to exact fixed-point domains, preserving all occurrence tags.
fs=fs.map(f=>({vs:f.vs,ws:f.ws.filter(w=>f.vs.every((v,j)=>domains.get(v)&(1<<(w>>j&1))))}));
let order=greedy(fs),degree=v=>fs.filter(f=>f.vs.includes(v)).length,vs=active.sort((a,b)=>degree(b)-degree(a)||a-b),guards=vs.slice(0,2).map(v=>[v]);
let baseRaw=experiment(fs,order,[],0,false),basePeriod=experiment(fs,order),cells=[];
for(let t=0;t<2**guards.length;t++){let q=experiment(fs,order,guards,t),fixed=fs.map(f=>({vs:f.vs,ws:f.ws.filter(w=>guards.every(([v],j)=>!f.vs.includes(v)||((w>>f.vs.indexOf(v))&1)===(t>>j&1)))})), b=solve(fixed,3000000),verified=b.proof[0]==="B"||b.proof[0]==="F"?check(fixed,b.proof):null;ck(!verified||verified.ok,"guard replay");if(q.widths)ck(q.widths.every((x,i)=>x<=basePeriod.widths[i]+guards.length),"tag bound");if(q.status==="SAT")q.nativeLift=fullLift(network,chart,q.witness);if(q.status==="NO")ck(b.proof[0]!=="S","contradiction");cells.push({t,q,branch:b,verified})}
let standalone=solve(fs),replay=standalone.proof[0]==="B"||standalone.proof[0]==="F"?check(fs,standalone.proof):null;ck(!replay||replay.ok,"baseline");
let cnf=input.dimacs.trim().split("\n").slice(1).map(s=>s.trim().split(/\s+/).map(Number).slice(0,-1)),cf=cnf.map(c=>{let vs=[...new Set(c.map(Math.abs))],ws=[];for(let w=0;w<2**vs.length;w++)if(c.some(l=>Boolean(w>>vs.indexOf(Math.abs(l))&1)===(l>0)))ws.push(w);return {vs,ws}}),cnfResult=solve(cf),cnfReplay=cnfResult.proof[0]==="B"||cnfResult.proof[0]==="F"?check(cf,cnfResult.proof):null;ck(!cnfReplay||cnfReplay.ok,"cnf replay");
let cert={format:"T3-GUARD-TAG-CUT-v1",instance_id:"STRICT-EB4-v1:sha256:"+h,short_id:r?.short_id??input.id+"@"+h.slice(0,12),original_N_bits:N,guard_id:"EMPTY",residual_id:"ROOT",original_ids:{ports:[0,network.types.length*4-1],vertices:[0,network.types.length-1],edges:[0,network.edges.length-1]},pins,parents:[],chartHash:sha(enc(fs)),order,guards,cells:cells.map(({t,q,branch,verified})=>({t,pins:guards.map(([v],j)=>[v,t>>j&1]),guard_id:"GUARD-v1:sha256:"+sha(enc(["PNP-GUARD-v1","STRICT-EB4-v1:sha256:"+h,"EB-PORT-PINS-v1",sha(enc(guards.map(([v],j)=>[v,t>>j&1])))])),q,branch,verified})),standalone,replay,cnfResult,cnfReplay};
return {cert,certificate_id:"CERT-v1:sha256:"+sha(enc(cert)),early,forced:[...domains.values()].filter(x=>x!==3).length,stats:chart.stats,active:active.length,factors:fs.length,baseRaw,basePeriod}
}
let cases=[];for(let name of ["JOINT-24","RANDOM-3CNF-40"]){cases.push(rootTrial(corp.instances.find(x=>x.id===name),reg.instances.find(x=>x.alias==="EB-"+name)))}
let controls=[];for(let k of [4,8,16,32])for(let yes of [true,false]){let F=[];for(let i=0;i<k;i++){F.push({vs:[i,i+1],ws:[0,3]})}F.push({vs:[0,k],ws:yes?[0,3]:[1,2]});let o=greedy(F),g=[[0],[k]],b=experiment(F,o),a=[];for(let t=0;t<4;t++){let q=experiment(F,o,g,t),expected=yes&&(t===0||t===3)?"SAT":"NO";ck(q.status===expected,"growth");ck(q.widths.every((x,i)=>x<=b.widths[i]+2),"growth bound");a.push(q)}controls.push({k,yes,b,a})}
let nativeControls=[];for(let yes of [true,false]){let input={id:"T3-CONTROL-"+(yes?"SAT":"NO"),nvars:2,dimacs:yes?"p cnf 2 2\n1 2 0\n-1 -2 0\n":"p cnf 2 4\n1 2 0\n-1 2 0\n1 -2 0\n-1 -2 0\n"};let r=rootTrial(input,null);nativeControls.push(r)}
return {cases,controls,nativeControls,limitations:"Serial exact branch, GAC, tagged frontier and guard-cover pilots; no full eight-lane execution, full spectral or feedback controls, independent native compiler or physical bit clock. Counters are proxies, not aggregate bit cost."}
};
const fs=require('node:fs');const d=Object.fromEntries(Object.keys(pins).map(k=>[k,fs.readFileSync(k+'.txt','utf8')]));console.log(JSON.stringify(run(d,pins),null,2));
