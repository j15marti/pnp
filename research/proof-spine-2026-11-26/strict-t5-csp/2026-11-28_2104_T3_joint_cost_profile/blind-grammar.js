function sha(s){let H=[],K=[];for(let p=2;K.length<64;p++){let ok=true;for(let j=2;j*j<=p;j++)if(p%j===0){ok=false;break}if(ok){if(H.length<8)H.push((Math.sqrt(p)%1*4294967296)|0);K.push((Math.cbrt(p)%1*4294967296)|0)}}const ro=(x,n)=>(x>>>n)|(x<<(32-n));let n=s.length,buf=new Uint8Array(Math.ceil((n+9)/64)*64);for(let i=0;i<n;i++)buf[i]=s.charCodeAt(i);buf[n]=128;for(let i=0;i<8;i++)buf[buf.length-1-i]=Math.floor(n*8/256**i)%256;let w=new Int32Array(64);for(let o=0;o<buf.length;o+=64){for(let i=0;i<16;i++)w[i]=(buf[o+4*i]<<24)|(buf[o+4*i+1]<<16)|(buf[o+4*i+2]<<8)|buf[o+4*i+3];for(let i=16;i<64;i++){let a=w[i-15],b=w[i-2];w[i]=(w[i-16]+(ro(a,7)^ro(a,18)^(a>>>3))+w[i-7]+(ro(b,17)^ro(b,19)^(b>>>10)))|0}let [a,b,c,d,e,f,g,h]=H;for(let i=0;i<64;i++){let t=(h+(ro(e,6)^ro(e,11)^ro(e,25))+((e&f)^(~e&g))+K[i]+w[i])|0,u=((ro(a,2)^ro(a,13)^ro(a,22))+((a&b)^(a&c)^(b&c)))|0;h=g;g=f;f=e;e=(d+t)|0;d=c;c=b;b=a;a=(t+u)|0}H=[a,b,c,d,e,f,g,h].map((x,i)=>(x+H[i])|0)}return H.map(x=>(x>>>0).toString(16).padStart(8,"0")).join("")}

function compile(instance){
 const lines=instance.dimacs.trimEnd().split("\n"),h=lines.shift().split(" ").map((s,i)=>i>=2?Number(s):s);
 if(h[0]!=="p"||h[1]!=="cnf"||h[2]!==instance.nvars||h[3]!==lines.length)throw Error("header");
 const n=instance.nvars,F=[],parents=[];let next=n;
 const add=(a,id)=>{F.push(a);parents.push(id)};
 lines.forEach((line,i)=>{const a=line.split(/\s+/).map(Number);if(a.pop()!==0||a.some(l=>!Number.isInteger(l)||!l||Math.abs(l)>n))throw Error("bad clause");const id=i+1;if(a.length===0){let v=++next;add([v,v,v],id);add([-v,-v,-v],id)}else if(a.length<=3){while(a.length<3)a.push(a[a.length-1]);add(a,id)}else{let prev=++next;add([a[0],a[1],prev],id);for(let j=2;j<a.length-2;j++){let t=++next;add([-prev,a[j],t],id);prev=t}add([-prev,a[a.length-2],a[a.length-1]],id)}});
 const types=[],used=[],edges=[],groups=new Map(),reps={},owners=[];
 const V=(t,owner)=>{types.push(t);used.push(0);owners.push(owner);return types.length-1};
 const P=v=>{if(used[v]>=4)throw Error("port overflow");return 4*v+used[v]++};
 const E=(a,b,s=0)=>edges.push([a,b,s]);
 const wire=(a,b,s)=>{const v=Array.from({length:5},()=>V("E",["wire",a,b]));for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)if(i!==0||j!==1)E(P(v[i]),P(v[j]));E(a,P(v[0]),s);E(b,P(v[1]),0)};
 const occ=(id,s,p)=>{if(!groups.has(id))groups.set(id,[]);groups.get(id).push([p,s])};
 F.forEach(([a,b,c],i)=>{const L=x=>["x"+Math.abs(x),Number(x<0)],z="z"+i,T=[[L(a),L(b),[z,0]],[[z,1],L(c),["f",0]]];for(let j=0;j<2;j++)for(let k=0;k<2;k++){let v=V("B",["clause",parents[i],i,j,k]);for(const [id,s] of T[j])occ(id,s,P(v));occ("w"+i+"_"+j,0,P(v))}});
 for(const [id,O] of groups){if(O.length%2||O.length<2)throw Error("occurrence parity");reps[id]=O[0];if(O.length===2){wire(O[0][0],O[1][0],O[0][1]^O[1][1]);continue}const a=Array.from({length:(O.length-2)/2},()=>V("E",["carrier",id]));for(let i=1;i<a.length;i++)wire(P(a[i-1]),P(a[i]),0);let k=0;for(const v of a)while(used[v]<4){const [p,s]=O[k++];wire(P(v),p,s)}if(k!==O.length)throw Error("fanout")}
 const seen=new Set(),ports=new Set();for(const [a,b,s] of edges){let u=Math.floor(a/4),v=Math.floor(b/4),key=Math.min(u,v)+":"+Math.max(u,v);if(u===v||seen.has(key)||ports.has(a)||ports.has(b)||![0,1].includes(s))throw Error("not simple signed 4-regular");seen.add(key);ports.add(a);ports.add(b)}
 if(used.some(x=>x!==4)||ports.size!==4*types.length)throw Error("degree");
 const network={format:"STRICT-EB4-v1",types,edges};
 return {network,source_map:{original_n:n,ternary_clauses:F,original_clause_ids:parents,representative_ports:reps,vertex_provenance:owners}};
}
function normalize(g){const n=4*g.types.length,adj=Array.from({length:n},()=>[]);let edgeVisits=0;const add=(a,b,s)=>{adj[a].push([b,s]);adj[b].push([a,s])};for(const [a,b,s] of g.edges)add(a,b,s);for(let v=0;v<g.types.length;v++)if(g.types[v]==="E")for(let k=1;k<4;k++)add(4*v,4*v+k,0);const rep=new Int32Array(n).fill(-1),sign=new Uint8Array(n);for(let p=0;p<n;p++)if(rep[p]<0){rep[p]=p;let Q=[p];for(let i=0;i<Q.length;i++){let a=Q[i];for(const [b,s] of adj[a]){edgeVisits++;let z=sign[a]^s;if(rep[b]<0){rep[b]=p;sign[b]=z;Q.push(b)}else if(rep[b]!==p||sign[b]!==z)throw Error("signed conflict")}}}let factors=[],seen=new Set(),wordTests=0;for(let v=0;v<g.types.length;v++)if(g.types[v]==="B"){let ps=[0,1,2,3].map(j=>4*v+j),vs=[...new Set(ps.map(p=>rep[p]))].sort((a,b)=>a-b),rows=[];for(let w=0;w<2**vs.length;w++){wordTests++;if(ps.reduce((a,p)=>a+(((w>>vs.indexOf(rep[p]))&1)^sign[p]),0)===2)rows.push(w)}let key=JSON.stringify([vs,rows]);if(!seen.has(key)){seen.add(key);factors.push({vs,rows})}}return {factors,rep:[...rep],sign:[...sign],edgeVisits,wordTests}}

function project(factors){let fs=factors.slice(),trace=[],tests=0,checks=0;while(true){let idx=new Map();for(let i=0;i<fs.length;i++)for(const v of fs[i].vs){checks++;if(!idx.has(v))idx.set(v,[]);idx.get(v).push(i)}let chosen;for(let [v,ids] of [...idx].sort((a,b)=>a[0]-b[0]))if(ids.length<=2){const scope=[...new Set(ids.flatMap(i=>fs[i].vs))].sort((a,b)=>a-b);if(scope.length<=10){chosen={v,ids,scope};break}}if(!chosen)break;let {v,ids,scope}=chosen,vs=scope.filter(x=>x!==v),parents=ids.map(i=>fs[i]),rows=[],ext=[];for(let w=0;w<2**vs.length;w++){let lift=-1;for(let b=0;b<2;b++){tests++;if(parents.every(f=>f.rows.includes(f.vs.reduce((a,x,j)=>a|((x===v?b:(w>>vs.indexOf(x))&1)<<j),0)))){lift=b;break}}if(lift>=0){rows.push(w);ext.push(lift)}}trace.push({v,vs,rows,ext});fs=fs.filter((_,i)=>!ids.includes(i));if(rows.length!==2**vs.length)fs.push({vs,rows});}return {fs,trace,tests,checks}}



function grammar({sha,compile,normalize},reg,corp){
 const R=JSON.parse(reg),C=JSON.parse(corp);
 function sourceOnly(net){
  const n=normalize(net),rep=n.rep,sgn=n.sign;let groups=new Map(),occ=new Map(),vis=0;
  // Early exact local support closure, before grammar selection.
  const dom=new Map();for(let f of n.factors)for(let v of f.vs)dom.set(v,3);let changed=true,earlyVisits=0;
  while(changed){changed=false;for(let f of n.factors){let words=f.rows.filter(w=>{earlyVisits++;return f.vs.every((v,j)=>dom.get(v)&(1<<((w>>j)&1)))});if(!words.length)return {status:"UNSAT-EARLY",earlyVisits};for(let j=0;j<f.vs.length;j++){let v=f.vs[j],s=0;for(let w of words)s|=1<<((w>>j)&1);if(s!==dom.get(v)){dom.set(v,s);changed=true}}}}
  const forced=[...dom].filter(([v,d])=>d!==3);if(forced.length)return {status:"REFUSE-FORCED",forced,earlyVisits}; // do not silently lose forces
  let parity=new Map(),xorOps=0,vars=[...dom.keys()].sort((a,b)=>a-b),index=new Map(vars.map((v,i)=>[v,i]));
  for(let v=0;v<net.types.length;v++)if(net.types[v]==="B"){
   let terms=Array.from({length:4},(_,j)=>({r:rep[4*v+j],s:sgn[4*v+j],p:4*v+j})),key=terms.map(t=>[t.r,t.s]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(x=>x.join(":")).join(",");
   if(!groups.has(key))groups.set(key,{terms,vertices:[]});groups.get(key).vertices.push(v);vis+=4;
   let a=0n,b=0;for(let t of terms){a^=1n<<BigInt(index.get(t.r));b^=t.s}while(a){let i=a.toString(2).length-1;if(!parity.has(i)){parity.set(i,[a,b]);break}let [u,c]=parity.get(i);a^=u;b^=c;xorOps++}if(!a&&b)throw Error("parity contradiction");
  }
  let G=[...groups.values()];if(G.some(g=>g.vertices.length!==2)||G.length%2)return {status:"REFUSE-DUPLICATION",earlyVisits};
  for(let i=0;i<G.length;i++)for(let t of G[i].terms){if(!occ.has(t.r))occ.set(t.r,[]);occ.get(t.r).push({i,t})}
  let m=G.length/2,candidates=[...occ].filter(([r,o])=>o.length===m&&new Set(o.map(x=>x.i)).size===m).map(([r])=>r).sort((a,b)=>a-b);let attempts=0,matchingVisits=0;
  for(let anchor of candidates){attempts++;let B=new Set(occ.get(anchor).map(x=>x.i)),A=G.map((_,i)=>i).filter(i=>!B.has(i)),slack=G.map(g=>g.terms.filter(t=>occ.get(t.r).length===1&&t.r!==anchor).sort((a,b)=>a.r-b.r||a.p-b.p)[0]);
   if(slack.some(s=>!s))continue;let E=new Map();
   for(let i of A){let adj=[];for(let t of G[i].terms){let o=occ.get(t.r);if(o.length!==2||t.r===anchor)continue;let z=o.find(x=>x.i!==i);if(z&&B.has(z.i)&&z.t.s!==t.s)adj.push({j:z.i,z1:t,z2:z.t})}adj.sort((a,b)=>a.j-b.j||a.z1.r-b.z1.r);E.set(i,adj)}
   let match=new Map();function aug(i,seen){for(let e of E.get(i)){matchingVisits++;if(seen.has(e.j))continue;seen.add(e.j);if(!match.has(e.j)||aug(match.get(e.j).i,seen)){match.set(e.j,{i,e});return true}}return false}
   if(!A.every(i=>aug(i,new Set())))continue;
   let internal=new Set(),rows=[];
   for(let [j,{i,e}] of [...match].sort((a,b)=>a[1].i-b[1].i)){let u=slack[i],v=slack[j],a=G[j].terms.find(t=>t.r===anchor);for(let r of [u.r,v.r,e.z1.r]){if(internal.has(r))throw Error("private overlap");internal.add(r)}let input=G[i].terms.filter(t=>t.p!==u.p&&t.p!==e.z1.p).concat(G[j].terms.filter(t=>t.p!==v.p&&t.p!==e.z2.p&&t.p!==a.p));if(input.length!==3)throw Error("arity");
    rows.push({first:G[i].vertices,second:G[j].vertices,anchor:a,z:e.z1,u,v,input,clause:input.map(t=>[t.r,t.s^a.s])})}
   if(rows.some(r=>r.input.some(t=>internal.has(t.r)||t.r===anchor)))throw Error("internal escaped");
   const ext=[...new Set(rows.flatMap(r=>r.input.map(t=>t.r)))].sort((a,b)=>a-b);
   return {status:"ADMITTED",anchor,rows,ext,internal:[...internal].sort((a,b)=>a-b),earlyVisits,forced,parityRank:parity.size,xorOps,attempts,matchingVisits,vis,graphVisits:n.edgeVisits,norm:n};
  }
  return {status:"REFUSE-PAIRING",earlyVisits,attempts,matchingVisits,parityRank:parity.size,xorOps};
 }
 function solve(rows,ext,cap=2000000){
  let idx=new Map(ext.map((r,i)=>[r,i])),C=rows.map(row=>row.clause.map(([v,s])=>[idx.get(v),1^s])),nodes=0,vis=0;
  function up(a,rev=false){let changed=true;while(changed){changed=false;for(let i=0;i<C.length;i++){let c=C[rev?C.length-1-i:i],sat=false,free=new Map();for(let [v,b] of c){vis++;if(a[v]===b)sat=true;else if(a[v]<0){if(free.has(v)&&free.get(v)!==b)sat=true;free.set(v,b)}}if(sat)continue;if(free.size===0)return false;if(free.size===1){let [v,b]=free.entries().next().value;a[v]=b;changed=true}}}return true}
  function rec(a){if(++nodes>10000||vis>cap)return {status:"UNKNOWN"};if(!up(a))return {status:"UNSAT",proof:null};let v=a.indexOf(-1);if(v<0)return {status:"SAT",word:a};let l=rec(a.map((b,j)=>j===v?0:b));if(l.status!=="UNSAT")return l;let r=rec(a.map((b,j)=>j===v?1:b));return r.status==="UNSAT"?{status:"UNSAT",proof:[ext[v],l.proof,r.proof]}:r}
  const ans=rec(ext.map(()=>-1)),discovery=vis;vis=0;let replayNodes=0;
  function replay(t,a){replayNodes++;if(!up(a,true))return true;if(t===null)return false;let v=idx.get(t[0]);if(a[v]>=0)return replay(t[1+a[v]],a);return replay(t[1],a.map((b,j)=>j===v?0:b))&&replay(t[2],a.map((b,j)=>j===v?1:b))}
  let verified=ans.status==="UNSAT"?replay(ans.proof,ext.map(()=>-1)):null;return {...ans,nodes,discovery,replayNodes,replayVisits:vis,verified}
 }
 function run(ins,entry){
  const g=compile(ins),net=g.network,raw=JSON.stringify(net)+"\n",hash=sha(raw),N=raw.length*8,map=sha(JSON.stringify(g.source_map)+"\n"),cnf=sha(ins.dimacs);
  if(entry&&(hash!==entry.sha256||N!==entry.N_bits||map!==entry.source_map_sha256||cnf!==entry.source_cnf.sha256))throw Error("auth");
  const gr=sourceOnly(net);if(gr.status!=="ADMITTED")return {id:ins.id,hash,N,map,cnf,...gr};const s=solve(gr.rows,gr.ext);
  let witnessHash=null;if(s.status==="SAT"){let a=new Map(gr.ext.map((v,i)=>[v,s.word[i]]));a.set(gr.anchor,0);for(let r of gr.rows){let f=r.anchor.s,[x,y,c]=r.input.map(t=>a.get(t.r)^t.s),hit=false;for(let z=0;z<2&&!hit;z++)for(let u=0;u<2&&!hit;u++)for(let v=0;v<2&&!hit;v++)if(x+y+z+u===2&&1-z+c+f+v===2){a.set(r.z.r,z^r.z.s);a.set(r.u.r,u^r.u.s);a.set(r.v.r,v^r.v.s);hit=true}if(!hit)throw Error("lift")};let bits=gr.norm.rep.map((r,i)=>(a.get(r)??0)^gr.norm.sign[i]);s.verified=net.edges.every(([u,v,b])=>(bits[u]^bits[v])===b)&&net.types.every((t,i)=>{let q=bits.slice(4*i,4*i+4);return t==="E"?q.every(b=>b===q[0]):q.reduce((a,b)=>a+b,0)===2});if(!s.verified)throw Error("witness");witnessHash=sha(bits.join(""))}
  // Only now compare to compiler provenance; never used for grammar selection.
  let pairAgreement=0,tagAgreement=0,zAgreement=0;
  for(let r of gr.rows){let i=Math.floor(r.first[0]/4);if(r.first.every(v=>Math.floor(v/4)===i&&v%4<2)&&r.second.every(v=>Math.floor(v/4)===i&&v%4>=2)){pairAgreement++;if(r.u.r===gr.norm.rep[16*i+3]&&r.v.r===gr.norm.rep[16*i+11]&&r.u.s===gr.norm.sign[16*i+3]&&r.v.s===gr.norm.sign[16*i+11])tagAgreement++;if(r.z.r===gr.norm.rep[16*i+2])zAgreement++}}
  const {norm,...fields}=gr;
  return {id:ins.id,hash,N,map,cnf,grammarHash:sha(JSON.stringify(fields)+"\n"),...fields,decision:s,witnessHash,pairAgreement,tagAgreement,zAgreement}
 }
 let out=[];for(let id of ["JOINT-24","RANDOM-3CNF-40"])out.push(run(C.instances.find(x=>x.id===id),R.instances.find(x=>x.alias==="EB-"+id)));
 for(let n of [3,6,9]){let c=Array.from({length:n/3},(_,i)=>`${3*i+1} ${3*i+2} ${3*i+3} 0`);out.push(run({id:"SAT-"+n,nvars:n,dimacs:`p cnf ${n} ${c.length}\n${c.join("\n")}\n`},null));c=c.concat(Array.from({length:7},(_,w)=>[1,2,3].map((v,i)=>((w+1)>>i)&1?-v:v).join(" ")+" 0"));out.push(run({id:"NO-"+n,nvars:n,dimacs:`p cnf ${n} ${c.length}\n${c.join("\n")}\n`},null))}
 return out;
}
const fs=require('node:fs');console.log(JSON.stringify(grammar({sha,compile,normalize},...process.argv.slice(2,4).map(p=>fs.readFileSync(p,'utf8'))),null,2));
