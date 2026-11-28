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



const bit=i=>1n<<BigInt(i);
function run(I,reg,rawParent){
 const G=compile(I), id=sha(JSON.stringify(G.network)+"\n"),N=8*(JSON.stringify(G.network)+"\n").length,cnf=sha(I.dimacs),map=sha(JSON.stringify(G.source_map)+"\n");
 if(reg&&(id!==reg.sha256||N!==reg.N_bits||cnf!==reg.source_cnf.sha256||map!==reg.source_map_sha256))throw Error("auth");
 const norm=normalize(G.network),P=project(norm.factors), F=P.fs, vs=[...new Set(F.flatMap(f=>f.vs))].sort((a,b)=>a-b), n=vs.length, idx=new Map(vs.map((v,i)=>[v,i]));
 const chartHash=sha(JSON.stringify(F)+"\n"),mapHash=sha(JSON.stringify([norm.rep,norm.sign,P.trace])+"\n");
 const gauge=idx.get(norm.rep[10]),gval=norm.sign[10], guard=gauge===undefined?[]:[[gauge,gval]];
 const fullID="STRICT-EB4-v1:sha256:"+id, guardHash=sha(JSON.stringify([[10,0]])+"\n"),guardID="GUARD-v1:sha256:"+sha(JSON.stringify(["PNP-GUARD-v1",fullID,"EB-PORT-PINS-v1",guardHash])+"\n");
 const residualID="RESIDUAL-v1:sha256:"+sha(JSON.stringify(["PNP-RESIDUAL-v1",fullID,guardID,"T3-EXACT-REGIONAL-TABLES-v1",chartHash,mapHash])+"\n");
 const original=F.map(f=>({vs:f.vs.map(v=>idx.get(v)),rows:f.rows.slice()}));
 const counters=()=>({visits:0,queue:0,rankOps:0,walshOps:0,demandOps:0,probes:0,nodes:0,skips:0});
 const CAP=3500000; function step(s){if(s.visits>=CAP)throw Error("CAP");s.visits++}
 function make(mask){let fs=original.slice();for(const [k,m] of mask){let [a,b]=k.split(",").map(Number);fs.push({vs:[a,b],rows:[0,1,2,3].filter(w=>m&(1<<w))})}return fs}
 function add(mask,a,b,w){let k=a+","+b;mask.set(k,(mask.get(k)??15)&~(1<<w))}
 function gac(fs,pins,s,rev=false){let d=new Uint8Array(n).fill(3);for(const [v,b] of pins){d[v]&=1<<b;if(!d[v])return null}
   let adj=Array.from({length:n},()=>[]);fs.forEach((f,i)=>f.vs.forEach(v=>adj[v].push(i)));
   let Q=Array.from({length:fs.length},(_,i)=>rev?fs.length-i-1:i),queued=new Uint8Array(fs.length).fill(1);
   for(let pos=0;pos<Q.length;pos++){let i=Q[pos];queued[i]=0;s.queue++;let f=fs[i],a=new Uint8Array(f.vs.length),hit=false;
     for(const w of f.rows){step(s);if(f.vs.every((v,j)=>d[v]&(1<<((w>>j)&1)))){hit=true;for(let j=0;j<f.vs.length;j++)a[j]|=1<<((w>>j)&1)}}
     if(!hit)return null;for(let j=0;j<f.vs.length;j++){let v=f.vs[j],z=d[v]&a[j];if(z!==d[v]){d[v]=z;for(const t of adj[v])if(!queued[t]){queued[t]=1;Q.push(t)}}}
   }return d}
 function rb(){return Array(n).fill(0n)}
 function insert(B,x,s){for(let i=n-1;i>=0&&x;i--)if(x&bit(i)){s.rankOps++;if(B[i])x^=B[i];else{B[i]=x;return 1}}return 0}
 function rank(xs,s){let B=rb(),r=0;for(const x of xs)r+=insert(B,x,s);return r}
 function diag(fs,d,s){if(!d)return {terminal:"GAC"};
   // Exact root domain filtering, local affine hull and implication SCC consequences.
   let eq=Array(n).fill(null),inconsistent=false;
   function equation(x,c){for(let i=n-1;i>=0&&x;i--)if(x&bit(i)){s.rankOps++;if(eq[i]){x^=eq[i][0];c^=eq[i][1]}else{eq[i]=[x,c];return}}if(c)inconsistent=true}
   for(let i=0;i<n;i++)if(d[i]!==3)equation(bit(i),Number(d[i]===2));
   let filtered=fs.map(f=>({...f,rows:f.rows.filter(w=>{step(s);return f.vs.every((v,j)=>d[v]&(1<<((w>>j)&1)))})}));
   let adj=Array.from({length:2*n},()=>[]);for(const f of filtered)if(f.vs.length===2){let [a,b]=f.vs;for(let w=0;w<4;w++)if(!f.rows.includes(w)){let x=2*a+(w&1),y=2*b+(w>>1);adj[x].push(y^1);adj[y].push(x^1)}}
   let reach=adj.map((_,i)=>{let seen=new Set([i]),Q=[i];for(let j=0;j<Q.length;j++)for(const k of adj[Q[j]]){s.rankOps++;if(!seen.has(k)){seen.add(k);Q.push(k)}}return seen});
   for(let i=0;i<n;i++){if(reach[2*i].has(2*i+1)&&reach[2*i+1].has(2*i))return {terminal:"SCC"};for(let j=i+1;j<n;j++)for(let b=0;b<2;b++)if(reach[2*i].has(2*j+b)&&reach[2*j+b].has(2*i))equation(bit(i)^bit(j),b)}
   // Local affine hull, enumerating masks only over admitted bounded local scopes.
   for(const f of filtered){if(!f.rows.length)return {terminal:"GAC"};let w0=f.rows[0];for(let m=1;m<2**f.vs.length;m++){let parity=w=>{let z=w&m,p=0;while(z){p^=1;z&=z-1}return p};let c=parity(w0);if(f.rows.every(w=>{s.walshOps++;return parity(w)===c})){let x=0n;f.vs.forEach((v,j)=>{if(m&(1<<j))x^=bit(v)});equation(x,c)}}}
   if(inconsistent)return {terminal:"AFFINE"};
   // Parameterize common affine hull in original index space; free bits keep original labels.
   let forms=Array(n),offs=Array(n).fill(0);for(let i=0;i<n;i++){if(!eq[i])forms[i]=bit(i);else{forms[i]=0n;offs[i]=eq[i][1];for(let j=0;j<i;j++)if(eq[i][0]&bit(j)){forms[i]^=forms[j];offs[i]^=offs[j]}}}
   let ar=eq.filter(Boolean).length,r=n-ar;
   function masks(f){let A=Array(2**f.vs.length).fill(0);for(let w of f.rows)A[w]=1;for(let h=1;h<A.length;h*=2)for(let i=0;i<A.length;i+=2*h)for(let j=i;j<i+h;j++){let a=A[j],b=A[j+h];A[j]=a+b;A[j+h]=a-b;s.walshOps++}
     let M=new Map();for(let k=0;k<A.length;k++)if(A[k]){let z=0n,c=0;f.vs.forEach((v,j)=>{if(k&(1<<j)){z^=forms[v];c^=offs[v]}});M.set(z,(M.get(z)??0)+(c?-A[k]:A[k]))}return [...M].filter(([z,a])=>z&&a).map(([z])=>z)}
   const spaces=filtered.map(masks), total=rank(spaces.flat(),s), local=spaces.reduce((a,x)=>a+rank(x,s),0);
   // fixed original factor order followed by fused masks in admission order; no monotonic cut claim.
   let prefix=[],suffix=[],B=rb(),k=0;for(let i=0;i<spaces.length;i++){for(const x of spaces[i])k+=insert(B,x,s);prefix.push(k)}B=rb();k=0;for(let i=spaces.length-1;i>=0;i--){for(const x of spaces[i])k+=insert(B,x,s);suffix[i]=k}
   let maxCut=0;for(let i=0;i+1<spaces.length;i++)maxCut=Math.max(maxCut,prefix[i]+suffix[i+1]-total);
   // Exact integer physical B-demand character cancellation; low carriers remain independent.
   let low=new Map(),next=n,demandRank=0,demandHighRank=0,highOnlyMasks=[];
   for(let v=0;v<G.network.types.length;v++)if(G.network.types[v]==="B"){
     let M=new Map();for(let j=0;j<4;j++){let p=4*v+j,u=norm.rep[p],i=idx.get(u),z,c=norm.sign[p];if(i===undefined){if(!low.has(u))low.set(u,next++);z=bit(low.get(u))}else{z=forms[i];c^=offs[i]}M.set(z,(M.get(z)??0)+(c?-1:1));s.demandOps++}
     let xs=[...M].filter(([z,c])=>z&&c).map(([z])=>z), piv=new Map();for(let x of xs){while(x){let i=x.toString(2).length-1;s.demandOps++;if(piv.has(i))x^=piv.get(i);else{piv.set(i,x);break}}}demandRank+=piv.size;
     const high=xs.filter(x=>(x>>BigInt(n))===0n);demandHighRank+=rank(high,s);highOnlyMasks.push(...high);
   }
   return {ar,r,local,commonPeriod:r-total,maxCut,physicalDemandRank:demandRank,highDemandRank:demandHighRank,globalHighDemandRank:rank(highOnlyMasks,s),forced:[...d].filter(x=>x!==3).length,tableRows:filtered.reduce((a,f)=>a+f.rows.length,0),terminal:null}
 }
 const early=counters(),root=gac(original,guard,early),initial=diag(original,root,early);
 let score=Array(n).fill(0),overlap=Array.from({length:n},()=>Array(n).fill(0));for(const f of original)for(const a of f.vs){score[a]++;for(const b of f.vs)if(a!==b)overlap[a][b]++}
 const candidates=[];for(let a=0;a<n;a++)if(a!==gauge)for(let b=a+1;b<n;b++)if(b!==gauge)for(let w=0;w<4;w++)candidates.push([a,b,w]);
 function arm(mode,parent=null,skip=-1){let s=counters(),mask=new Map(),fs=make(mask),d=gac(fs,guard,s),hist=[],learned=[],refused=[],status="UNKNOWN",why="SATURATION",first=null;
   function admit(a,b,w,sourceIndex){add(mask,a,b,w);fs=make(mask);learned.push([vs[a],vs[b],w&1,w>>1]);d=gac(fs,guard,s);let D=diag(fs,d,s);hist.push({sourceIndex,exclusion:learned.at(-1),...D});if(D.terminal){status="UNSAT";why=D.terminal}return D}
   try{
     if(parent){for(let k=0;k<parent.length&&status==="UNKNOWN";k++){if(k===skip)continue;let [pa,pb,va,vb]=parent[k],a=idx.get(norm.rep[pa]),b=idx.get(norm.rep[pb]);if(a===undefined||b===undefined||a===b)throw Error("map");va^=norm.sign[pa];vb^=norm.sign[pb];if(a>b){[a,b]=[b,a];[va,vb]=[vb,va]}s.probes++;if(gac(fs,[...guard,[a,va],[b,vb]],s,true)!==null){refused.push(k+1);continue}admit(a,b,va+2*vb,k+1)}}
     
     else {if(mode.startsWith("unary")){s.unaryProbes=0;s.unaryBatches=0;let order=Array.from({length:n},(_,i)=>i).filter(i=>i!==gauge).sort((a,b)=>score[b]-score[a]||a-b),changed=true;
       while(changed&&status==="UNKNOWN"){changed=false;
         for(let a of order)for(let av=0;av<2;av++){if(status!=="UNKNOWN"||d[a]!==3)continue;s.unaryProbes++;let e=gac(fs,[...guard,[a,av]],s),batch=[];
           for(let b of order)if(b!==a){for(let bv=0;bv<2;bv++)if((d[b]&(1<<bv))&&(!e||!(e[b]&(1<<bv)))){let x=Math.min(a,b),y=Math.max(a,b),w=a<b?av+2*bv:bv+2*av;if((mask.get(x+","+y)??15)&(1<<w))batch.push([x,y,w])}if(!e&&batch.length)break}
           if(batch.length)s.unaryBatches++;
           for(let [x,y,w] of batch){if(status!=="UNKNOWN")break;if(!((mask.get(x+","+y)??15)&(1<<w))||!(d[x]&(1<<(w&1)))||!(d[y]&(1<<(w>>1))))continue;if(first===null)first=s.visits;admit(x,y,w,-s.unaryProbes);changed=true}
         }}
       if(mode==="unary"||status!=="UNKNOWN")return {mode,skip,status,why,first,learned,refused,hist,counts:s};
     }
     let pool=candidates.slice();if(mode!=="lex")pool.sort((x,y)=>overlap[y[0]][y[1]]-overlap[x[0]][x[1]]||score[y[0]]+score[y[1]]-score[x[0]]-score[x[1]]||x[0]-y[0]||x[1]-y[1]||x[2]-y[2]);let changed=true;
       while(changed&&status==="UNKNOWN"){changed=false;for(const [a,b,w] of pool){if(status!=="UNKNOWN")break;if(!((mask.get(a+","+b)??15)&(1<<w))||!(d[a]&(1<<(w&1)))||!(d[b]&(1<<(w>>1)))){s.skips++;continue} s.probes++;if(gac(fs,[...guard,[a,w&1],[b,w>>1]],s)===null){if(first===null)first=s.visits;admit(a,b,w,0);changed=true}}}}
   }catch(e){if(String(e)!=="Error: CAP")throw e;why="CAP"}
   return {mode,skip,status,why,first,learned,refused,hist,counts:s}
 }
 function baseline(){let s=counters();function rec(pins){s.nodes++;let d=gac(original,pins,s);if(!d)return null;let v=-1;for(let i=0;i<n;i++)if(d[i]===3&&(v<0||score[i]>score[v]))v=i;if(v<0)return [...d].map(x=>Number(x===2));return rec([...pins,[v,0]])??rec([...pins,[v,1]])}try{let word=rec(guard);if(word===null)return {status:"UNSAT",counts:s};let ass=new Map(vs.map((v,i)=>[v,word[i]]));for(let i=P.trace.length-1;i>=0;i--){let t=P.trace[i],w=t.vs.reduce((a,v,j)=>a|((ass.get(v)||0)<<j),0),z=t.rows.indexOf(w);if(z<0)throw Error("lift");ass.set(t.v,t.ext[z])}let port=norm.rep.map((v,i)=>(ass.get(v)||0)^norm.sign[i]);if(!G.network.edges.every(([a,b,s])=>(port[a]^port[b])===s)||!G.network.types.every((t,i)=>{let x=port.slice(4*i,4*i+4);return t==="B"?x.reduce((a,b)=>a+b,0)===2:x.every(y=>y===x[0])})||port[10]!==0)throw Error("lift check");return {status:"SAT",port,counts:s}}catch(e){if(String(e)!=="Error: CAP")throw e;return {status:"UNKNOWN",counts:s}}}
 let base=baseline(),arms=[arm("unary"),arm("unary+overlap")],parentMeta=null;
 if(rawParent){let pc=JSON.parse(rawParent),psha=sha(rawParent);if(pc.instance_id!==fullID||pc.inner.guard_id!==guardID||pc.inner.artifact_sha256!==chartHash||pc.inner.reconstruction_map_sha256!==mapHash||pc.inner.residual_id!==residualID)throw Error("parent map/auth");parentMeta={sha:psha,inner:pc.inner.guard_id,chartHash,mapHash,residualID};let p=pc.inner.excluded_pairs;arms.push(arm("peer",p),arm("peer-drop-first",p,0),arm("peer-drop-last",p,p.length-1))}
 return {I:I.id,id,N,cnf,map,chartHash,mapHash,guardID,residualID,vertices:G.network.types.length,edges:G.network.edges.length,n,vs,initial,early,projection:{edgeVisits:norm.edgeVisits,wordTests:norm.wordTests,tests:P.tests,checks:P.checks},base,arms,parentMeta}
}


const fs=require('node:fs'),corpus=JSON.parse(fs.readFileSync(process.argv[2],'utf8')),reg=JSON.parse(fs.readFileSync(process.argv[3],'utf8'));let out=['JOINT-24','RANDOM-3CNF-40'].map(id=>run(corpus.instances.find(x=>x.id===id),reg.instances.find(x=>x.alias==='EB-'+id),null));out.push(run({id:'SAT-CONTROL',nvars:4,dimacs:'p cnf 4 4\n1 2 3 0\n1 -2 4 0\n-1 3 4 0\n2 3 -4 0\n'},null,null));console.log(JSON.stringify(out,null,2));
