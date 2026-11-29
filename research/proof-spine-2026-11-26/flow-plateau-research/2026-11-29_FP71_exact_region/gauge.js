const fs=require("node:fs");
const corpus=JSON.parse(fs.readFileSync(process.argv[2],"utf8")),reg=JSON.parse(fs.readFileSync(process.argv[3],"utf8"));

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

function sha(s){const K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];let h=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];let len=s.length,b=new Uint8Array(Math.ceil((len+9)/64)*64);for(let i=0;i<len;i++){if(s.charCodeAt(i)>127)throw Error("not ASCII");b[i]=s.charCodeAt(i)}b[len]=128;let dv=new DataView(b.buffer);dv.setUint32(b.length-8,Math.floor(len*8/2**32));dv.setUint32(b.length-4,len*8);let w=new Int32Array(64);const R=(x,n)=>(x>>>n)|(x<<(32-n));for(let i=0;i<b.length;i+=64){for(let j=0;j<16;j++)w[j]=dv.getInt32(i+4*j);for(let j=16;j<64;j++){let a=w[j-15],z=w[j-2];w[j]=(w[j-16]+(R(a,7)^R(a,18)^(a>>>3))+w[j-7]+(R(z,17)^R(z,19)^(z>>>10)))|0}let [a,c,d,e,f,g,j,k]=h;for(let t=0;t<64;t++){let t1=(k+(R(f,6)^R(f,11)^R(f,25))+((f&g)^(~f&j))+K[t]+w[t])|0,t2=((R(a,2)^R(a,13)^R(a,22))+((a&c)^(a&d)^(c&d)))|0;k=j;j=g;g=f;f=(e+t1)|0;e=d;d=c;c=a;a=(t1+t2)|0}h=h.map((v,i)=>(v+[a,c,d,e,f,g,j,k][i])|0)}return h.map(v=>(v>>>0).toString(16).padStart(8,"0")).join("")}
function run(G,meta){
 const {types,edges}=G;const P=types.length*4;let par=Int32Array.from({length:P},(_,i)=>i),sign=new Uint8Array(P),sz=new Int32Array(P).fill(1);
 function find(i){if(par[i]===i)return [i,0];let [p,s]=find(par[i]);sign[i]^=s;par[i]=p;return [p,sign[i]]}
 function union(i,j,s){let [a,x]=find(i),[b,y]=find(j);if(a===b){if((x^y)!==s)throw Error("hard inconsistency");return}if(sz[a]<sz[b]){[a,b]=[b,a];[x,y]=[y,x]}par[b]=a;sign[b]=x^y^s;sz[a]+=sz[b]}
 for(let v=0;v<types.length;v++)if(types[v]==="E")for(let j=1;j<4;j++)union(4*v,4*v+j,0);
 for(const [a,b,s] of edges)union(a,b,s);
 let rep=new Int32Array(P),pol=new Uint8Array(P),rootToId=new Map(),ids=[];
 for(let i=0;i<P;i++){let [r,s]=find(i);if(!rootToId.has(r)){rootToId.set(r,ids.length);ids.push(i)}rep[i]=rootToId.get(r);pol[i]=s}
 let n=ids.length,fs=[],original=[],owners=0;
 for(let v=0;v<types.length;v++)if(types[v]==="B"){let p=[0,1,2,3].map(j=>4*v+j),vars=[...new Set(p.map(i=>rep[i]))].sort((a,b)=>a-b),t=[];for(let w=0;w<2**vars.length;w++)t.push(Number(p.reduce((a,i)=>a+(((w>>vars.indexOf(rep[i]))&1)^pol[i]),0)!==2));original.push({v,vars,t});owners++}
 let dedup=new Map();for(let f of original){let k=JSON.stringify([f.vars,f.t]);if(!dedup.has(k))dedup.set(k,{vars:f.vars,t:f.t.slice(),owners:[f.v]});else{let g=dedup.get(k);g.t=g.t.map((x,i)=>x+f.t[i]);g.owners.push(f.v)}}fs=[...dedup.values()];
 const startFactors=fs.length, maps=[],ledger={eliminationScans:0,eliminationReads:0,proofRows:0,checkRows:0};
 const idx=(vars,a)=>vars.reduce((w,v,j)=>w+(a[v]<<j),0);
 // Exact min-sum eliminate variables, never allow a union of more than 5 variables.
 for(;;){let inc=Array.from({length:n},()=>[]);for(let i=0;i<fs.length;i++)for(let v of fs[i].vars)inc[v].push(i);let best=null;
 for(let v=0;v<n;v++){ledger.eliminationScans++;if(inc[v].length===0)continue;let u=[...new Set(inc[v].flatMap(i=>fs[i].vars))].sort((a,b)=>a-b);if(u.length<=5 && inc[v].length<=2 && (!best||u.length<best.u.length||u.length===best.u.length&&v<best.v))best={v,u,inc:inc[v]}}
 if(!best)break;let {v,u,inc:ix}=best,old=ix.map(i=>fs[i]),rest=u.filter(x=>x!==v),a=new Uint8Array(n),t=[],arg=[];for(let w=0;w<2**rest.length;w++){rest.forEach((x,j)=>a[x]=(w>>j)&1);let c=[];for(let b=0;b<2;b++){a[v]=b;c[b]=old.reduce((s,f)=>{ledger.eliminationReads++;return s+f.t[idx(f.vars,a)]},0)}t.push(Math.min(...c));arg.push(Number(c[1]<c[0]))}
 // Recheck local table using all rows in reverse order and same owner partition.
 for(let w=2**rest.length-1;w>=0;w--){rest.forEach((x,j)=>a[x]=(w>>j)&1);let c=[0,1].map(b=>{a[v]=b;return old.reduce((s,f)=>{ledger.eliminationReads++;return s+f.t[idx(f.vars,a)]},0)});if(c[arg[w]]!==t[w]||Math.min(...c)!==t[w])throw Error("projection")}
 maps.push({v,rest,arg});let rm=new Set(ix);fs=fs.filter((_,i)=>!rm.has(i));fs.push({vars:rest,t,owners:old.flatMap(f=>f.owners)})}
 let live=[...new Set(fs.flatMap(f=>f.vars))].sort((a,b)=>a-b),inc=Array.from({length:n},()=>[]);fs.forEach((f,i)=>f.vars.forEach(v=>inc[v].push(i)));
 let ownerCheck=fs.flatMap(f=>f.owners).sort((a,b)=>a-b);if(JSON.stringify(ownerCheck)!==JSON.stringify(original.map(f=>f.v)))throw Error("owners");
 const cost=a=>fs.reduce((s,f)=>s+f.t[idx(f.vars,a)],0);
 // exact local cost oscillation; fixed chart weighted Hamming bound.
 const omega=Array(n).fill(0);let oscReads=0;for(const f of fs)for(let j=0;j<f.vars.length;j++){let z=0;for(let w=0;w<f.t.length;w++){z=Math.max(z,Math.abs(f.t[w]-f.t[w^(1<<j)]));oscReads+=2}omega[f.vars[j]]+=z}
 // Fixed-chart lower-bound exact threshold search. Min-sum independent bound + support filters.
 function closure(a,B,key){let change=true;while(change){change=false;let rows=[],mins=[],total=0;for(let f of fs){let rs=[],m=Infinity;for(let w=0;w<f.t.length;w++){ledger[key]++;if(f.vars.every((v,j)=>a[v]<0||a[v]===((w>>j)&1))){rs.push(w);m=Math.min(m,f.t[w])}}rows.push(rs);mins.push(m);total+=m}if(total>B)return false;for(let i=0;i<fs.length;i++){let f=fs[i],valid=rows[i].filter(w=>f.t[w]+total-mins[i]<=B);if(!valid.length)return false;for(let j=0;j<f.vars.length;j++){let v=f.vars[j];if(a[v]>=0)continue;let b=(valid[0]>>j)&1;if(valid.every(w=>((w>>j)&1)===b)){a[v]=b;change=true}}}}return true}
 let a0=new Int8Array(n).fill(-1);let rootOk=closure(a0,0,"proofRows"),forced=live.filter(v=>a0[v]>=0).length;
 let nodes=0,cap=25000;function prove(a,B){if(++nodes>cap)return null;a=a.slice();if(!closure(a,B,"proofRows"))return {leaf:1};let v=live.filter(v=>a[v]<0).sort((a,b)=>inc[b].length-inc[a].length||a-b)[0];if(v===undefined)return {sat:Array.from(a)};a[v]=0;let l=prove(a,B);if(!l||l.sat)return l;a[v]=1;let r=prove(a,B);if(!r||r.sat)return r;return {v,l,r}}
 // Replay with independently implemented domain filtering, one forced bit at a time.
 function check(p,a,B){if(!p||p.sat)return false;a=a.slice();for(;;){let mm=[],rr=[],sum=0;for(const f of fs){let m=Infinity,r=[];for(let w=0;w<f.t.length;w++){ledger.checkRows++;let ok=true;for(let j=0;j<f.vars.length;j++)if(a[f.vars[j]]!==-1&&a[f.vars[j]]!==((w>>j)&1)){ok=false;break}if(ok){r.push(w);if(f.t[w]<m)m=f.t[w]}}mm.push(m);rr.push(r);sum+=m}if(sum>B)return p.leaf===1;let forcedVar=-1,forcedBit=0;outer:for(let i=0;i<fs.length;i++){let f=fs[i],r=rr[i].filter(w=>f.t[w]<=B-sum+mm[i]);if(!r.length)return p.leaf===1;for(let j=0;j<f.vars.length;j++)if(a[f.vars[j]]<0){let mask=0;for(let w of r)mask|=1<<((w>>j)&1);if(mask===1||mask===2){forcedVar=f.vars[j];forcedBit=mask===2?1:0;break outer}}}if(forcedVar<0)break;a[forcedVar]=forcedBit}
 if(p.leaf||!live.includes(p.v)||a[p.v]>=0)return false;let b=a.slice();a[p.v]=0;b[p.v]=1;return check(p.l,a,B)&&check(p.r,b,B)}
 let proof=prove(new Int8Array(n).fill(-1),0),refuted=!!proof&&!proof.sat&&check(proof,new Int8Array(n).fill(-1),0);if(proof&&!proof.sat&&!refuted)throw Error("proof replay");
 // GCD of every original owner-weighted table cost, survives disjoint min-sum.
 function gcd(a,b){return b?gcd(b,a%b):a}let gran=fs.reduce((g,f)=>f.t.reduce((g,x)=>gcd(g,x),g),0);
 let L=refuted?Math.max(1,gran):0;
 function lift(a){a=Uint8Array.from(a,x=>Math.max(0,x));for(let k=maps.length-1;k>=0;k--){let m=maps[k];a[m.v]=m.arg[idx(m.rest,a)]}let x=Uint8Array.from({length:P},(_,i)=>a[rep[i]]^pol[i]);let bad=[];for(let v=0;v<types.length;v++){let q=x[4*v]+x[4*v+1]+x[4*v+2]+x[4*v+3];if(types[v]==="E"&&q!==0&&q!==4)throw Error("lift E");if(types[v]==="B"&&q!==2)bad.push(v)}for(const [i,j,s] of edges)if((x[i]^x[j])!==s)throw Error("lift edge");return {energy:bad.length,bad,carrierBits:Array.from(a).join(""),portBits:Array.from(x).join("")}}
 // Two matched deterministic arms; only pair proposals at single-flip fixed point.
 function search(mode,seed){let a=new Uint8Array(n),state=seed;for(let v of live){state=(Math.imul(state,1664525)+1013904223)>>>0;a[v]=state>>>31}let start=cost(a),c=start,cnt={single:0,pairs:0,screen:0,reads:0,acceptedSingles:0,acceptedPairs:0,skipped:0},trace=[],plateaus=0;
 function delta(vs){let touch=[...new Set(vs.flatMap(v=>inc[v]))],before=0,after=0;for(let i of touch){let f=fs[i];before+=f.t[idx(f.vars,a)];cnt.reads++}for(let v of vs)a[v]^=1;for(let i of touch){let f=fs[i];after+=f.t[idx(f.vars,a)];cnt.reads++}for(let v of vs)a[v]^=1;let d=after-before;if(Math.abs(d)>vs.reduce((s,v)=>s+omega[v],0))throw Error("Lipschitz");return d}
 for(let step=0;step<100&&c>0;step++){let b=null,bd=0;for(let v of live){cnt.single++;let d=delta([v]);if(d<bd){bd=d;b=[v]}}if(!b){plateaus++;if(mode==="single")break;let violated=new Set(fs.map((f,i)=>f.t[idx(f.vars,a)]>0?i:-1).filter(i=>i>=0));let badCarrier=new Set([...violated].flatMap(i=>fs[i].vars));for(let i=0;i<live.length;i++)for(let j=i+1;j<live.length;j++){let v=live[i],w=live[j];if(mode==="screen"){cnt.screen++;if((!badCarrier.has(v)&&!badCarrier.has(w))||!inc[v].some(f=>inc[w].includes(f))){cnt.skipped++;continue}}cnt.pairs++;let d=delta([v,w]);if(d<bd){bd=d;b=[v,w]}}}
 if(!b&&mode!=="single"){
 cnt.tripleScans=(cnt.tripleScans||0);cnt.tripleChecks=(cnt.tripleChecks||0);cnt.tripleSkips=(cnt.tripleSkips||0);cnt.tripleCone=(cnt.tripleCone||0);cnt.tripleAccepted=(cnt.tripleAccepted||0);
 let bad=new Set(fs.map((f,i)=>f.t[idx(f.vars,a)]>0?i:-1).filter(i=>i>=0)), shared=(v,w)=>inc[v].some(f=>inc[w].includes(f)),minima=fs.map(f=>Math.min(...f.t));
 for(let i=0;i<live.length;i++)for(let j=i+1;j<live.length;j++)for(let k=j+1;k<live.length;k++){
  cnt.tripleScans++;let vs=[live[i],live[j],live[k]],touch=[...new Set(vs.flatMap(v=>inc[v]))];
  if(mode==="screen"){let degree=Number(shared(vs[0],vs[1]))+Number(shared(vs[0],vs[2]))+Number(shared(vs[1],vs[2]));if(degree<2||!touch.some(t=>bad.has(t))){cnt.tripleSkips++;continue}
   let capacity=touch.reduce((s,t)=>s+fs[t].t[idx(fs[t].vars,a)]-minima[t],0);cnt.capacityReads=(cnt.capacityReads||0)+touch.length;
   if(capacity<=-bd){cnt.tripleCone++;continue}}
  cnt.tripleChecks++;let d=delta(vs);if(d<bd){b=vs;bd=d}
 }if(b)cnt.tripleAccepted++;
 }
 if(!b)break;for(let v of b)a[v]^=1;c+=bd;if(c!==cost(a))throw Error("delta");cnt[b.length===1?"acceptedSingles":"acceptedPairs"]++;trace.push({v:b.map(v=>ids[v]),energy:c})}
 let witness=lift(a);if(witness.energy!==c)throw Error("energy mismatch");return {start,U:c,cnt,plateaus,trace,witness}}
 let arms=[];for(let seed of [1]){let a=search("single",seed),b=search("all",seed),c=search("screen",seed);if(JSON.stringify(b.trace)!==JSON.stringify(c.trace)||b.U!==c.U)throw Error("screen mismatch");arms.push({seed,single:a,all:b,screen:c})}

 // FP71: exact fixed-boundary region response, checked against full enumeration.
 function regionPilot(startBits,freeze=false){
  const start=Uint8Array.from(startBits,Number), initial=cost(start), maxK=10, maxRounds=2;
  let anchor=freeze?[...live].sort((a,b)=>inc[b].length-inc[a].length||a-b)[0]:undefined, symChecks=0;
  if(freeze)for(let f of fs)for(let w=0;w<f.t.length;w++){symChecks++;if(f.t[w]!==f.t[(f.t.length-1)^w])throw Error("chart complement");}
  let adj=Array.from({length:n},()=>new Set());for(const f of fs)for(let v of f.vars)for(let w of f.vars)if(v!==w&&v!==anchor&&w!==anchor)adj[v].add(w);
  let log=[],counts={regionCandidates:0,regionDuplicates:0,regionBuildEdges:0,exhaustiveLeaves:0,exhaustiveReads:0,bbNodes:0,bbRows:0,bbPrunes:0,capacityReads:0,capacitySkips:0,fullChecks:0,accepted:0,cnfDescriptorChecks:0};
  let a=start.slice(),U=initial,peakRegion=0;
  for(let round=0;round<maxRounds;round++){
   let defects=fs.map((f,i)=>f.t[idx(f.vars,a)]>Math.min(...f.t)?i:-1).filter(i=>i>=0), seeds=[...new Set(defects.flatMap(i=>fs[i].vars))].filter(v=>v!==anchor).sort((a,b)=>a-b),seen=new Set(),best=null;
   for(let seed of seeds){
    let R=[seed],set=new Set(R);while(R.length<maxK){let boundary=new Set();for(let v of R)for(let w of adj[v]){counts.regionBuildEdges++;if(!set.has(w))boundary.add(w)}if(!boundary.size)break;
     let pick=[...boundary].sort((x,y)=>{let sx=inc[x].filter(i=>defects.includes(i)).length,sy=inc[y].filter(i=>defects.includes(i)).length;return sy-sx||inc[y].length-inc[x].length||x-y})[0];R.push(pick);set.add(pick)}
    R.sort((a,b)=>a-b);let key=R.join(",");counts.regionCandidates++;if(seen.has(key)){counts.regionDuplicates++;continue}seen.add(key);peakRegion=Math.max(peakRegion,R.length);
    let touched=[...new Set(R.flatMap(v=>inc[v]))],old=touched.reduce((s,i)=>s+fs[i].t[idx(fs[i].vars,a)],0),outside=U-old;
    let tables=touched.map(i=>{let f=fs[i],scope=f.vars.filter(v=>set.has(v)),entries=[];for(let w=0;w<f.t.length;w++){counts.capacityReads++;if(f.vars.every((v,j)=>set.has(v)||a[v]===((w>>j)&1)))entries.push({w,c:f.t[w]})}return {f,scope,entries,min:Math.min(...entries.map(e=>e.c))}});
    let capacity=old-tables.reduce((s,t)=>s+t.min,0), brute=Infinity, bruteWord=-1, b=a.slice();
    for(let word=0;word<2**R.length;word++){counts.exhaustiveLeaves++;R.forEach((v,j)=>b[v]=(word>>j)&1);let val=0;for(let i of touched){counts.exhaustiveReads++;val+=fs[i].t[idx(fs[i].vars,b)]}if(val<brute){brute=val;bruteWord=word}}
    let bb=old,bbWord=R.reduce((s,v,j)=>s+(a[v]<<j),0),p=new Int8Array(n).fill(-1);
    if(capacity===0)counts.capacitySkips++;else{
     function dfs(depth,word){
      counts.bbNodes++;let lower=0;for(let t of tables){let m=Infinity;for(let e of t.entries){counts.bbRows++;if(t.f.vars.every((v,j)=>p[v]<0||p[v]===((e.w>>j)&1)))m=Math.min(m,e.c)}lower+=m}
      if(lower>=bb){counts.bbPrunes++;return}if(depth===R.length){bb=lower;bbWord=word;return}
      let v=R[depth];p[v]=0;dfs(depth+1,word);p[v]=1;dfs(depth+1,word+(1<<depth));p[v]=-1;
     }dfs(0,0);
    }
    if(bb!==brute)throw Error("conditional lower/upper disagreement");
    b=a.slice();R.forEach((v,j)=>b[v]=(bbWord>>j)&1);counts.fullChecks++;if(cost(b)!==outside+bb)throw Error("repair witness");
    let distance=R.filter(v=>a[v]!==b[v]).reduce((s,v)=>s+omega[v],0);
    if(Math.abs(U-cost(b))>distance||old-bb>capacity)throw Error("Lipschitz repair bound");
    let entry={region:R.map(v=>ids[v]),owners:touched.flatMap(i=>fs[i].owners),outside,old,minimum:bb,capacity,bruteWord,bbWord,weightedDistance:distance};log.push(entry);
    if(outside+bb<U&&(!best||outside+bb<best.value))best={value:outside+bb,b,entry};
   }
   if(!best)break;a=best.b;U=best.value;counts.accepted++;
  }
  let witness=lift(a);if(witness.energy!==U)throw Error("regional lift");
  return {initial,U,anchor:anchor===undefined?null:{id:ids[anchor],bit:start[anchor],symChecks},peakRegion,counts,log,witness:{energy:witness.energy,bad:witness.bad,carrierBits:witness.carrierBits,portHash:sha(witness.portBits)}};
 }
 const region=regionPilot(arms[0].screen.witness.carrierBits);const gauge=regionPilot(arms[0].screen.witness.carrierBits,true);

 let U=Math.min(...arms.map(a=>a.screen.U));let best=arms.find(a=>a.screen.U===U).screen.witness;
 if(U===0&&refuted||L>U)throw Error("squeeze");
 return {meta,region,gauge,counts:{ports:P,vertices:types.length,edges:edges.length,owners,n,initialFactors:startFactors,live:live.length,factors:fs.length,eliminated:maps.length,rootOk,forced,gran,nodes,omegaMax:Math.max(...omega),omegaSum:omega.reduce((a,b)=>a+b,0),oscReads},L,U,refuted,proof,proofHash:sha(JSON.stringify(proof)),ledger,arms:arms.map(({seed,single,all,screen})=>({seed,...Object.fromEntries(Object.entries({single,all,screen}).map(([k,a])=>[k,{...a,witness:{energy:a.witness.energy,bad:a.witness.bad,carrierBits:a.witness.carrierBits,portHash:sha(a.witness.portBits)}}]))})),best:{energy:best.energy,bad:best.bad,carrierBits:best.carrierBits,portHash:sha(best.portBits)},originalIds:ids,chartHash:sha(JSON.stringify(fs)),mapsHash:sha(JSON.stringify(maps))}
}

console.log(JSON.stringify((function(){
if(sha("")!=="e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"||sha("abc")!=="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad")throw Error("SHA self-test");
let results=[];
for(const id of ["JOINT-24","RANDOM-3CNF-40","SAT-control","UNSAT-control"]){
 let instance=corpus.instances.find(x=>x.id===id)||{id,nvars:2,dimacs:id==="SAT-control"?"p cnf 2 2\n1 2 0\n-1 2 0\n":"p cnf 2 3\n1 0\n-1 0\n2 0\n"};
 let g=compile(instance).network,s=JSON.stringify(g)+"\n",hash=sha(s),N=s.length*8,ref=reg.instances.find(x=>x.alias==="EB-"+id);
 if(ref&&(hash!==ref.sha256||N!==ref.N_bits||sha(instance.dimacs)!==ref.source_cnf.sha256))throw Error("authentication");
 let meta={id,model:"STRICT-EB4-v1",instance_id:"STRICT-EB4-v1:sha256:"+hash,short_id:ref?.short_id??id,hash,N,guard:"EMPTY",residual:"ROOT",compiler:"21b9d53fb8166c819b24e708656c742cd3c24f10",corpus:"e315349cd6c1fe3fa696504859f28312f6aab69a",cnfHash:sha(instance.dimacs),control:ref?null:instance.dimacs};
 let r=run(g,meta);r.regionHash=sha(JSON.stringify(r.region));r.gaugeHash=sha(JSON.stringify(r.gauge));results.push(r);
}return results;
})(),null,2));
