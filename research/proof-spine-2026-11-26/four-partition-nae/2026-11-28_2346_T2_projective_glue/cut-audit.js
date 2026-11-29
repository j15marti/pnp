
function normalize(g){
 const n=g.types.length*4,par=new Uint8Array(n),pa=Int32Array.from({length:n},(_,i)=>i);
 let unions=0,findSteps=0;
 function find(x){let r=x,s=0;while(pa[r]!==r){s^=par[r];r=pa[r];findSteps++}return [r,s]}
 function join(a,b,s){unions++;let [x,i]=find(a),[y,j]=find(b);if(x===y){if((i^j)!==s)throw Error("unexpected signed contradiction");return}if(x>y)[x,y]=[y,x];pa[y]=x;par[y]=i^j^s}
 for(const [a,b,s]of g.edges)join(a,b,s);
 for(let i=0;i<g.types.length;i++)if(g.types[i]==="E")for(let j=1;j<4;j++)join(4*i,4*i+j,0);
 const ports=Array.from({length:n},(_,i)=>find(i)),rows=[],seen=new Set(),roots=[...new Set(ports.map(x=>x[0]))].sort((a,b)=>a-b),degree=new Map();
 for(let i=0;i<g.types.length;i++)if(g.types[i]==="B"){const p=ports.slice(4*i,4*i+4),k=p.map(([r,s])=>2*r+s).sort((a,b)=>a-b).join(","),q=p.map(([r,s])=>2*r+(1-s)).sort((a,b)=>a-b).join(",");if(seen.has(k)||seen.has(q))continue;seen.add(k);seen.add(q);rows.push({owner:i,p});for(const [r]of p)degree.set(r,(degree.get(r)||0)+1)}
 const pivots=new Map();
 for(const {owner,p}of rows){const v=p.find(([r])=>degree.get(r)===1);if(!v)throw Error("private pivot unavailable");pivots.set(v[0],{owner,p,s:v[1]})}
 const free=roots.filter(r=>!pivots.has(r)),idx=new Map(free.map((r,i)=>[r,i]));
 const forms=roots.map(r=>{
   const a=new Uint8Array(free.length);
   if(!pivots.has(r))a[idx.get(r)]=1;
   else {const {p,s}=pivots.get(r);for(const [t,z]of p)if(t!==r){let i=idx.get(t);if(i===undefined)throw Error("shared pivot");a[i]=(a[i]+(z===s?2:1))%3}}
   return a
 });
 return {forms,roots,free,ports,rows,pivots,ledger:{unions,findSteps,physicalOwners:g.types.filter(x=>x==="B").length,uniqueOwners:rows.length}}
}
const neg=a=>[a[1],a[0]],add=(a,b)=>[(a[0]&~(b[0]|b[1]))|(b[0]&~(a[0]|a[1]))|(a[1]&b[1]),(a[1]&~(b[0]|b[1]))|(b[1]&~(a[0]|a[1]))|(a[0]&b[0])];
const zero=a=>(a[0]|a[1])===0n,lb=a=>a&-a,key=a=>a[0].toString(16)+":"+a[1].toString(16);
const canonical=a=>((a[1]&lb(a[0]|a[1]))!==0n)?[neg(a),-1]:[a,1];
const pack=a=>{let p=0n,n=0n;for(let i=0;i<a.length;i++){if(a[i]===1)p|=1n<<BigInt(i);if(a[i]===2)n|=1n<<BigInt(i)}return [p,n]};
function reduce(a,e){const p=lb(e[0]|e[1]);if(((a[0]|a[1])&p)===0n)return a;return add(a,Boolean(a[0]&p)===Boolean(e[0]&p)?neg(e):e)}
function close(base,guard=null,cap=20,pairCap=1000000){
 let A=base.map(pack),steps=[],ledger={pairs:0,lookup:0,rowUpdates:0,rounds:0},status="UNKNOWN",reason="fixed point";
 if(guard){let [i,j,s]=guard,e=add(A[i],s===1?neg(A[j]):A[j]);if(!zero(e))A=A.map(a=>reduce(a,e))}
 while(true){
  ledger.rounds++;let bad=A.findIndex(zero);if(bad>=0){status="UNSAT";reason="required nonzero form is zero";return {status,reason,zero:bad,steps,ledger,A}}
  let M=new Map();
  for(let i=0;i<A.length;i++){let [v,s]=canonical(A[i]),k=key(v);if(!M.has(k))M.set(k,{v,i,s})}
  let P=[...M.values()],found=null;
  outer:for(let a=0;a<P.length;a++)for(let b=a+1;b<P.length;b++){
   if(ledger.pairs>=pairCap){reason="pair cap";break outer}ledger.pairs++;
   const x=P[a],y=P[b];
   for(const t of [1,-1]){let c=add(x.v,t===1?y.v:neg(y.v)),[u,cs]=canonical(c);ledger.lookup++;let z=M.get(key(u));if(!z)continue;
    const e=add(x.v,t===1?neg(y.v):y.v);if(zero(e))throw Error("distinct directions");
    found={i:x.i,si:x.s,j:y.i,sj:y.s,k:z.i,sk:z.s*cs,t,e};break outer
   }
  }
  if(!found){if(P.every(({v})=>{let x=v[0]|v[1];return (x&(x-1n))===0n})){status="SAT";reason="all projected forms singleton"}return {status,reason,steps,ledger,A,distinct:P.length}}
  if(steps.length>=cap){reason="admission cap";return {status,reason,steps,ledger,A,distinct:P.length}}
  const {e,...proof}=found;steps.push(proof);A=A.map(a=>{ledger.rowUpdates++;return reduce(a,e)})
 }
}
function check(base,guard,result){
 const A=base.map(a=>Uint8Array.from(a)),n=A[0].length;let ops=0;
 const mod=x=>(x%3+3)%3;
 function equation(i,si,j,sj){return Uint8Array.from(A[i],(x,k)=>mod(si*x+sj*A[j][k]))}
 function apply(e){let p=e.findIndex(x=>x!==0);if(p<0)return;for(const a of A){if(!a[p])continue;let f=mod(a[p]*e[p]);for(let k=0;k<n;k++){a[k]=mod(a[k]-f*e[k]);ops++}}}
 if(guard){const [i,j,s]=guard;apply(equation(i,1,j,-s))}
 for(const {i,si,j,sj,k,sk,t}of result.steps){
  if([i,j,k].some(x=>!A[x].some(Boolean)))throw Error("zero premise");
  let e=equation(i,si,j,t*sj);for(let l=0;l<n;l++){ops++;if(e[l]!==mod(sk*A[k][l]))throw Error("bad triple")}
  apply(equation(i,si,j,-t*sj))
 }
 if(result.status==="UNSAT"&&A[result.zero].some(Boolean))throw Error("bad zero certificate");
 if(result.status==="SAT"&&!A.every(a=>a.filter(Boolean).length===1))throw Error("bad singleton terminal");
 if(A.some((a,i)=>key(pack(a))!==key(result.A[i])))throw Error("projection replay disagreement");
 return {ops,A};
}
function nativeWitness(g,chart,A){const vals=A.map(a=>{let v=0;for(const x of a)v=(v+x)%3;if(!v)throw Error("zero spin");return v===1?0:1}),ix=new Map(chart.roots.map((r,i)=>[r,i])),p=chart.ports.map(([r,s])=>vals[ix.get(r)]^s);for(const [a,b,s]of g.edges)if((p[a]^p[b])!==s)throw Error("edge");for(let i=0;i<g.types.length;i++){let w=p.slice(4*i,4*i+4);if(g.types[i]==="B"?w.reduce((a,b)=>a+b,0)!==2:!w.every(x=>x===w[0]))throw Error("owner")}return {ports:p.length,word:p.join("")}}
function summary(r){const {A,...rest}=r;return rest}
function cnfPilot(src){const C=src.dimacs.trim().split("\n").slice(1).map(s=>s.split(/\s+/).map(Number).slice(0,-1)),n=src.nvars;let scans=0,nodes=0;function run(a){nodes++;if(nodes>5000)return null;while(true){let change=false;for(const c of C){scans++;if(c.some(l=>a[Math.abs(l)]===Math.sign(l)))continue;let u=c.filter(l=>a[Math.abs(l)]===0);if(!u.length)return false;if(u.length===1){a[Math.abs(u[0])]=Math.sign(u[0]);change=true}}if(!change)break}let count=new Int32Array(n+1);for(const c of C)if(!c.some(l=>a[Math.abs(l)]===Math.sign(l)))for(const l of c)if(!a[Math.abs(l)])count[Math.abs(l)]++;let v=0;for(let i=1;i<=n;i++)if(count[i]>count[v])v=i;if(!v)return true;for(const s of [1,-1]){let b=a.slice();b[v]=s;let r=run(b);if(r!==false)return r}return false}let r=run(new Int8Array(n+1));return {decision:r===null?"UNKNOWN":r?"SAT":"UNSAT",nodes,scans}}
function feedback(src){let C=src.dimacs.trim().split("\n").slice(1).map(s=>s.split(/\s+/).map(Number).slice(0,-1));function score(a){let bad=0,z=0;for(const c of C){let k=0,t=0;for(const l of c)if(a[Math.abs(l)]===(l>0?1:0)){k++;t+=Math.sign(l)}if(!k)bad++;else if(t%3===0)z++}return [bad,z]}function hill(v,mod){let a=new Uint8Array(src.nvars+1).fill(v),s=score(a),moves=[];for(let iter=0;iter<100;iter++){let best=null;for(let i=1;i<a.length;i++){a[i]^=1;let b=score(a);a[i]^=1;if(b[0]>=s[0])continue;if(!best||b[0]<best.b[0]||(b[0]===best.b[0]&&mod&&b[1]<best.b[1]))best={i,b}}if(!best)break;a[best.i]^=1;s=best.b;moves.push(best.i)}return {violations:s[0],moves}}return [0,1].map(v=>({v,table:hill(v,false),residue:hill(v,true)}))}
function experiment(compile,sha,corpus,registry){
 const out={model:"STRICT-EB4-v1",guard:"EMPTY",residual:"ROOT",pins:{compiler:"21b9d53fb8166c819b24e708656c742cd3c24f10",corpus:"e315349cd6c1fe3fa696504859f28312f6aab69a",registry:"0c14cdc57925788cf7a451dcd5aa171dce860f2c"},roots:[],controls:[]};
 for(const alias of ["JOINT-24","RANDOM-3CNF-40"]){
  let src=corpus.instances.find(x=>x.id===alias),reg=registry.instances.find(x=>x.alias==="EB-"+alias),g=compile(src).network,raw=JSON.stringify(g)+"\n";
  if(sha(raw)!==reg.sha256||8*raw.length!==reg.N_bits||sha(src.dimacs)!==reg.source_cnf.sha256||8*src.dimacs.length!==reg.source_cnf.N_bits)throw Error("auth");
  let chart=normalize(g),base=chart.forms,rr=close(base),checkRoot=check(base,null,rr);
  let ixs=new Map(chart.roots.map((r,i)=>[r,i])),count=new Map();
  for(const f of base){let a=[];for(let i=0;i<f.length;i++)if(f[i])a.push(i);if(a.length!==3)continue;for(let i=0;i<3;i++)for(let j=i+1;j<3;j++){let k=a[i]+":"+a[j];count.set(k,(count.get(k)||0)+1)}}
  let pairs=[...count].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).slice(0,8).map(([k])=>k.split(":").map(Number).map(i=>ixs.get(chart.free[i])));
  let guards=[];
  for(const [i,j]of pairs){let arms=[];for(const s of [1,-1]){let r=close(base,[i,j,s],8,300000),c=check(base,[i,j,s],r);arms.push({s,...summary(r),checkOps:c.ops})}guards.push({i,j,rootPorts:[chart.roots[i],chart.roots[j]],arms})}
  let item={alias:reg.alias,instance_id:reg.instance_id,short_id:reg.short_id,N:reg.N_bits,hash:reg.sha256,cnf:reg.source_cnf,guard:"EMPTY",residual:"ROOT",roots:chart.roots,free:chart.free,sourceOwners:chart.rows.map(r=>r.owner),normalization:chart.ledger,root:{...summary(rr),checkOps:checkRoot.ops},guards,companion:cnfPilot(src),feedback:feedback(src)};
  if(rr.status==="SAT")item.witness=nativeWitness(g,chart,checkRoot.A);
  item.certSHA256=sha(JSON.stringify({root:item.root,guards:item.guards,roots:item.roots,free:item.free})+"\n");
  out.roots.push(item)
 }
 // Matched native SAT/UNSAT controls: repeated identical literals with either sign.
 for(const k of [1,2,4,8,16]){
  for(const sat of [true,false]){
   let clauses=Array.from({length:k},(_,i)=>[i+1,i+1,i+1]);if(!sat)clauses.push([-1,-1,-1]);
   let src={nvars:k,dimacs:"p cnf "+k+" "+clauses.length+"\n"+clauses.map(c=>c.join(" ")+" 0\n").join("")},g=compile(src).network,raw=JSON.stringify(g)+"\n";
   try{let chart=normalize(g),r=close(chart.forms),c=check(chart.forms,null,r),w=r.status==="SAT"?nativeWitness(g,chart,c.A):null;out.controls.push({k,expected:sat?"SAT":"UNSAT",hash:sha(raw),N:8*raw.length,vertices:g.types.length,decision:r.status,steps:r.steps.length,pairs:r.ledger.pairs,checkOps:c.ops,witnessPorts:w?.ports??0})}catch(e){out.controls.push({k,expected:sat?"SAT":"UNSAT",hash:sha(raw),N:8*raw.length,decision:"UNKNOWN",reason:String(e)})}
  }
 }
 return out
}


function cutAudit(compile,sha,corpus,data){
 const R=data[0],g=compile(corpus.instances.find(x=>x.id==="JOINT-24")).network,raw=JSON.stringify(g)+"\n";
 if(sha(raw)!==R.hash||raw.length*8!==R.N)throw Error("auth");
 const C=normalize(g),A=C.forms.map(pack),dim=C.free.length,rel=R.independent[0],h=add(A[rel.i],rel.s===1?neg(A[rel.j]):A[rel.j]),ledger={insertions:0,pivotReductions:0,membershipTests:0};
 function remainder(a,B){while(!zero(a)){let p=lb(a[0]|a[1]),b=B.get(p);if(!b)return a;ledger.pivotReductions++;a=reduce(a,b)}return a}
 function insert(B,a){ledger.insertions++;let b=remainder(a,B);if(!zero(b))B.set(lb(b[0]|b[1]),b)}
 function extend(B,C){let R=new Map(B);for(const a of C.values())insert(R,a);return R}
 function build(A,l,r){if(r-l===1){let B=new Map();insert(B,A[l]);return {l,r,B}}let k=(l+r)>>1,L=build(A,l,k),R=build(A,k,r);return {l,r,B:extend(L.B,R.B),L,R}}
 function traverse(A,h){let T=build(A,0,A.length),cuts=[],total=T.B.size;
   function visit(t,O){if(t!==T){let inside=0,outside=0;if(h){ledger.membershipTests+=2;inside=Number(zero(remainder(h,t.B)));outside=Number(zero(remainder(h,O)))}cuts.push({l:t.l,r:t.r,before:t.B.size+O.size-total,inside,outside})}if(t.L){visit(t.L,extend(O,t.R.B));visit(t.R,extend(O,t.L.B))}}
   visit(T,new Map());return {total,cuts}}
 let before=traverse(A,h),after=traverse(A.map(a=>reduce(a,h)),null);
 if(before.total!==dim||after.total!==dim-1)throw Error("dimension");
 let changes={"-1":0,"0":0,"1":0},w0=0,w1=0;
 for(let i=0;i<before.cuts.length;i++){let a=before.cuts[i],b=after.cuts[i];if(a.l!==b.l||a.r!==b.r)throw Error("cut mismatch");let delta=a.before-b.before;if(delta!==a.inside+a.outside-1)throw Error("cut rank identity");changes[delta]++;w0=Math.max(w0,a.before);w1=Math.max(w1,b.before)}
 return {instance:R.instance_id,N:R.N,source:R.hash,parent:R.certSHA256,guard:"EMPTY",residual:"ROOT",affectedPorts:rel.ports,hierarchy:"balanced binary tree in increasing original port-root order; one leaf per nonzero form",cuts:before.cuts.length,maxBefore:w0,maxAfter:w1,changes,ledger};
}

const fs=require("node:fs"),crypto=require("node:crypto");
const compiler=fs.readFileSync(process.argv[2],"utf8"),compile=Function(compiler.slice(compiler.indexOf("function compile("),compiler.indexOf("function auditLocal("))+";return compile")(),sha=s=>crypto.createHash("sha256").update(s,"ascii").digest("hex");
console.log(JSON.stringify(cutAudit(compile,sha,JSON.parse(fs.readFileSync(process.argv[3],"utf8")),JSON.parse(fs.readFileSync(process.argv[4],"utf8"))),null,2));
