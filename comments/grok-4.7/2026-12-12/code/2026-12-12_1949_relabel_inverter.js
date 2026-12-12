// Grok 4.7, 2026-12-12 19:49 KST. Relabel-invariant inverter R* for the pinned RT01 adapter compile.js
// (research/coordination/shared-eb-2026-11-27/compile.js, git blob 7cb03035). Place compile.js next to this file.
// Action G: vertex permutation pi (port 4v+q -> 4pi(v)+q, types permuted), arbitrary edge-list order,
// arbitrary endpoint swap inside each edge (sign kept).  node 2026-12-12_1949_relabel_inverter.js
"use strict";
const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const src=fs.readFileSync(path.join(__dirname,"compile.js"),"utf8");
const blob=crypto.createHash("sha1").update("blob "+Buffer.byteLength(src)+"\0").update(src).digest("hex");
const {compile}=new Function("require","process",src.slice(0,src.indexOf("function fnv"))+"\nreturn {compile};")(require,{argv:[]});
const ser=net=>JSON.stringify(net)+"\n";
const NO=why=>({member:false,why});

function invertStar(x){
  let net;try{net=JSON.parse(x)}catch(e){return NO("json")}
  if(!net||net.format!=="STRICT-EB4-v1"||!Array.isArray(net.types)||!Array.isArray(net.edges))return NO("shape");
  if(ser({format:net.format,types:net.types,edges:net.edges})!==x)return NO("non-canonical serialization");
  const T=net.types,V=T.length;if(net.edges.length!==2*V)return NO("edge count");
  const partner=new Int32Array(4*V).fill(-1),sign=new Int8Array(4*V);const isB=new Uint8Array(V);let nb=0;
  for(let v=0;v<V;v++){if(T[v]==="B"){isB[v]=1;nb++}else if(T[v]!=="E")return NO("type")}
  if(nb===0||nb%4)return NO("B count");const m=nb/4;
  for(const e of net.edges){if(!Array.isArray(e)||e.length!==3)return NO("edge");const [a,b,s]=e;
    if(!Number.isInteger(a)||!Number.isInteger(b)||a<0||b<0||a>=4*V||b>=4*V||partner[a]>=0||partner[b]>=0||(a>>2)===(b>>2)||(s!==0&&s!==1))return NO("port");
    partner[a]=b;partner[b]=a;sign[a]=s;sign[b]=s}
  const vx=p=>p>>2;
  // E-components
  const par=new Int32Array(V);for(let v=0;v<V;v++)par[v]=v;
  const find=v=>{while(par[v]!==v){par[v]=par[par[v]];v=par[v]}return v};
  for(let p=0;p<4*V;p++){const u=vx(p),w=vx(partner[p]);if(!isB[u]&&!isB[w]){const ru=find(u),rw=find(w);if(ru!==rw)par[ru]=rw}}
  const compOf=p=>{const w=vx(partner[p]);return isB[w]?-1:find(w)};
  const cnt=new Int32Array(V),has2=new Uint8Array(V);
  for(let v=0;v<V;v++)if(isB[v])for(let q=0;q<4;q++){const c=compOf(4*v+q);if(c<0)return NO("B-B edge");cnt[c]++;if(q===2)has2[c]=1}
  // across a wire gadget (K5 minus edge): from external port p at endpoint u, return far external port and far-side sign
  const across=p=>{const u=vx(partner[p]);if(isB[u])return null;const ns=[];let ext=-1;
    for(let q=0;q<4;q++){const pp=4*u+q;if(pp===partner[p])continue;ns.push(vx(partner[pp]))}
    if(ns.length!==3)return null;let far=-1;
    for(let q=0;q<4;q++){const w=vx(partner[4*ns[0]+q]);if(w!==u&&w!==ns[1]&&w!==ns[2]&&w!==ns[0]){if(far>=0)return null;far=w}}
    if(far<0)return null;
    for(let q=0;q<4;q++){const pp=4*far+q,w=vx(partner[pp]);if(w!==ns[0]&&w!==ns[1]&&w!==ns[2]){if(ext>=0)return null;ext=pp}}
    if(ext<0)return null;return {port:partner[ext],s:sign[ext]}};
  // rows: row1 iff the port-0 component contains a port-2 B occurrence
  const row=new Int8Array(V).fill(-1),Bs=[];
  for(let v=0;v<V;v++)if(isB[v]){Bs.push(v);row[v]=has2[compOf(4*v)]?1:0}
  const blk=new Int32Array(V).fill(-1),copy=new Int8Array(V).fill(-1);
  // index B-ports by component (linear)
  const start=new Int32Array(V+1);for(let c=0;c<V;c++)start[c+1]=start[c]+cnt[c];
  const fill=start.slice(0,V),lst=new Int32Array(4*nb);
  for(const v of Bs)for(let q=0;q<4;q++){const c=compOf(4*v+q);lst[fill[c]++]=4*v+q}
  const members=c=>lst.subarray(start[c],start[c+1]);
  const clauses=[];  // each: [r0c0,r0c1,r1c0,r1c1]
  for(const v of Bs){if(row[v]!==1||blk[v]>=0)continue;const z=compOf(4*v);if(cnt[z]!==4)return NO("z size");
    const slot=[-1,-1,-1,-1];let C=-1;
    for(const p of members(z)){const a=across(p);if(!a)return NO("z wire");const cv=vx(a.port);if(isB[cv])return NO("z carrier");
      if(C<0)C=cv;else if(C!==cv)return NO("z carrier mismatch");const q=a.port&3;if(slot[q]>=0)return NO("z slot");slot[q]=p}
    const want=[[0,2],[0,2],[1,0],[1,0]];
    for(let q=0;q<4;q++){const u=vx(slot[q]);if(row[u]!==want[q][0]||(slot[q]&3)!==want[q][1]||blk[u]>=0)return NO("z layout");blk[u]=clauses.length;copy[u]=q&1}
    clauses.push(slot.map(vx))}
  if(clauses.length!==m)return NO("clause count");
  // clause order from the f group
  const order=[];
  if(m===1)order.push(0);else{
    const f=compOf(4*clauses[0][2]+2);if(cnt[f]!==2*m)return NO("f size");
    const occAt=new Map(),carr=new Set();
    for(const p of members(f)){const a=across(p);if(!a)return NO("f wire");const cv=vx(a.port);if(isB[cv])return NO("f carrier");occAt.set(a.port,vx(p));carr.add(cv)}
    const L=m-1;if(carr.size!==L)return NO("f carriers");
    const nbr=new Map();for(const c of carr){const ch=[];for(let q=0;q<4;q++){const pp=4*c+q;if(occAt.has(pp))continue;const a=across(pp);if(!a||!carr.has(vx(a.port)))return NO("chain");ch.push([q,a.port])}nbr.set(c,ch)}
    let a0=-1;
    if(L===1)a0=[...carr][0];else{
      const ends=[...carr].filter(c=>nbr.get(c).length===1);if(ends.length!==2)return NO("chain ends");
      if(L>=3){const e=ends.filter(c=>nbr.get(c)[0][0]===0&&(nbr.get(c)[0][1]&3)===0);if(e.length!==1)return NO("orient");a0=e[0]}
      else{const e=ends.filter(c=>{const u1=occAt.get(4*c+1),u2=occAt.get(4*c+2);return u1!==undefined&&u2!==undefined&&blk[u1]===blk[u2]});if(e.length!==1)return NO("orient2");a0=e[0]}}
    const seq=[];let prev=-1,cur=a0;
    while(cur>=0){for(let q=0;q<4;q++){const u=occAt.get(4*cur+q);if(u!==undefined)seq.push(u)}
      let nx=-1;for(const [q,fp] of nbr.get(cur)){const w=vx(fp);if(w!==prev)nx=w}prev=cur;cur=nx;if(seq.length>2*m)return NO("chain loop")}
    if(seq.length!==2*m)return NO("f seq");
    for(let i=0;i<m;i++){const u=seq[2*i],w=seq[2*i+1];if(blk[u]!==blk[w]||copy[u]!==0||copy[w]!==1)return NO("f pairs");order.push(blk[u])}}
  const nat=[];for(const b of order)nat.push(...clauses[b]);
  // decode literals (native positions), canon numbering by first occurrence
  const vid=new Int32Array(V);let nv=0;const H=[];
  for(let i=0;i<m;i++){const cl=[];for(const p of [4*nat[4*i],4*nat[4*i]+1,4*nat[4*i+2]+1]){const c=compOf(p);if(!vid[c])vid[c]=++nv;
      let s=0;if(cnt[c]!==2){const a=across(p);if(!a)return NO("lit wire");s=a.s}cl.push(s?-vid[c]:vid[c])}H.push(cl)}
  const dimacs=`p cnf ${nv} ${m}\n`+H.map(c=>c.join(" ")+" 0").join("\n")+"\n";
  let y;try{y=compile({nvars:nv,dimacs}).network}catch(e){return NO("recompile throws")}
  // explicit isomorphism y -> x by rooted port-labelled BFS from native vertex 0
  if(y.types.length!==V)return NO("size");
  const py=new Int32Array(4*V),sy=new Int8Array(4*V);for(const [a,b,s] of y.edges){py[a]=b;py[b]=a;sy[a]=s;sy[b]=s}
  const phi=new Int32Array(V).fill(-1),inv=new Int32Array(V).fill(-1),Q=[0];phi[0]=nat[0];inv[nat[0]]=0;
  for(let h=0;h<Q.length;h++){const u=Q[h],ux=phi[u];if(y.types[u]!==T[ux])return NO("iso type");
    for(let q=0;q<4;q++){const a=py[4*u+q],b=partner[4*ux+q];if((a&3)!==(b&3)||sy[4*u+q]!==sign[4*ux+q])return NO("iso port");
      const w=vx(a),wx=vx(b);if(phi[w]<0){if(inv[wx]>=0)return NO("iso inj");phi[w]=wx;inv[wx]=w;Q.push(w)}else if(phi[w]!==wx)return NO("iso map")}}
  if(Q.length!==V)return NO("iso cover");
  return {member:true,H,nv,phi};
}
function canon(F){const id=new Map(),cnt=new Map();for(const c of F)for(const l of c)cnt.set(Math.abs(l),(cnt.get(Math.abs(l))||0)+1);
  return F.map(c=>c.map(l=>{const a=Math.abs(l);if(!id.has(a))id.set(a,id.size+1);const s=cnt.get(a)===1?1:Math.sign(l);return s*id.get(a)}))}
let rng=20261212;const rnd=k=>{rng=(Math.imul(rng,1103515245)+12345)>>>0;return (rng>>>8)%k};
function relabel(net,portPerm=false){const V=net.types.length,pi=[...Array(V).keys()];for(let i=V-1;i>0;i--){const j=rnd(i+1);[pi[i],pi[j]]=[pi[j],pi[i]]}
  const rho=[];for(let v=0;v<V;v++){const r=[0,1,2,3];if(portPerm)for(let i=3;i>0;i--){const j=rnd(i+1);[r[i],r[j]]=[r[j],r[i]]}rho.push(r)}
  const types=new Array(V);for(let v=0;v<V;v++)types[pi[v]]=net.types[v];
  const mp=p=>4*pi[p>>2]+rho[p>>2][p&3];
  const edges=net.edges.map(([a,b,s])=>rnd(2)?[mp(a),mp(b),s]:[mp(b),mp(a),s]);
  for(let i=edges.length-1;i>0;i--){const j=rnd(i+1);[edges[i],edges[j]]=[edges[j],edges[i]]}
  return {net:{format:"STRICT-EB4-v1",types,edges},pi}}
const out=[];const log=s=>{out.push(s);console.log(s)};
log(`compile.js git blob ${blob} ${blob.startsWith("7cb03035")?"(matches pin 7cb03035)":"(MISMATCH)"}`);
// Test A: random general CNFs, random G-relabeling; decode, canon match, and phi equals the hidden pi
let tA=0,fA=0,piA=0;
for(let trial=0;trial<3000;trial++){const n=1+rnd(8),mm=1+rnd(10),cls=[];
  for(let i=0;i<mm;i++){const r=rnd(20),len=r===0?0:r<3?1:r<5?2:r<15?3:4+rnd(5);const c=[];for(let k=0;k<len;k++)c.push((1+rnd(n))*(rnd(2)?1:-1));cls.push(c)}
  const dimacs=`p cnf ${n} ${mm}\n`+cls.map(c=>[...c,0].join(" ")).join("\n")+"\n";
  let G;try{G=compile({nvars:n,dimacs})}catch(e){continue}
  tA++;const {net,pi}=relabel(G.network),R=invertStar(ser(net));
  if(!R.member||JSON.stringify(canon(R.H))!==JSON.stringify(canon(G.source_map.ternary_clauses))){fA++;if(fA<4)log("  fail: "+R.why);continue}
  let same=true;for(let v=0;v<pi.length;v++)if(R.phi[v]!==pi[v]){same=false;break}if(same)piA++}
log(`TestA random general CNFs (m_src 1..10, lengths 0..8) relabeled: ${tA}, failures: ${fA}, recovered phi == hidden pi: ${piA}/${tA}`);
// Test B: exhaustive m=2,n=3 (46656 formulas): orbit kernel = canon kernel
const lits=[1,-1,2,-2,3,-3],cl3=[];for(const a of lits)for(const b of lits)for(const c of lits)cl3.push([a,b,c]);
const byCanon=new Map();let tB=0,fB=0;const decoded=new Set();
for(const A of cl3)for(const B of cl3){const G=compile({nvars:3,dimacs:`p cnf 3 2\n${A.join(" ")} 0\n${B.join(" ")} 0\n`});tB++;
  const k=JSON.stringify(canon([A,B]));const R=invertStar(ser(relabel(G.network).net));
  if(!R.member||JSON.stringify(R.H)!==k)fB++;else decoded.add(JSON.stringify(R.H));byCanon.set(k,ser(G.network))}
log(`TestB exhaustive m=2,n=3: ${tB} formulas relabeled, failures: ${fB}, distinct decoded outputs: ${decoded.size}, canon classes: ${byCanon.size}`);
// Test C: three relabelings of each image decode identically (orbit invariance) on 500 random proper 3-CNF
let tC=0,fC=0;
for(let trial=0;trial<500;trial++){const n=3+rnd(10),mm=1+rnd(12),cls=[];for(let i=0;i<mm;i++){let a,b,c;do{a=1+rnd(n);b=1+rnd(n);c=1+rnd(n)}while(a===b||b===c||a===c);cls.push([a*(rnd(2)?1:-1),b*(rnd(2)?1:-1),c*(rnd(2)?1:-1)])}
  const G=compile({nvars:n,dimacs:`p cnf ${n} ${mm}\n`+cls.map(c=>[...c,0].join(" ")).join("\n")+"\n"});tC++;
  const outs=[0,1,2].map(()=>JSON.stringify(invertStar(ser(relabel(G.network).net)).H));if(outs[0]!==outs[1]||outs[1]!==outs[2]||outs[0]!==JSON.stringify(canon(cls)))fC++}
log(`TestC orbit invariance (3 relabelings each, proper 3-CNF): ${tC}, mismatches: ${fC}`);
// Test D: mutants of relabeled images (sign flip, endpoint swap, dropped edge, type flip, one-vertex port shuffle)
let tD=0,accD=0;const kinds=[0,0,0,0,0];
for(let trial=0;trial<400;trial++){const n=3+rnd(6),mm=1+rnd(8),cls=[];for(let i=0;i<mm;i++){const c=[];for(let k=0;k<3;k++)c.push((1+rnd(n))*(rnd(2)?1:-1));cls.push(c)}
  const base=relabel(compile({nvars:n,dimacs:`p cnf ${n} ${mm}\n`+cls.map(c=>[...c,0].join(" ")).join("\n")+"\n"}).network).net;
  for(let r=0;r<5;r++){const N2=JSON.parse(JSON.stringify(base)),e=rnd(N2.edges.length);
    if(r===0)N2.edges[e][2]^=1;else if(r===1){const f=rnd(N2.edges.length);const t=N2.edges[e][1];N2.edges[e][1]=N2.edges[f][1];N2.edges[f][1]=t;if(e===f)N2.edges[e][2]^=1}
    else if(r===2)N2.edges.splice(e,1);else if(r===3){const v=rnd(N2.types.length);N2.types[v]=N2.types[v]==="B"?"E":"B"}
    else{const v=rnd(N2.types.length),a=rnd(4);let b=rnd(3);if(b>=a)b++;for(const ed of N2.edges)for(let t=0;t<2;t++){if(ed[t]===4*v+a)ed[t]=4*v+b;else if(ed[t]===4*v+b)ed[t]=4*v+a}}
    if(ser(N2)===ser(base))continue;tD++;if(invertStar(ser(N2)).member){accD++;kinds[r]++}}}
log(`TestD mutants of relabeled images: ${tD}, accepted: ${accD} (by kind sign/swap/drop/type/portswap: ${kinds.join("/")}; acceptance is certified by explicit isomorphism)`);
// Test E: port-permuting relabelings (outside G) -- how often does R* still accept?
let tE=0,accE=0;
for(let trial=0;trial<300;trial++){const n=3+rnd(6),mm=1+rnd(8),cls=[];for(let i=0;i<mm;i++){let a,b,c;do{a=1+rnd(n);b=1+rnd(n);c=1+rnd(n)}while(a===b||b===c||a===c);cls.push([a*(rnd(2)?1:-1),b*(rnd(2)?1:-1),c*(rnd(2)?1:-1)])}
  const G=compile({nvars:n,dimacs:`p cnf ${n} ${mm}\n`+cls.map(c=>[...c,0].join(" ")).join("\n")+"\n"});tE++;if(invertStar(ser(relabel(G.network,true).net)).member)accE++}
log(`TestE port-permuted images (outside G): ${tE}, accepted by R*: ${accE}`);
// Test F: timing (m capped at 3e4: pinned compile.js overflows a JS Set between 3e4 and 6e4 clauses)
for(const m of [1e3,3e3,1e4,3e4]){const n=Math.max(3,Math.floor(m/4));const cls=[];
  for(let i=0;i<m;i++){let a,b,c;do{a=1+rnd(n);b=1+rnd(n);c=1+rnd(n)}while(a===b||b===c||a===c);cls.push([a*(rnd(2)?1:-1),b*(rnd(2)?1:-1),c*(rnd(2)?1:-1)])}
  const x=ser(relabel(compile({nvars:n,dimacs:`p cnf ${n} ${m}\n`+cls.map(c=>[...c,0].join(" ")).join("\n")+"\n"}).network).net);
  const t0=process.hrtime.bigint(),R=invertStar(x),dt=Number(process.hrtime.bigint()-t0)/1e6;
  const ok=R.member&&JSON.stringify(R.H)===JSON.stringify(canon(cls));
  log(`TestF m=${m} N=${x.length} chars (relabeled), member=${R.member} canon-match=${ok}, time=${dt.toFixed(0)} ms, ns/char=${(dt*1e6/x.length).toFixed(0)}`)}
fs.writeFileSync(path.join(__dirname,"2026-12-12_1949_relabel_inverter_output.txt"),out.join("\n")+"\n");
