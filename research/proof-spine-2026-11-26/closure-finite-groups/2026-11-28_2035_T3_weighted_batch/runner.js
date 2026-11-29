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
const run=function run(d,pins){
 const compile=new Function(d.compiler.slice(d.compiler.indexOf("function compile"),d.compiler.indexOf("function auditLocal"))+";return compile")();
 const ns=d.native.replace("let rootFactors=fs.size","let history=[];let rootFactors=fs.size").replace("ids.forEach(j=>fs.delete(j));","history.push({v,parents});ids.forEach(j=>fs.delete(j));").replace("return {fs:[...fs.values()],find,stats,rootFactors,rootCarriers}","return {fs:[...fs.values()],find,stats,rootFactors,rootCarriers,history}");
 const {sha,native,closure,solve,check}=new Function(ns+";return {sha,native,closure,solve,check}")();
 const {greedy}=new Function(d.frontier+";return {greedy}")();
 const ck=(v,m)=>{if(!v)throw Error(m)},enc=x=>JSON.stringify(x)+"\n";
 ck(sha("abc")==="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad","SHA");
 const hi=x=>x.toString(2).length-1;
 function runDP(F,order,guards,targets,mode,cap=60000,statecap=20000){
  let c={mappingBits:0,periodTests:0,periodCandidates:0,gePivots:0,geScans:0,transitions:0,stored:1,peakFrontier:1,lookupChecks:0,liftChecks:0};
  let first=new Map(),cols=F.map(f=>f.vs.map(()=>0n)),n=0;
  for(let i=0;i<F.length;i++)for(let j=0;j<F[i].vs.length;j++){let v=F[i].vs[j];if(first.has(v)){let [a,b]=first.get(v),z=1n<<BigInt(n++);cols[a][b]^=z;cols[i][j]^=z}else first.set(v,[i,j])}
  let baseN=n;for(const v of guards){let [i,j]=first.get(v);cols[i][j]^=1n<<BigInt(n++)}
  const map=(i,w)=>{let z=0n;for(let j=0;j<cols[i].length;j++){c.mappingBits++;if(w>>j&1)z^=cols[i][j]}return z};
  const ins=(B,x)=>{while(x){c.gePivots++;let k=hi(x);if(!B.has(k)){B.set(k,x);return}x^=B.get(k)}};
  const inside=(B,x)=>{while(x){c.gePivots++;let k=hi(x);if(!B.has(k))return false;x^=B.get(k)}return true};
  const red=(B,x)=>{for(const k of [...B.keys()].sort((a,b)=>b-a)){c.geScans++;if(x&(1n<<BigInt(k))){x^=B.get(k);c.gePivots++}}return x};
  const unknown=(reason,extra={})=>({status:"UNKNOWN",reason,c,...extra});
  if(F.some(f=>!f.ws.length))return {status:"COMPLETE",reason:"empty factor",costs:targets.map(t=>[t,null]),c};
  let R=F.map((f,i)=>{let m=new Map();f.ws.forEach((w,j)=>{let z=map(i,w),cost=f.cost?.[j]??0;let a=m.get(z);if(!a||cost<a.cost)m.set(z,{w,cost})});return m});
  let P=new Map(),tag=new Map(),gens=[],periodOwner=0,localRanks=[];
  for(let i=0;i<F.length;i++){
   let T=mode==="word"?new Map(F[i].ws.map((w,j)=>[BigInt(w),{cost:F[i].cost?.[j]??0}])):R[i],a=[...T.keys()][0],B=new Map();
   if(mode!=="none")for(const [z,row] of T){if(row.cost!==T.get(a).cost||z===a)continue;c.periodCandidates++;let h=z^a,ok=true;for(const [y,r] of T){c.periodTests++;if(T.get(y^h)?.cost!==r.cost){ok=false;break}}if(!ok||inside(B,h))continue;ins(B,h);let z0=mode==="word"?map(i,Number(h)):h;if(z0===0n)continue;let z1=z0,co=1n<<BigInt(gens.length);gens.push([i,z0]);while(z1){let k=hi(z1);c.gePivots++;if(!P.has(k)){P.set(k,z1);tag.set(k,co);break}z1^=P.get(k);co^=tag.get(k)}}
   localRanks.push(B.size);periodOwner+=B.size>0?1:0;
  }
  let off=0n,sets=R.map(m=>{let a=m.keys().next().value;off^=a;let out=new Map();for(const [z,r] of m){let q=red(P,z^a),b=out.get(q);if(!b||r.cost<b.cost)out.set(q,{z,cost:r.cost})}return out});
  let targetsQ=targets.map(t=>red(P,(BigInt(t)<<BigInt(baseN))^off)),J=new Map();for(let q of targetsQ)ins(J,q^targetsQ[0]);let k=J.size;
  // All requested targets form an affine space in the batch case; an arbitrary subset is also sound (looser pruning).
  let suffix=Array(order.length+1);suffix[order.length]=new Map();
  for(let j=order.length-1;j>=0;j--){let B=new Map(suffix[j+1]);for(let z of sets[order[j]].keys())ins(B,z);suffix[j]=B}
  let total=suffix[0].size,pre=new Map(),widths=[0],augWidths=[0];
  for(let j=0;j<order.length;j++){for(let z of sets[order[j]].keys())ins(pre,z);let v=suffix[j+1],vj=new Map(v);for(let z of J.values())ins(vj,z);let both=new Map(vj);for(let z of pre.values())ins(both,z);widths.push(pre.size+v.size-total);augWidths.push(pre.size+vj.size-both.size)}
  let info={syndromeBits:n,k,periodRank:P.size,periodOwner,localRanks,rawWords:F.reduce((a,f)=>a+f.ws.length,0),imageWords:R.reduce((a,m)=>a+m.size,0),quotientWords:sets.reduce((a,m)=>a+m.size,0),width:Math.max(...widths),batchWidth:Math.max(...augWidths),targetClasses:new Set(targetsQ).size};
  ck(augWidths.every((x,i)=>x<=widths[i]+k),"width");
  let suffixJ=suffix.map(v=>{let b=new Map(v);for(let z of J.values())ins(b,z);return b});
  let states=new Map([[0n,0]]),parents=[];
  for(let j=0;j<order.length;j++){let i=order[j],next=new Map();for(const [x,cx] of states)for(const [y,ry] of sets[i]){
    if(c.transitions>=cap)return unknown("transition cap",{...info,layer:j});
    c.transitions++;let z=x^y,val=cx+ry.cost,b=next.get(z);if(b&&b.cost<=val)continue;if(!inside(suffixJ[j+1],z^targetsQ[0]))continue;next.set(z,{x,y,cost:val});c.peakFrontier=Math.max(c.peakFrontier,next.size);if(next.size>statecap)return unknown("state cap",{...info,layer:j});
   }c.stored+=next.size;ck(next.size<=2**augWidths[j+1],"frontier width");parents.push(next);states=new Map([...next].map(([z,r])=>[z,r.cost]));if(!states.size)return {status:"COMPLETE",reason:"empty frontier",costs:targets.map(t=>[t,null]),c,...info,layer:j+1}
  }
  let costs=[],witnesses=[];
  for(let ti=0;ti<targets.length;ti++){let t=targets[ti],q=targetsQ[ti],cost=states.get(q);costs.push([t,cost??null]);if(cost===undefined)continue;
   let z=q,syms=Array(F.length);for(let j=order.length-1;j>=0;j--){let i=order[j],r=parents[j].get(z);syms[i]=sets[i].get(r.y).z;z=r.x}
   let rem=BigInt(t)<<BigInt(baseN);for(let s of syms)rem^=s;let co=0n;while(rem){let k=hi(rem);ck(P.has(k),"period lift");rem^=P.get(k);co^=tag.get(k)}
   for(let i=0;i<gens.length;i++)if(co>>BigInt(i)&1n){let [j,h]=gens[i];syms[j]^=h;c.liftChecks++}
   let W=new Map(),val=0;
   for(let i=0;i<F.length;i++){let r=R[i].get(syms[i]);ck(r,"image lift");val+=r.cost;ck(map(i,r.w)===syms[i],"map replay");for(let j=0;j<F[i].vs.length;j++){let v=F[i].vs[j],b=(r.w>>j)&1;ck(!W.has(v)||W.get(v)===b,"agreement");W.set(v,b);c.liftChecks++}}
   guards.forEach((v,j)=>ck(W.get(v)===(t>>j&1),"guard"));ck(val===cost,"weighted lift");witnesses.push({t,cost,assignment:[...W]});
  }
  return {status:"COMPLETE",costs,witnesses,c,...info};
 }
 function restrict(F){let d=new Map([...new Set(F.flatMap(f=>f.vs))].map(v=>[v,3])),c={rows:0,bits:0};let live=closure(F,d,c);let G=F.map(f=>{let ix=f.ws.flatMap((w,i)=>f.vs.every((v,j)=>d.get(v)&(1<<(w>>j&1)))?[i]:[]);return {vs:f.vs,ws:ix.map(i=>f.ws[i]),cost:ix.map(i=>f.cost?.[i]??0)}});return {G,live,c,forced:[...d].filter(([v,b])=>b!==3),before:F.reduce((a,f)=>a+f.ws.length,0),after:G.reduce((a,f)=>a+f.ws.length,0)}}
 function parse(x){return x.dimacs.trim().split("\n").slice(1).map(s=>s.trim().split(/\s+/).map(Number).slice(0,-1))}
 function cnfF(C){return C.map((cl,i)=>{let vs=[...new Set(cl.map(Math.abs))].sort((a,b)=>a-b),ws=[],cost=[];for(let w=0;w<2**vs.length;w++){let k=cl.reduce((a,l)=>a+Number(Boolean(w>>vs.indexOf(Math.abs(l))&1)===(l>0)),0);if(k){ws.push(w);cost.push(1-k%2)}}return {vs,ws,cost,id:i+1}})}
 function affineAudit(F){let B=new Map(),checks=0,xors=0,vars=[...new Set(F.flatMap(f=>f.vs))],ix=new Map(vars.map((v,i)=>[v,i]));let parity=x=>{let p=0;while(x){x&=x-1;p^=1}return p};for(const f of F){if(!f.ws.length)return {conflict:true,checks,xors,rank:B.size};for(let m=1;m<2**f.vs.length;m++){let b=parity(m&f.ws[0]),ok=true;for(let w of f.ws){checks++;if(parity(m&w)!==b){ok=false;break}}if(!ok)continue;let z=0n;f.vs.forEach((v,j)=>{if(m>>j&1)z|=1n<<BigInt(ix.get(v))});while(z){let k=hi(z);if(!B.has(k)){B.set(k,[z,b]);break}let [q,v]=B.get(k);z^=q;b^=v;xors++}if(!z&&b)return {conflict:true,checks,xors,rank:B.size}}}return {conflict:false,checks,xors,rank:B.size}}
 function feedback(C,n){let work=0;function sc(a){let bad=0,zero=0,counts={};for(const cl of C){let k=0,s=0;for(let l of cl){work++;if(a[Math.abs(l)]===Number(l>0)){k++;s+=l>0?1:-1}}let key=k+":"+k%3+":"+((s%3+3)%3);counts[key]=(counts[key]||0)+1;if(!k)bad++;else if(!(s%3))zero++}return {bad,zero,counts}}let ends=[];for(let b of [0,1])for(let mode of ["plain","signed"]){let a=Array(n+1).fill(b),q=sc(a),start=q,moves=[];for(let j=0;j<4;j++){let best=null;for(let v=1;v<=n;v++){a[v]^=1;let p=sc(a);a[v]^=1;if(p.bad<q.bad&&(!best||p.bad<best.p.bad||(p.bad===best.p.bad&&mode==="signed"&&p.zero<best.p.zero)))best={v,p}}if(!best)break;a[best.v]^=1;q=best.p;moves.push(best.v)}ends.push({b,mode,start,end:q,moves})}return {work,ends}}
 function liftNative(g,ch,W){let a=new Map(W);for(const {v,parents} of [...ch.history].reverse()){let ok=false;for(let b=0;b<2;b++){a.set(v,b);if(parents.every(f=>f.ws.includes(f.vs.reduce((z,x,j)=>z|((a.get(x)||0)<<j),0)))){ok=true;break}}ck(ok,"native history")};let bits=Array.from({length:g.types.length*4},(_,p)=>{let [v,s]=ch.find(p);return (a.get(v)||0)^s});for(let i=0;i<g.types.length;i++){let q=bits.slice(4*i,4*i+4);ck(g.types[i]==="E"?q.every(b=>b===q[0]):q.reduce((x,y)=>x+y,0)===2,"native vertex")}for(const [a,b,s] of g.edges)ck((bits[a]^bits[b])===s,"native edge");return {ports:bits.length,hash:sha(enc(bits))}}
 function trial(F,limit){let early=restrict(F),G=early.G,affine=affineAudit(G),order=greedy(G),V=[...new Set(G.flatMap(f=>f.vs))],deg=v=>G.filter(f=>f.vs.includes(v)).length,guards=V.sort((a,b)=>deg(b)-deg(a)||a-b).slice(0,2),T=Array.from({length:2**guards.length},(_,i)=>i);
 let standalone=solve(G),proofCheck=["B","F"].includes(standalone.proof[0])?check(G,standalone.proof):null;ck(!proofCheck||proofCheck.ok,"branch check");
 let base=runDP(G,order,guards,T,"none",limit),word=runDP(G,order,guards,T,"word",limit),batch=runDP(G,order,guards,T,"image",limit),separate=T.map(t=>runDP(G,order,guards,[t],"image",limit));
 for(const a of [base,word,batch])if(a.status==="COMPLETE")for(const b of [base,word,batch])if(b.status==="COMPLETE")ck(JSON.stringify(a.costs)===JSON.stringify(b.costs),"DP cross-check");
 for(let i=0;i<T.length;i++)if(batch.status==="COMPLETE"&&separate[i].status==="COMPLETE")ck(JSON.stringify(batch.costs[i])===JSON.stringify(separate[i].costs[0]),"batch check");
 // Bound all source costs by sum of independent row minima (not a Boolean witness).
 let minLB=G.some(f=>!f.ws.length)?null:G.reduce((a,f)=>a+Math.min(...f.cost),0);
 return {early:{...early,G:undefined},affine,order,guards,standalone,proofCheck,base,word,batch,separate,minLB,chartHash:sha(enc(G))}}
 const corp=JSON.parse(d.corpus),reg=JSON.parse(d.registry);
 function root(x,r){let {network,source_map}=compile(x),raw=enc(network),h=sha(raw),N=raw.length*8;
 if(r)ck(h===r.sha256&&N===r.N_bits&&sha(x.dimacs)===r.source_cnf.sha256&&x.dimacs.length*8===r.source_cnf.N_bits&&sha(enc(source_map))===r.source_map_sha256,"auth");
 let pre=native(network,0),early0=restrict(pre.fs),ch=native(network),nat=trial(ch.fs,60000),C=parse(x),cnf=trial(cnfF(C),20000),fb=feedback(C,x.nvars);
 for(let a of [nat.base,nat.word,nat.batch,...nat.separate])for(let w of a.witnesses??[])w.nativeLift=liftNative(network,ch,w.assignment);
 if(nat.standalone.proof[0]==="S")nat.standalone.nativeLift=liftNative(network,ch,nat.standalone.proof[1]);
 for(let a of [cnf.base,cnf.word,cnf.batch,...cnf.separate])for(let w of a.witnesses??[]){let A=new Map(w.assignment),k=C.map(cl=>cl.reduce((a,l)=>a+Number(A.get(Math.abs(l))===Number(l>0)),0));ck(k.every(x=>x>0)&&k.reduce((a,x)=>a+1-x%2,0)===w.cost,"CNF cost")}
 let cert={format:"T3-WEIGHTED-IMAGE-BATCH-v1",model:"STRICT-EB4-v1",instance_id:"STRICT-EB4-v1:sha256:"+h,short_id:r?.short_id??x.id+"@"+h.slice(0,12),original_N_bits:N,source_pins:pins,guard_id:"EMPTY",residual_id:"ROOT",original_ids:{ports:[0,network.types.length*4-1],vertices:[0,network.types.length-1],edges:[0,network.edges.length-1]},source_cnf:{sha256:sha(x.dimacs),N_bits:x.dimacs.length*8,clauseIDs:[1,C.length]},source_map_sha256:sha(enc(source_map)),parent_ids:[],early0:{...early0,G:undefined},projection:ch.stats,native:nat,cnf,feedback:fb};
 return {cert,certificate_id:"CERT-v1:sha256:"+sha(enc(cert))}
 }
 let cases=[];for(const name of ["JOINT-24","RANDOM-3CNF-40"])cases.push(root(corp.instances.find(x=>x.id===name),reg.instances.find(x=>x.alias==="EB-"+name)));
 let controls=[];for(let n of [4,6,8,10])for(let yes of [true,false]){let C=[];for(let i=1;i<=n;i++){let j=i%n+1,k=(i+1)%n+1;C.push([i,-j,k],[-i,j,k])}if(!yes)for(let q=0;q<8;q++)C.push([1,2,3].map((v,j)=>q>>j&1?-v:v));let F=cnfF(C),order=greedy(F),guards=[1,2],T=[0,1,2,3],b=runDP(F,order,guards,T,"image",60000),a=runDP(F,order,guards,T,"none",60000);let truth=T.map(t=>[t,null]);for(let x=0;x<2**n;x++){let k=C.map(cl=>cl.reduce((a,l)=>a+Number(Boolean(x>>(Math.abs(l)-1)&1)===(l>0)),0));if(!k.every(q=>q))continue;let v=k.reduce((a,q)=>a+1-q%2,0),t=x&3;truth[t][1]=Math.min(truth[t][1]??Infinity,v)}ck(b.status==="COMPLETE"&&a.status==="COMPLETE"&&JSON.stringify(a.costs)===JSON.stringify(truth)&&JSON.stringify(b.costs)===JSON.stringify(truth),"brute");controls.push({n,yes,C,truth,b,a})}
 let projected=[];for(let cost of [[0,1,0],[0,1,2]]){let F=[{vs:[1,2],ws:[0,2,1],cost},{vs:[1],ws:[1],cost:[0]}],a=runDP(F,[0,1],[],[0],"word"),b=runDP(F,[0,1],[],[0],"image");ck(a.costs[0][1]===cost[2]&&b.costs[0][1]===cost[2],"projected control");projected.push({F,a,b})}
 let nativeControls=[];for(let yes of [true,false]){let x={id:"T3-WEIGHTED-"+(yes?"SAT":"NO"),nvars:2,dimacs:yes?"p cnf 2 2\n1 2 0\n-1 -2 0\n":"p cnf 2 4\n1 2 0\n-1 2 0\n1 -2 0\n-1 -2 0\n"};nativeControls.push(root(x,null))}
 return {cases,controls,projected,nativeControls,execution:"serial protected arms; partial A-H pilots, no peer proof imported; named operation counters only"}
};
const fs=require('node:fs');const d=Object.fromEntries(Object.keys(pins).map(k=>[k,fs.readFileSync(k+'.txt','utf8')]));console.log(JSON.stringify(run(d,pins),null,2));
