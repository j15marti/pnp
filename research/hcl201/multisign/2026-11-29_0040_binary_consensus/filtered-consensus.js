function sha256(s){
 const P=[];for(let p=2;P.length<64;p++){if(P.every(q=>p%q))P.push(p)}
 const H=P.slice(0,8).map(p=>Math.floor((Math.sqrt(p)%1)*4294967296)>>>0),K=P.map(p=>Math.floor((Math.cbrt(p)%1)*4294967296)>>>0);
 const len=s.length,bytes=new Uint8Array(Math.ceil((len+9)/64)*64);for(let i=0;i<len;i++){if(s.charCodeAt(i)>127)throw Error("ASCII only");bytes[i]=s.charCodeAt(i)}bytes[len]=128;const dv=new DataView(bytes.buffer);dv.setUint32(bytes.length-8,Math.floor(len*8/4294967296));dv.setUint32(bytes.length-4,len*8>>>0);
 const R=(v,n)=>(v>>>n)|(v<<(32-n));const W=new Uint32Array(64);
 for(let off=0;off<bytes.length;off+=64){for(let j=0;j<16;j++)W[j]=dv.getUint32(off+j*4);for(let j=16;j<64;j++){const x=W[j-15],y=W[j-2];W[j]=(W[j-16]+(R(x,7)^R(x,18)^(x>>>3))+W[j-7]+(R(y,17)^R(y,19)^(y>>>10)))>>>0}let [a,b,c,d,e,f,g,h]=H;for(let j=0;j<64;j++){let t1=(h+(R(e,6)^R(e,11)^R(e,25))+((e&f)^(~e&g))+K[j]+W[j])>>>0,t2=((R(a,2)^R(a,13)^R(a,22))+((a&b)^(a&c)^(b&c)))>>>0;[a,b,c,d,e,f,g,h]=[(t1+t2)>>>0,a,b,c,(d+t1)>>>0,e,f,g]}[a,b,c,d,e,f,g,h].forEach((v,j)=>H[j]=(H[j]+v)>>>0)}
 return H.map(v=>v.toString(16).padStart(8,"0")).join("")
}

function nativeChart(G){
 let n=G.types.length*4,p=Int32Array.from({length:n},(_,i)=>i),s=new Uint8Array(n),op=0;
 function find(a){let b=a,v=0;while(p[b]!==b){v^=s[b];b=p[b];op++}return [b,v]}
 function join(a,b,t){let [u,x]=find(a),[v,y]=find(b);if(u===v){if((x^y)!==t)throw Error("contradiction");return}if(u>v){[u,v]=[v,u]}p[v]=u;s[v]=x^y^t}
 for(let v=0;v<G.types.length;v++)if(G.types[v]==="E")for(let j=1;j<4;j++)join(4*v,4*v+j,0);
 for(const [a,b,t] of G.edges)join(a,b,t);
 const port=Array.from({length:n},(_,i)=>find(i)),map=new Map(),F=[];
 function add(vars,rows,owners){let k=vars.join(",")+":"+rows.join(",");if(map.has(k)){map.get(k).owners.push(...owners);return}let f={vars,rows,owners};map.set(k,f);F.push(f)}
 for(let v=0;v<G.types.length;v++)if(G.types[v]==="B"){let a=port.slice(4*v,4*v+4),vars=[...new Set(a.map(z=>z[0]))].sort((a,b)=>a-b),rows=[];for(let w=0;w<1<<vars.length;w++){op++;if(a.reduce((sum,[r,t])=>sum+(((w>>vars.indexOf(r))&1)^t),0)===2)rows.push(w)}add(vars,rows,[v])}
 return {F,port,op}
}

function eliminate(F0,maxwidth=4){
 let F=F0.map(f=>({...f,owners:f.owners.slice()})),trace=[],checks=0,peak=Math.max(...F.map(f=>f.vars.length));
 while(true){
 const occ=new Map();F.forEach((f,i)=>f.vars.forEach(v=>{if(!occ.has(v))occ.set(v,[]);occ.get(v).push(i)}));
 let cand=[];for(const [v,ii] of occ)if(ii.length<=2){let vars=[...new Set(ii.flatMap(i=>F[i].vars))].filter(x=>x!==v).sort((a,b)=>a-b);if(vars.length<=maxwidth)cand.push({v,ii,vars})}if(!cand.length)break;
 cand.sort((a,b)=>a.ii.length-b.ii.length||a.vars.length-b.vars.length||a.v-b.v);let {v,ii,vars}=cand[0],old=ii.map(i=>F[i]),rows=[],lift=[];
 for(let w=0;w<1<<vars.length;w++)for(let x=0;x<2;x++){let ok=old.every(f=>{checks++;let z=f.vars.reduce((z,u,j)=>z|((u===v?x:(w>>vars.indexOf(u))&1)<<j),0);return f.rows.includes(z)});if(ok){rows.push(w);lift.push(x);break}}
 // Independent join projection using explicit old rows, not existential enumeration.
 let jrows=new Set();for(const a of old[0].rows)for(const b of old.length===2?old[1].rows:[0]){checks++;let m=new Map(),ok=true;for(let i=0;i<old.length;i++){let z=i?b:a;old[i].vars.forEach((u,j)=>{let t=z>>j&1;if(m.has(u)&&m.get(u)!==t)ok=false;m.set(u,t)})}if(ok)jrows.add(vars.reduce((z,u,j)=>z|(m.get(u)<<j),0))}
 if(rows.join(",")!==[...jrows].sort((a,b)=>a-b).join(","))throw Error("projection replay");
 trace.push({v,old,vars,rows,lift});F=F.filter((_,i)=>!ii.includes(i));F.push({vars,rows,owners:old.flatMap(f=>f.owners)});peak=Math.max(peak,vars.length);if(!rows.length)break
 }
 return {F,trace,checks,peak}
}

function clauses(F){
 let vars=[...new Set(F.flatMap(f=>f.vars))].sort((a,b)=>a-b),C=[],ops=0;
 for(const f of F){let ids=f.vars.map(v=>vars.indexOf(v)+1);let k=ids.length;for(let mask=0;mask<1<<k;mask++){for(let w=0;w<1<<k;w++){if(w&~mask)continue;ops++;if(f.rows.some(r=>(r&mask)===w))continue;let minimal=true;for(let j=0;j<k;j++)if((mask>>j&1)&&!f.rows.some(r=>(r&(mask^(1<<j)))===(w&(mask^(1<<j))))){minimal=false;break}if(minimal)C.push(ids.filter((_,j)=>mask>>j&1).map(v=>w>>(ids.indexOf(v))&1?-v:v))}}}
 return {vars,C,ops}
}

function probeSolver(C0,n,{consensus=true,cap=25000000,rounds=5}={}){
 let C=C0.map(c=>c.slice()),seen=new Set(C.map(c=>c.slice().sort((a,b)=>a-b).join(","))),cost=0,attempts=0,admissions=[],scans=0,history=[];
 const key=c=>c.slice().sort((a,b)=>a-b).join(",");
 function closure(assume){
 let a=new Int8Array(n+1);a.fill(-1);let change=true;
 for(let l of assume){let v=Math.abs(l),b=+(l>0);if(a[v]>=0&&a[v]!==b)return {no:true};a[v]=b}
 while(change){change=false;for(const c of C){let u=0,last=0,ok=false;for(let l of c){cost++;let v=a[Math.abs(l)];if(v===+(l>0)){ok=true;break}if(v<0){u++;last=l}}if(ok)continue;if(!u)return {no:true};if(u===1){a[Math.abs(last)]=+(last>0);change=true}}}
 let size=2*n,adj=Array.from({length:size},()=>[]),idx=l=>2*(Math.abs(l)-1)+ +(l<0);
 for(const c of C){let rem=[],ok=false;for(let l of c){cost++;let v=a[Math.abs(l)];if(v===+(l>0)){ok=true;break}if(v<0)rem.push(l)}if(!ok&&rem.length===2){let x=idx(rem[0]),y=idx(rem[1]);adj[x^1].push(y);adj[y^1].push(x)}}
 for(let v=1;v<=n;v++)if(a[v]>=0){let i=idx(a[v]?v:-v);adj[i^1].push(i)}
 let reach=[];for(let i=0;i<size;i++){let r=new Uint8Array(size),q=[i];r[i]=1;for(let j=0;j<q.length;j++)for(const u of adj[q[j]]){cost++;if(!r[u]){r[u]=1;q.push(u)}}reach.push(r)}
 for(let v=0;v<size;v+=2)if(reach[v][v^1]&&reach[v^1][v])return {no:true};
 // All clauses justified by unit propagation or a binary implication path.
 let implied=new Set();for(let v=1;v<=n;v++){let i=idx(v);if(a[v]>=0)implied.add(key([a[v]?v:-v]));if(reach[i][i^1])implied.add(key([-v]));if(reach[i^1][i])implied.add(key([v]))}
 if(consensus)for(let v=1;v<=n;v++)for(let w=v+1;w<=n;w++)for(let sv of [-1,1])for(let sw of [-1,1]){cost++;let l=v*sv,m=w*sw;if(a[v]===+(l>0)||a[w]===+(m>0)||reach[idx(-l)][idx(m)]||reach[idx(-m)][idx(l)]||implied.has(key([l]))||implied.has(key([m])))implied.add(key([l,m]))}
 return {no:false,implied,a}
 }
 function add(k,why){if(seen.has(k))return false;seen.add(k);C.push(k.split(",").map(Number));admissions.push({clause:k,why});return true}
 let degree=Array(n+1).fill(0);C0.forEach(c=>c.forEach(l=>degree[Math.abs(l)]++));let order=Array.from({length:n},(_,i)=>i+1).sort((a,b)=>degree[b]-degree[a]||a-b);
 for(let r=0;r<rounds;r++){let root=closure([]);if(root.no)return {result:"UNSAT",cost,attempts,admissions,history};let start=admissions.length;for(const k of root.implied)if(!k.includes(","))add(k,{root:r});for(let v of order){if(cost>=cap)return {result:"UNKNOWN_CAP",cost,attempts,admissions,history};if(root.a[v]>=0)continue;attempts++;let L=closure([-v]),R=closure([v]);if(L.no&&R.no)return {result:"UNSAT",cost,attempts,admissions,history,terminal:{v}};if(L.no)add(key([v]),{v,failed:0,r});else if(R.no)add(key([-v]),{v,failed:1,r});else for(const k of L.implied)if(R.implied.has(k)&&!root.implied.has(k)&&(consensus||!k.includes(",")))add(k,{v,intersection:true,r});if(admissions.length>start){history.push({round:r,probe:v,new:admissions.length-start,cost});break}}
 if(admissions.length===start)return {result:"UNKNOWN_FIXED",cost,attempts,admissions,history}}
 return {result:"UNKNOWN_ROUNDS",cost,attempts,admissions,history}
}

function independentDPLL(C,n,assume=[],cap=2000000){
 let nodes=0,visits=0;function rec(a){if(++nodes>cap)return null;let changed=true;while(changed){changed=false;let unit=new Map();for(const c of C){let rem=[],ok=false;for(const l of c){visits++;if(a[Math.abs(l)]===+(l>0)){ok=true;break}if(a[Math.abs(l)]<0)rem.push(l)}if(ok)continue;if(!rem.length)return false;if(rem.length===1){let l=rem[0],v=Math.abs(l),b=+(l>0);if(unit.has(v)&&unit.get(v)!==b)return false;unit.set(v,b)}}for(const [v,b] of unit){if(a[v]<0){a[v]=b;changed=true}}}let d=Array(n+1).fill(0),all=true;for(const c of C){if(c.some(l=>a[Math.abs(l)]===+(l>0)))continue;all=false;for(const l of c)if(a[Math.abs(l)]<0)d[Math.abs(l)]++}if(all)return Array.from(a).map(v=>Math.max(0,v));let v=d.indexOf(Math.max(...d));if(!v)throw Error("split");let b=a.slice();b[v]=0;let t=rec(b);if(t!==false)return t;b=a.slice();b[v]=1;return rec(b)}let a=new Int8Array(n+1);a.fill(-1);for(const l of assume){let v=Math.abs(l),b=+(l>0);if(a[v]>=0&&a[v]!==b)return {result:false,nodes,visits};a[v]=b}return {result:rec(a),nodes,visits}
}

function verifyPorts(g,ports){
 let n=ports.length,adj=Array.from({length:n},()=>[]),vis=0;
 function link(a,b,s){adj[a].push([b,s]);adj[b].push([a,s])}
 for(let v=0;v<g.types.length;v++)if(g.types[v]==="E")for(let j=1;j<4;j++)link(v*4,v*4+j,0);
 for(const [a,b,s] of g.edges)link(a,b,s);
 let root=new Int32Array(n);root.fill(-1);let sign=new Uint8Array(n);
 for(let v=0;v<n;v++)if(root[v]===-1){root[v]=v;let q=[v];for(let j=0;j<q.length;j++)for(const [w,s] of adj[q[j]]){vis++;let t=sign[q[j]]^s;if(root[w]===-1){root[w]=v;sign[w]=t;q.push(w)}else if(root[w]!==v||sign[w]!==t)throw Error("edge parity")}}
 for(let v=0;v<n;v++)if(ports[v][0]!==root[v]||ports[v][1]!==sign[v])throw Error("port replay");
 return vis
}

function replay(C0,n,result){
 let C=C0.map(c=>c.slice()),checks=0,branches=0,words=0,cache=new Map();
 const idx=l=>2*(Math.abs(l)-1)+(l<0?1:0),bit=i=>1n<<BigInt(i);
 function arm(assume){
  let a=new Map(assume.map(l=>[Math.abs(l),l>0?1:0]));let reduced;
  while(true){let u=new Map(),r=[];for(const c of C){let z=[],sat=false;for(const l of c){checks++;if(a.has(Math.abs(l))){if(a.get(Math.abs(l))===+(l>0)){sat=true;break}}else z.push(l)}if(sat)continue;if(!z.length)return {no:true};if(z.length===1){let l=z[0];if(u.has(Math.abs(l))&&u.get(Math.abs(l))!==+(l>0))return {no:true};u.set(Math.abs(l),+(l>0))}r.push(z)}if(!u.size){reduced=r;break}for(const [v,b] of u)a.set(v,b)}
  let m=2*n,R=Array.from({length:m},(_,i)=>bit(i));for(const c of reduced)if(c.length===2){let i=idx(c[0]),j=idx(c[1]);R[i^1]|=bit(j);R[j^1]|=bit(i)}
  for(const [v,b] of a){let i=idx(b?v:-v);R[i^1]|=bit(i)}
  for(let k=0;k<m;k++)for(let i=0;i<m;i++){words++;if(R[i]&bit(k))R[i]|=R[k]}
  const path=(i,j)=>!!(R[i]&bit(j));
  for(let i=0;i<m;i+=2)if(path(i,i^1)&&path(i^1,i))return {no:true};
  function unit(l){return a.get(Math.abs(l))===+(l>0)||path(idx(-l),idx(l))}
  function implies(c){return c.some(unit)||(c.length===2&&(path(idx(-c[0]),idx(c[1]))||path(idx(-c[1]),idx(c[0]))))}
  return {no:false,implies}
 }
 function get(v){let key=String(v);if(!cache.has(key)){branches++;cache.set(key,arm(v?[v]:[]))}return cache.get(key)}
 let last=null;
 for(const a of result.admissions){let c=a.clause.split(",").map(Number),w=a.why,group=JSON.stringify(w);if(group!==last){cache.clear();last=group}
 let ok=false;if("root" in w){let q=get(0);ok=q.no||q.implies(c)}else if("failed" in w){let q=get(w.failed?w.v:-w.v);ok=q.no&&c.length===1&&c[0]===(w.failed?-w.v:w.v)}else{let l=get(-w.v),r=get(w.v);ok=(l.no||l.implies(c))&&(r.no||r.implies(c))}
 if(!ok)throw Error("admission replay "+JSON.stringify(a));C.push(c)}
 cache.clear();let terminal=false;if(result.result==="UNSAT"){if(result.terminal){let v=result.terminal.v;terminal=get(-v).no&&get(v).no}else terminal=get(0).no;if(!terminal)throw Error("terminal replay")}
 return {admissions:result.admissions.length,branches,checks,bitsetTests:words,terminal}
}

function lift(g,chart,el,cc,a){
 let z=new Map(cc.vars.map((v,i)=>[v,a[i+1]]));
 for(const e of [...el.trace].reverse()){let w=e.vars.reduce((s,v,j)=>s|((z.get(v)??0)<<j),0),k=e.rows.indexOf(w);if(k<0)throw Error("reverse map");z.set(e.v,e.lift[k])}
 let bits=chart.port.map(([v,t])=>(z.get(v)??0)^t),checks=0;
 for(let v=0;v<g.types.length;v++){let b=bits.slice(4*v,4*v+4);if(g.types[v]==="E"?b.some(x=>x!==b[0]):b.reduce((s,x)=>s+x,0)!==2)throw Error("physical vertex");checks++}
 for(const [a,b,s] of g.edges){if((bits[a]^bits[b])!==s)throw Error("physical edge");checks++}return {bits:bits.length,checks}
}
module.exports={sha256,nativeChart,eliminate,clauses,probeSolver,independentDPLL,verifyPorts,replay,lift};
