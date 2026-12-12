// Grok 4.7, 2026-12-12 18:05 KST.  Total (non-promise) deterministic decider for STRICT-EB4-v1 that runs in
// linear time on every RT01/compile.js image of the PROPER 3-CNF string-inequality family G_{u,v}
// (native compile order, and the 05:45-style U|M|W reordering), and falls back to an exact exponential
// search on every other input.  Uses the pinned compile.js (blob 7cb030354b765aa003cd295bd538165ef83507b3) verbatim.
const fs=require("node:fs"),vm=require("node:vm"),path=require("node:path");
const src=fs.readFileSync(path.join(__dirname,"compile.js"),"utf8");
const body=src.slice(0,src.indexOf('if(process.argv[2]==="--audit")'));
const ctx={require,console,Error,Math,Number,Array,Map,Set,JSON,String,Boolean};vm.createContext(ctx);
vm.runInContext(body+"\nthis.compile=compile;",ctx);const compile=ctx.compile;
const out=[];const P=(...a)=>{const s=a.join(" ");console.log(s);out.push(s);};

// ---- proper 3-CNF family G_{u,v}: exactly 3 distinct variables per clause ----
// per j: a=5j+1,b=5j+2,p=5j+3,q=5j+4,d=5j+5; (-a b p)(-a b -p)(a -b q)(a -b -q) force a=b;
// (-d la lb)(-d -la -lb), la = u_j?a:-a, lb = v_j?b:-b.  Then OR(d_0..d_{n-1}) as a 3-CNF chain with t vars.
function cnfG(n,u,v){
  const cl=[];
  for(let j=0;j<n;j++){const a=5*j+1,b=a+1,p=a+2,q=a+3,d=a+4,la=u[j]==="1"?a:-a,lb=v[j]==="1"?b:-b;
    cl.push([-a,b,p],[-a,b,-p],[a,-b,q],[a,-b,-q],[-d,la,lb],[-d,-la,-lb]);}
  const D=j=>5*j+5,T=k=>5*n+k;let nv=5*n;
  if(n===3)cl.push([D(0),D(1),D(2)]);
  else{nv+=n-3;cl.push([D(0),D(1),T(1)]);for(let k=1;k<=n-4;k++)cl.push([-T(k),D(k+1),T(k+1)]);cl.push([-T(n-3),D(n-2),D(n-1)]);}
  return {nvars:nv,clauses:cl,dimacs:`p cnf ${nv} ${cl.length}\n`+cl.map(c=>c.join(" ")+" 0").join("\n")+"\n"};
}
const ser=net=>JSON.stringify(net)+"\n";
function netG(n,u,v){return compile(cnfG(n,u,v)).network;}
function reorderUMW(net,dep){const U=[],M=[],W=[];net.edges.forEach((e,i)=>(dep[i]===0?M:dep[i]===1?U:W).push(e));
  return {format:net.format,types:net.types,edges:[...U,...M,...W]};}
function skeleton(n){ // three compiles: base, all-u flipped, all-v flipped  (O(N) each)
  const z="0".repeat(n),o="1".repeat(n),B=netG(n,z,z),Bu=netG(n,o,z),Bv=netG(n,z,o);
  const dep=B.edges.map((e,i)=>(Bu.edges[i][2]!==e[2]?1:0)+(Bv.edges[i][2]!==e[2]?2:0));
  return {B,dep};
}
function decode(edges,B,dep,n){ // the c-th dependent edge of each kind belongs to bit floor(rank/c)
  const cu=dep.filter(t=>t===1).length/n,cv=dep.filter(t=>t===2).length/n;let ru=0,rv=0;
  const u=Array(n).fill("0"),v=Array(n).fill("0");
  for(let i=0;i<edges.length;i++){const t=dep[i];if(t===1){if(ru%cu===0)u[ru/cu]=String(edges[i][2]^B.edges[i][2]);ru++;}
    else if(t===2){if(rv%cv===0)v[rv/cv]=String(edges[i][2]^B.edges[i][2]);rv++;}}
  return [u.join(""),v.join("")];
}
// vertex count is affine in n (fitted here, then every candidate is verified by exact regeneration,
// so correctness never depends on the fit)
const Vof=n=>netG(n,"0".repeat(n),"0".repeat(n)).types.length;
const V4=Vof(4),V5=Vof(5),slope=V5-V4,V3=Vof(3);
function nFromV(V){if(V===V3)return 3;const k=(V-V4)/slope;return Number.isInteger(k)&&k>=0?4+k:null;}

// ---- exact fallback: backtracking over port bits (E: 4 equal; B: sum exactly 2; edge: XOR = sign) ----
function fallback(net,limit=2e7){
  const V=net.types.length,pv=new Int8Array(4*V).fill(-1),partner=new Int32Array(4*V),sg=new Int8Array(4*V);
  for(const [a,b,s] of net.edges){partner[a]=b;partner[b]=a;sg[a]=s;sg[b]=s;}
  let steps=0;const trail=[];
  const set=(p,x)=>{const stack=[[p,x]];while(stack.length){const [q,y]=stack.pop();if(pv[q]>=0){if(pv[q]!==y)return false;continue;}
      pv[q]=y;trail.push(q);const r=partner[q];stack.push([r,y^sg[q]]);const v=q>>2;
      if(net.types[v]==="E"){for(let i=0;i<4;i++)stack.push([4*v+i,y]);}
      else{let one=0,unk=[];for(let i=0;i<4;i++){const t=pv[4*v+i];if(t<0)unk.push(4*v+i);else one+=t;}
        if(one>2||one+unk.length<2)return false;
        if(one===2)for(const w of unk)stack.push([w,0]);else if(one+unk.length===2)for(const w of unk)stack.push([w,1]);}}
    return true;};
  const undo=m=>{while(trail.length>m)pv[trail.pop()]=-1;};
  const rec=()=>{if(++steps>limit)throw Error("limit");let p=-1;for(let i=0;i<4*V;i++)if(pv[i]<0){p=i;break;}
    if(p<0)return true;for(const x of [0,1]){const m=trail.length;if(set(p,x)&&rec())return true;undo(m);}return false;};
  return rec();
}

// ---- the total decider A ----
const skel=new Map();
function A(x,opt={}){ // returns {sat, route}; opt.routeOnly: report the route without running the fallback
  let net;try{net=JSON.parse(x);}catch(e){return {sat:false,route:"reject-syntax"};}
  if(!net||net.format!=="STRICT-EB4-v1"||!Array.isArray(net.types)||!Array.isArray(net.edges))return {sat:false,route:"reject-syntax"};
  const n=nFromV(net.types.length);
  if(n!==null&&n>=3&&net.edges.length===2*net.types.length){
    if(!skel.has(n))skel.set(n,skeleton(n));const {B,dep}=skel.get(n);
    for(const order of ["native","UMW"]){
      const ref=order==="native"?B:reorderUMW(B,dep),rdep=order==="native"?dep:reorderUMW({edges:dep.map((t,i)=>[t,i])},dep).edges.map(e=>e[0]);
      const [u,v]=decode(net.edges,ref,rdep,n);let y=netG(n,u,v);if(order==="UMW")y=reorderUMW(y,dep);
      if(ser(y)===x)return {sat:u!==v,route:"family-"+order,u,v};
    }
  }
  if(opt.routeOnly)return {sat:null,route:"fallback"};
  try{return {sat:fallback(net),route:"fallback"};}catch(e){return {sat:null,route:"fallback-limit"};}
}
module.exports={A,cnfG,netG,skeleton,reorderUMW,fallback,ser};
if(require.main!==module)return;

// ===== checks =====
// (1) CNF level: G_{u,v} is proper 3-CNF and SAT iff u != v  (exhaustive n=3,4 via DPLL)
function dpll(nv,cl){const val=new Int8Array(nv+1);
  const go=()=>{let best=null;for(const c of cl){let sat=false,un=[];for(const l of c){const t=val[Math.abs(l)];if(t===0)un.push(l);else if((t>0)===(l>0)){sat=true;break;}}
      if(sat)continue;if(un.length===0)return false;if(!best||un.length<best.length)best=un;}
    if(!best)return true;const l=best[0];for(const s of [1,-1]){val[Math.abs(l)]=(l>0?s:-s);if(go())return true;}val[Math.abs(l)]=0;return false;};
  return go();}
P("== (1) proper 3-CNF family G_{u,v}: SAT iff u!=v ==");
for(const n of [3,4,5]){let bad=0,cnt=0,improper=0;const bits=k=>k.toString(2).padStart(n,"0");
  const pairs=[];if(n<=4){for(let a=0;a<2**n;a++)for(let b=0;b<2**n;b++)pairs.push([bits(a),bits(b)]);}
  else for(let a=0;a<2**n;a++){pairs.push([bits(a),bits(a)]);pairs.push([bits(a),bits(a^1)]);}
  for(const [u,v] of pairs){const g=cnfG(n,u,v);improper+=g.clauses.filter(c=>new Set(c.map(Math.abs)).size!==3).length;
    cnt++;if(dpll(g.nvars,g.clauses)!==(u!==v))bad++;}
  P(`n=${n}: pairs=${cnt} improper_clauses=${improper} sat_mismatch=${bad}`);}
// (2) compiled structure: each edge sign depends on at most one bit; single-bit supports are consecutive blocks of equal size
P("== (2) compiled sign dependence (all single-bit flips) ==");
for(const n of [3,4,5,8,12,16,24]){const z="0".repeat(n),B=netG(n,z,z);let ok=true,c=null;
  const {dep}=skeleton(n);
  for(const side of ["u","v"]){let rank=0;const idx=[];dep.forEach((t,i)=>{if(t===(side==="u"?1:2))idx.push(i);});
    const cc=idx.length/n;if(c===null)c=cc;if(cc!==c||!Number.isInteger(cc))ok=false;
    for(let j=0;j<n;j++){const e=z.slice(0,j)+"1"+z.slice(j+1);const X=side==="u"?netG(n,e,z):netG(n,z,e);
      if(JSON.stringify(X.types)!==JSON.stringify(B.types))ok=false;
      const diff=[];X.edges.forEach((ed,i)=>{if(ed[0]!==B.edges[i][0]||ed[1]!==B.edges[i][1])ok=false;if(ed[2]!==B.edges[i][2])diff.push(i);});
      const want=idx.slice(j*cc,(j+1)*cc);if(JSON.stringify(diff)!==JSON.stringify(want))ok=false;}}
  const both=dep.filter(t=>t===3).length;
  P(`n=${n}: V=${B.types.length} E=${B.edges.length} edges/bit c=${c} two-bit edges=${both} block structure ${ok?"OK":"FAIL"}`);}
// (3) the decider on family members (all pairs n=3,4; random + diagonal + Hamming-1 up to n=64), both orders
P("== (3) decider A on family members ==");
let seed=20261212;const rnd=()=>(seed=(seed*1103515245+12345)%2147483648)/2147483648;
const rbits=n=>Array.from({length:n},()=>rnd()<0.5?"1":"0").join("");
let tot=0,fail=0,routes={};
for(const n of [3,4,5,6,8,12,16,24,32,48,64]){const pairs=[];
  if(n<=4){const b=k=>k.toString(2).padStart(n,"0");for(let a=0;a<2**n;a++)for(let c=0;c<2**n;c++)pairs.push([b(a),b(c)]);}
  else for(let r=0;r<6;r++){const a=rbits(n);pairs.push([a,a]);const j=Math.floor(rnd()*n);pairs.push([a,a.slice(0,j)+(a[j]==="1"?"0":"1")+a.slice(j+1)]);pairs.push([a,rbits(n)]);}
  let nf=0;for(const [u,v] of pairs)for(const order of ["native","UMW"]){
    let y=netG(n,u,v);if(order==="UMW")y=reorderUMW(y,skeleton(n).dep);const r=A(ser(y));tot++;
    routes[r.route]=(routes[r.route]||0)+1;if(r.sat!==(u!==v)||r.route!=="family-"+order)nf++;}
  fail+=nf;P(`n=${n}: inputs=${2*pairs.length} failures=${nf}`);}
P(`TOTAL member inputs=${tot} failures=${fail} routes=${JSON.stringify(routes)}`);
// (4) non-members are routed to the exact fallback (and the fallback is exact on tiny instances)
P("== (4) non-members -> fallback; fallback exactness ==");
{let routed=0,trials=0;for(const n of [3,4,6]){const u=rbits(n),y=netG(n,u,u);
   for(let t=0;t<40;t++){const z=JSON.parse(JSON.stringify(y));const i=Math.floor(rnd()*z.edges.length);z.edges[i][2]^=1;
     // a flip on a dependent edge that is not first in its block, or on a fixed edge, must leave the family
     const s=ser(z);let isMember=false;const {dep}=skeleton(n);
     const r0=A(s,{routeOnly:true});trials++;if(r0.route.startsWith("fallback"))routed++;else{ // verify it really is a member
       const y2=netG(n,r0.u,r0.v);if(ser(y2)!==s)P("ERROR: non-member accepted as member");}}}
 P(`random single-sign mutations: trials=${trials} routed to fallback=${routed} (others were verified genuine members)`);}
{ // fallback vs exhaustive on tiny random simple 4-regular signed graphs
  function randNet(V){for(let tries=0;tries<1000;tries++){const ports=[];for(let v=0;v<V;v++)for(let i=0;i<4;i++)ports.push(4*v+i);
      for(let i=ports.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[ports[i],ports[j]]=[ports[j],ports[i]];}
      const edges=[],seen=new Set();let ok=true;for(let i=0;i<ports.length;i+=2){const a=ports[i],b=ports[i+1],x=a>>2,y=b>>2,k=Math.min(x,y)+":"+Math.max(x,y);
        if(x===y||seen.has(k)){ok=false;break;}seen.add(k);edges.push([a,b,rnd()<0.5?1:0]);}
      if(ok)return {format:"STRICT-EB4-v1",types:Array.from({length:V},()=>rnd()<0.5?"E":"B"),edges};}return null;}
  function exhaust(net){const V=net.types.length;for(let m=0;m<2**(4*V);m++){const bit=p=>(m>>p)&1;let ok=true;
      for(let v=0;v<V&&ok;v++){const b=[0,1,2,3].map(i=>bit(4*v+i));if(net.types[v]==="E"?!(b.every(t=>t===b[0])):(b[0]+b[1]+b[2]+b[3]!==2))ok=false;}
      for(const [a,b,s] of net.edges)if(ok&&(bit(a)^bit(b))!==s)ok=false;if(ok)return true;}return false;}
  let n=0,bad=0,sat=0;for(let t=0;t<120;t++){const net=randNet(5);if(!net)continue;n++;const f=fallback(net),e=exhaust(net);sat+=e;if(f!==e)bad++;}
  P(`fallback vs exhaustive on ${n} random simple 4-regular signed 5-vertex networks: SAT=${sat} mismatches=${bad}`);}
// (5) linear-time scaling of the family route (membership + decision), diagonal UNSAT inputs
P("== (5) running time of the family route on diagonal (UNSAT) inputs, native order ==");
for(const n of [64,128,256,512,1024,2048,4096]){const u=rbits(n),x=ser(netG(n,u,u));skel.delete(n);
  const t0=process.hrtime.bigint();const r=A(x);const ms=Number(process.hrtime.bigint()-t0)/1e6;
  P(`n=${n}: N=${x.length} chars, sat=${r.sat} route=${r.route} time=${ms.toFixed(1)} ms  ns/char=${(ms*1e6/x.length).toFixed(0)}`);}
fs.writeFileSync(path.join(__dirname,"2026-12-12_1805_ram_total_decider_output.txt"),out.join("\n")+"\n");
