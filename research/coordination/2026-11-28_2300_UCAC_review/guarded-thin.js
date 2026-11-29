function sha(s){
  const K=[],H=[];for(let p=2;K.length<64;p++){let prime=true;for(let i=2;i*i<=p;i++)if(p%i===0){prime=false;break}if(prime){if(H.length<8)H.push((Math.sqrt(p)%1*4294967296)|0);K.push((Math.cbrt(p)%1*4294967296)|0)}}
  const n=s.length, a=new Uint8Array(Math.ceil((n+9)/64)*64);for(let i=0;i<n;i++){if(s.charCodeAt(i)>127)throw Error("nonASCII");a[i]=s.charCodeAt(i)}a[n]=128;let bits=n*8;for(let i=0;i<8;i++){a[a.length-1-i]=bits%256;bits=Math.floor(bits/256)}
  const w=new Int32Array(64), R=(x,n)=>(x>>>n)|(x<<(32-n));
  for(let o=0;o<a.length;o+=64){for(let i=0;i<16;i++)w[i]=(a[o+4*i]<<24)|(a[o+4*i+1]<<16)|(a[o+4*i+2]<<8)|a[o+4*i+3];for(let i=16;i<64;i++){let x=w[i-15],y=w[i-2];w[i]=(w[i-16]+(R(x,7)^R(x,18)^(x>>>3))+w[i-7]+(R(y,17)^R(y,19)^(y>>>10)))|0}
  let [A,B,C,D,E,F,G,J]=H;for(let i=0;i<64;i++){let t=(J+(R(E,6)^R(E,11)^R(E,25))+((E&F)^(~E&G))+K[i]+w[i])|0, u=((R(A,2)^R(A,13)^R(A,22))+((A&B)^(A&C)^(B&C)))|0;[A,B,C,D,E,F,G,J]=[(t+u)|0,A,B,C,(D+t)|0,E,F,G]}[A,B,C,D,E,F,G,J].forEach((x,i)=>H[i]=(H[i]+x)|0)}
  return H.map(x=>(x>>>0).toString(16).padStart(8,"0")).join("")
}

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


function guarded(compile,sha,corpus,registry){
 function chart(g){
   const P=4*g.types.length,adj=Array.from({length:P},()=>[]);const put=(a,b,s)=>{adj[a].push([b,s]);adj[b].push([a,s])};
   for(const [a,b,s] of g.edges)put(a,b,s);
   for(let v=0;v<g.types.length;v++)if(g.types[v]==="E")for(let j=1;j<4;j++)put(4*v,4*v+j,0);
   const R=new Int32Array(P).fill(-1),S=new Uint8Array(P),roots=[];let visits=0;
   for(let v=0;v<P;v++)if(R[v]<0){let id=roots.length;roots.push(v);R[v]=id;let q=[v];for(let j=0;j<q.length;j++){let x=q[j];for(const [y,s]of adj[x]){visits++;if(R[y]<0){R[y]=id;S[y]=S[x]^s;q.push(y)}else if(R[y]!==id||S[y]!== (S[x]^s))throw Error("signed conflict")}}}
   const seen=new Set(),rows=[];
   for(let v=0;v<g.types.length;v++)if(g.types[v]==="B"){let p=Array.from({length:4},(_,j)=>[R[4*v+j],S[4*v+j]]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);let k=JSON.stringify(p),l=JSON.stringify(p.map(([i,s])=>[i,s^1]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]));if(!seen.has(k)&&!seen.has(l)){rows.push({owner:v,p});seen.add(k)}}
   let d=new Uint32Array(roots.length);for(const row of rows)for(const [v]of row.p)d[v]++;
   const piv=new Set();
   for(const row of rows){let p=row.p.find(([i])=>d[i]===1);if(!p)return null;row.pivot=p[0];piv.add(p[0]);row.f=row.p.filter(([i])=>i!==p[0]);if(row.f.length!==3||new Set(row.f.map(([i])=>i)).size!==3)throw Error("not distinct")}
   const free=roots.map((_,i)=>i).filter(i=>!piv.has(i)),fi=new Map(free.map((v,i)=>[v,i]));
   rows.forEach(r=>r.f=r.f.map(([v,s])=>[fi.get(v),s]));
   return {roots,R,S,rows,free,fi,visits};
 }
 function makeGraph(c,assign,checker=false){
   const n=c.free.length,adj=Array.from({length:2*n},()=>[]),rev=adj.map(()=>[]);let rows=0,tests=0,edges=0,uncovered=0,counts=new Uint32Array(n);
   function add(a,b){adj[a].push(b);rev[b].push(a);edges++}
   for(const row of c.rows){
     const rem=row.f.filter(([v])=>assign[v]<0);
     if(rem.length>2){uncovered++;for(const [v]of rem)counts[v]++;continue}
     rows++;for(let w=0;w<2**rem.length;w++){
       let t=0,values=new Map(rem.map(([v],j)=>[v,(w>>j)&1]));
       for(const [v,s]of row.f){let b=assign[v]>=0?assign[v]:values.get(v);t+=b^s}
       // Producer uses nonzero GF3 sum; checker separately tests all two pivot values.
       let ok;
       if(!checker)ok=((3-2*t)%3)!==0;
       else {ok=false;for(let p=0;p<2;p++){tests++;if(t+p===2)ok=true}}
       tests++;
       if(ok)continue;
       if(!rem.length)return {empty:true,owner:row.owner,rows,tests,edges,uncovered,counts};
       let a=2*rem[0][0]+1-(w&1),b=rem.length===1?a:2*rem[1][0]+1-((w>>1)&1);
       add(a^1,b);add(b^1,a)
     }
   }
   return {adj,rev,rows,tests,edges,uncovered,counts}
 }
 function scc(G){
   const {adj,rev}=G;let seen=new Uint8Array(adj.length),ord=[],visits=0;
   for(let i=0;i<adj.length;i++)if(!seen[i]){seen[i]=1;let st=[[i,0]];while(st.length){let p=st[st.length-1];if(p[1]<adj[p[0]].length){let v=adj[p[0]][p[1]++];visits++;if(!seen[v]){seen[v]=1;st.push([v,0])}}else{ord.push(p[0]);st.pop()}}}
   let comp=new Int32Array(adj.length).fill(-1),cc=0;
   for(let i=ord.length-1;i>=0;i--){let v=ord[i];if(comp[v]>=0)continue;comp[v]=cc++;let st=[v];while(st.length){let u=st.pop();for(let w of rev[u]){visits++;if(comp[w]<0){comp[w]=comp[u];st.push(w)}}}}
   let x=[];for(let i=0;i<adj.length/2;i++){if(comp[2*i]===comp[2*i+1])return {conflict:i,visits};x.push(Number(comp[2*i+1]>comp[2*i]))}
   return {x,visits};
 }
 function solve(c,cap=4096){
   const assign=new Int8Array(c.free.length).fill(-1);let ledger={nodes:0,graphRows:0,truthTests:0,edges:0,visits:0,maxDepth:0};
   function dfs(depth){if(ledger.nodes>=cap)return {status:"UNKNOWN"};ledger.nodes++;ledger.maxDepth=Math.max(ledger.maxDepth,depth);let G=makeGraph(c,assign);ledger.graphRows+=G.rows;ledger.truthTests+=G.tests;ledger.edges+=G.edges;
     if(G.empty)return {status:"UNSAT",tree:{empty:G.owner}};
     let S=scc(G);ledger.visits+=S.visits;if(S.conflict!==undefined)return {status:"UNSAT",tree:{conflict:c.roots[c.free[S.conflict]]}};
     if(!G.uncovered){let x=S.x;for(let i=0;i<x.length;i++)if(assign[i]>=0)x[i]=assign[i];if(c.rows.some(r=>{let t=r.f.reduce((z,[v,s])=>z+(x[v]^s),0);return t===0||t===3}))throw Error("invalid chart SAT");return {status:"SAT",x}}
     let best=-1;for(let i=0;i<G.counts.length;i++)if(assign[i]<0&&(best<0||G.counts[i]>G.counts[best]))best=i;if(best<0||G.counts[best]===0)throw Error("uncovered row");
     assign[best]=0;let a=dfs(depth+1);if(a.status!=="UNSAT"){assign[best]=-1;return a}assign[best]=1;let b=dfs(depth+1);assign[best]=-1;if(b.status!=="UNSAT")return b;
     return {status:"UNSAT",tree:{guard:c.roots[c.free[best]],zero:a.tree,one:b.tree}}
   }
   return {...dfs(0),ledger}
 }
 // Independent leaf replay: reconstruct binary clauses via integer occupancy,
 // not GF3; reachability by queue traversal, not SCC. Check both guard arms.
 function replay(c,tree){const assign=new Int8Array(c.free.length).fill(-1),ids=new Map(c.free.map((v,i)=>[c.roots[v],i]));const L={nodes:0,leaves:0,truthTests:0,graphRows:0,edges:0,bfsEdges:0,maxDepth:0};
   function path(g,a,b){const seen=new Uint8Array(g.length);seen[a]=1;let q=[a];for(let i=0;i<q.length;i++){if(q[i]===b)return true;for(let v of g[q[i]]){L.bfsEdges++;if(!seen[v]){seen[v]=1;q.push(v)}}}return false}
   function check(t,d){L.nodes++;L.maxDepth=Math.max(L.maxDepth,d);if(t.guard!==undefined){let i=ids.get(t.guard);if(i===undefined||assign[i]>=0||!t.zero||!t.one)throw Error("invalid cover");assign[i]=0;check(t.zero,d+1);assign[i]=1;check(t.one,d+1);assign[i]=-1;return}
     L.leaves++;const G=makeGraph(c,assign,true);L.truthTests+=G.tests;L.graphRows+=G.rows;L.edges+=G.edges;
     if(t.empty!==undefined){if(!G.empty||G.owner!==t.empty)throw Error("empty mismatch");return}
     let i=ids.get(t.conflict);if(i===undefined||G.empty||!path(G.adj,2*i,2*i+1)||!path(G.adj,2*i+1,2*i))throw Error("bad contradiction");
   }check(tree,0);return L}
 const out=[];
 for(const alias of ["JOINT-24","RANDOM-3CNF-40"]){const x=corpus.instances.find(z=>z.id===alias),r=registry.instances.find(z=>z.alias==="EB-"+alias),g=compile(x),str=JSON.stringify(g.network)+"\n";
   if(sha(str)!==r.sha256||str.length*8!==r.N_bits||sha(x.dimacs)!==r.source_cnf.sha256||sha(JSON.stringify(g.source_map)+"\n")!==r.source_map_sha256)throw Error("authentication");
   const c=chart(g.network);if(!c){out.push({alias,status:"UNKNOWN","reason":"no private-pivot chart"});continue}
   const S=solve(c);const item={alias,hash:r.sha256,N:r.N_bits,originalPorts:4*g.network.types.length,normalized:c.roots.length,rows:c.rows.length,free:c.free.length,normalizationVisits:c.visits,status:S.status,discovery:S.ledger};
   if(S.status==="UNSAT"){item.certificate=S.tree;item.replay=replay(c,S.tree);item.certSHA256=sha(JSON.stringify(S.tree)+"\n")}
   if(S.status==="SAT"){let bits=new Uint8Array(c.roots.length);c.free.forEach((v,i)=>bits[v]=S.x[i]);for(let row of c.rows){let t=row.f.reduce((z,[v,s])=>z+(S.x[v]^s),0);let pivotSign=row.p.find(([v])=>v===row.pivot)[1];bits[row.pivot]=(2-t)^pivotSign}let raw=Array.from(c.R,(r,i)=>bits[r]^c.S[i]);if(!g.network.edges.every(([u,v,s])=>(raw[u]^raw[v])===s)||!g.network.types.every((t,v)=>{let p=raw.slice(4*v,4*v+4);return t==="E"?p.every(b=>b===p[0]):p.reduce((a,b)=>a+b,0)===2}))throw Error("physical lift");item.physicalWitness=raw}
   out.push(item);
 }return out;
}
const fs=require('node:fs');console.log(JSON.stringify(guarded(compile,sha,JSON.parse(fs.readFileSync(process.argv[2],'utf8')),JSON.parse(fs.readFileSync(process.argv[3],'utf8'))),null,2));
