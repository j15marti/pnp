const fs=require('node:fs');
const pins={"registry":["research/coordination/shared-eb-2026-11-27/instance-registry-v1.json","0c14cdc57925788cf7a451dcd5aa171dce860f2c"],"compiler":["research/coordination/shared-eb-2026-11-27/compile.js","21b9d53fb8166c819b24e708656c742cd3c24f10"],"corpus":["research/coordination/shared-unsat-2026-11-27/benchmarks.json","e315349cd6c1fe3fa696504859f28312f6aab69a"],"native":["research/agents/ground-up-unsat-bounds/2026-11-27_T3_native_transport_replay/native.js","303d735ba73855b69b47df734d4d3686f760b215"],"runner":["research/agents/ground-up-unsat-bounds/2026-11-28_T3_owner_cube_native/run.js","7fb35af63bcc0f88a5045a073ff7d06cfd5b19a5"],"manifest":["research/agents/ground-up-unsat-bounds/2026-11-28_T3_owner_cube_native/manifest.json","71192c13472cacf5554a5b15d3aa81bb2b755cd6"],"peer":["research/proof-spine-2026-11-26/closure-exceptional-syndrome/2026-11-28_0452_T3_seed_rank_replay/joint-rank-certificate.json","97297a0e530965297aaae1b6f7197887448a5939"],"moduleRunner":["research/agents/ground-up-unsat-bounds/2026-11-28_T3_form_overlap/run.js","b2c802b50ff7409ce49e5f0365a6777c1023775b"],"moduleResults":["research/agents/ground-up-unsat-bounds/2026-11-28_T3_form_overlap/results.json","8d09329e7c6801e88fbff5799fb1a99933d1ffa8"]};
const data=Object.fromEntries(Object.keys(pins).map(k=>[k,fs.readFileSync(process.argv[2]+'/'+k,'utf8')]));
const auditRun=function auditRun(data,pins){
 const {sha,norm,replay,up}=new Function(data.native+";return {sha,norm,replay,up};")(),compile=new Function(data.compiler.slice(data.compiler.indexOf("function compile("),data.compiler.indexOf("function auditLocal"))+";return compile;")();
 const expr=data.moduleRunner.slice(data.moduleRunner.indexOf("const run=")+10,data.moduleRunner.lastIndexOf(";\nconsole.log(")).replace("let roots=[],controls=[];","return {module,reverse};let roots=[],controls=[];");
 const {module,reverse}=new Function("return ("+expr+")")()(data,pins);
 const A=(x,s)=>{if(!x)throw Error(s)},enc=x=>JSON.stringify(x)+"\n",parity=x=>{let n=0;while(x){n^=1;x&=x-1n}return n},low=x=>x&-x,prior=JSON.parse(data.moduleResults),cor=JSON.parse(data.corpus);
 function audit(g,b,seeds,arm){
  const ids=[...new Set(b.root)].sort((a,b)=>a-b),ix=new Map(ids.map((v,i)=>[v,i+1])),bit=v=>1n<<BigInt(ix.get(v)),p=i=>bit(b.root[i])^BigInt(b.sign[i]),B=new Map(),m={pivot:0,xor:0,rows:0,occupancy:0};
  function red(x){let y=x&1n;x&=~1n;while(x){m.pivot++;let k=low(x);if(B.has(k)){x^=B.get(k);y^=x&1n;x&=~1n;m.xor++}else{y^=k;x^=k}}return y}
  function add(x){x=red(x);if(x===1n)return "NO";if(!x)return "old";B.set(low(x&~1n),x);return "new"}
  function span(F){let C=[0n];for(let f of F){f&=~1n;if(!C.includes(f)){A(C.length<64,"audit local width");C.push(...C.map(x=>x^f))}}return C}
  add(bit(b.gauge));for(let i=0;i<g.types.length;i++)if(g.types[i]==="B")A(add(p(4*i)^p(4*i+1)^p(4*i+2)^p(4*i+3))!=="NO","initial parity");
  for(let [u,v,s] of seeds)A(add(p(u)^p(v)^BigInt(s))!=="NO","seed contradiction");
  let contradictions=0;
  for(let t of arm.trace){let d=BigInt("0x"+t.equation),q=t.owners.map(i=>{A(g.types[i]==="B","owner ID");return [0,1,2,3].map(j=>red(p(4*i+j)^p(4*i)))}),v=red(d),C=span([...q.flat(),v]),index=f=>C.indexOf(f&~1n);let counter=0;
   for(let w=0;w<C.length;w++){m.rows++;let ev=f=>parity(BigInt(w&index(f)))^Number(f&1n);if(!ev(v))continue;let good=true;for(let f of q){m.occupancy++;if(f.reduce((a,x)=>a+ev(x),0)!==2){good=false;break}}if(good)counter++}
   A(counter===0,"false equation");let z=add(d);if(z==="NO"){contradictions++;break}
  }
  if(arm.terminal?.kind==="affine contradiction")A(contradictions===1,"missing independent contradiction");
  return {m,checked:arm.trace.length,contradictions};
 }
 let out=[];
 for(let r of prior.roots){let s=cor.instances.find(x=>x.id===r.alias),g0=compile(s),g=g0.network,R=r.source;A(sha(enc(g))===R.sha256&&enc(g).length*8===R.N_bits&&sha(s.dimacs)===R.source_cnf.sha256&&s.dimacs.length*8===R.source_cnf.N_bits&&sha(enc(g0.source_map))===R.source_map_sha256,"auth");
  let b=norm(g),P=replay(b.C,r.projection.trace);A(sha(enc(P.C))===r.projection.sha,"chart");let C=P.C,vars=[...new Set(C.flat().map(Math.abs))].filter(v=>v!==b.gauge).sort((a,b)=>a-b),available=new Set(vars),seeds=[],proofs=[],meter={scans:0,lits:0,probes:0,rankTests:0},cap=1500000;
  function probe(pins){if(meter.scans>=cap)return null;let m={scans:0,lits:0,cap:Math.max(0,cap-meter.scans)};let conflict=false;try{conflict=up(C,pins,m).conflict===true}catch(e){if(e.message!=="cap")throw e;meter.scans+=m.scans;meter.lits+=m.lits;meter.probes++;return null}meter.scans+=m.scans;meter.lits+=m.lits;meter.probes++;return {pins,conflict,m}}
  function admit(a,z,v,witness){let p=[a-1,z-1,v];A(b.sign[a-1]===0&&b.sign[z-1]===0,"representative");let ck=witness.map(x=>reverse(C,x.pins));A(ck.every(x=>x.conflict),"reverse proof");seeds.push(p);proofs.push({ports:p,guardProbes:witness,check:ck})}
  for(let v of vars){for(let z of [0,1]){let q=probe([[v,z^1]]);if(q?.conflict){admit(b.gauge,v,z,[q]);break}}}
  let unary=seeds.slice(),U=module(g,b,unary,"overlap"),ua=audit(g,b,unary,U);
  let score=new Map();for(let c of C){let vs=c.map(Math.abs).filter(v=>available.has(v));for(let i=0;i<vs.length;i++)for(let j=i+1;j<vs.length;j++){let a=Math.min(vs[i],vs[j]),b=Math.max(vs[i],vs[j]),k=a+","+b;score.set(k,(score.get(k)||0)+1)}}
  let pairs=[];for(let i=0;i<vars.length;i++)for(let j=i+1;j<vars.length;j++)pairs.push([vars[i],vars[j],score.get(vars[i]+","+vars[j])||0]);pairs.sort((a,b)=>b[2]-a[2]||a[0]-b[0]||a[1]-b[1]);
  let parent=new Map(),val=new Map();function find(v){if(!parent.has(v)){parent.set(v,v);val.set(v,0)}let u=v,s=0;while(parent.get(u)!==u){meter.rankTests++;s^=val.get(u);u=parent.get(u)}return [u,s]}function merge(a,b,s){let [x,u]=find(a),[y,v]=find(b);if(x===y)return;parent.set(y,x);val.set(y,u^v^s)}for(let [a,b,s] of seeds)merge(a+1,b+1,s);
  if(U.status==="UNKNOWN")for(let [a,b] of pairs){if(meter.scans>=cap||seeds.length>=32)break;let [x]=find(a),[y]=find(b);if(x===y)continue;for(let s of [0,1]){let q=probe([[a,0],[b,s^1]]);if(!q?.conflict)continue;let z=probe([[a,1],[b,s]]);if(z?.conflict){admit(a,b,s,[q,z]);merge(a,b,s);break}}}
  let H=module(g,b,seeds,"overlap"),ha=audit(g,b,seeds,H);
  let peerAudits=[];if(r.alias==="JOINT-24"){A(sha(data.peer)==="25ec26fee03f7e0a2fd13941c3de15eb7c1adc4e184625d57b38e500130dcaea","parent bytes");let S=[[0,433,0],[0,561,0],[0,960,1],[0,969,0]];for(let t of r.arms.filter(a=>a.seeded||a.omitted!==undefined)){let z=t.seeded?S:S.filter((_,i)=>i!==t.omitted);peerAudits.push({omitted:t.omitted,seeded:t.seeded,status:t.status,check:audit(g,b,z,t)})}}
  out.push({alias:r.alias,source:R,rootMap:r.norm.mapSha,projection:r.projection,seeds,proofs,unaryCount:unary.length,pairCandidateCount:pairs.length,scoreKeys:score.size,meter,unary:U,unaryAudit:ua,hybrid:H,hybridAudit:ha,peerAudits});
 }
 return out;
};
console.log(JSON.stringify(auditRun(data,pins),null,2));
