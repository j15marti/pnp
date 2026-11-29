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



function verify(compile,sha,corpus,registry,certs){
 const results=[];
 for(const item of certs){const src=corpus.instances.find(x=>x.id===item.alias),reg=registry.instances.find(x=>x.alias==="EB-"+item.alias),g=compile(src).network,raw=JSON.stringify(g)+"\n";if(sha(raw)!==reg.sha256||reg.sha256!==item.hash||raw.length*8!==item.N||item.N!==reg.N_bits||sha(JSON.stringify(item.certificate)+"\n")!==item.certSHA256)throw Error("source/certificate hash");
   const n=g.types.length*4,pa=Int32Array.from({length:n},(_,i)=>i),par=new Uint8Array(n),ledger={unions:0,findSteps:0,sourceOwners:0,uniqueOwners:0,nodes:0,leaves:0,occupancyTests:0,implications:0,bfsEdges:0,maxDepth:0};
   function find(i){let r=i,s=0;while(pa[r]!==r){s^=par[r];r=pa[r];ledger.findSteps++}let v=i,t=s;while(pa[v]!==v){let q=pa[v],w=par[v];pa[v]=r;par[v]=t;t^=w;v=q;ledger.findSteps++}return [r,s]}
   function join(i,j,s){ledger.unions++;let [a,u]=find(i),[b,v]=find(j);if(a===b){if((u^v)!==s)throw Error("normalization contradiction");return}if(a>b)[a,b]=[b,a];pa[b]=a;par[b]=u^v^s}
   for(const [i,j,s] of g.edges)join(i,j,s);
   for(let i=0;i<g.types.length;i++)if(g.types[i]==="E")for(let j=1;j<4;j++)join(4*i,4*i+j,0);
   const seen=new Set(),rows=[];
   for(let i=0;i<g.types.length;i++)if(g.types[i]==="B"){ledger.sourceOwners++;let row=Array.from({length:4},(_,j)=>find(4*i+j)).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const s=row.map(([v,b])=>2*v+b).join(","),t=row.map(([v,b])=>2*v+(1-b)).sort((a,b)=>a-b).join(",");if(seen.has(s)||seen.has(t))continue;seen.add(s);seen.add(t);rows.push({owner:i,row})}
   ledger.uniqueOwners=rows.length;const degrees=new Map();for(const {row} of rows)for(const [v]of row)degrees.set(v,(degrees.get(v)||0)+1);
   const pivots=new Set();for(const R of rows){const p=R.row.find(([v])=>degrees.get(v)===1);if(!p)throw Error("private pivot missing");R.p=p[0];pivots.add(p[0]);R.live=R.row.filter(([v])=>v!==p[0]);if(new Set(R.live.map(([v])=>v)).size!==3)throw Error("repeated live carriers")}
   const free=[...degrees.keys()].filter(v=>!pivots.has(v)).sort((a,b)=>a-b),id=new Map(free.map((v,i)=>[v,i]));const guard=new Map();
   if(ledger.uniqueOwners!==item.rows||free.length!==item.free)throw Error("chart dimensions");
   function reach(adj,s,t){const seen=new Set([s]),Q=[s];for(let i=0;i<Q.length;i++){if(Q[i]===t)return true;for(const v of adj[Q[i]]){ledger.bfsEdges++;if(!seen.has(v)){seen.add(v);Q.push(v)}}}return false}
   function leaf(node){ledger.leaves++;const adj=Array.from({length:2*free.length},()=>[]);let empty=new Set();for(const R of rows){const u=R.live.map(([v])=>v).filter(v=>!guard.has(v));if(u.length>2)continue;
     for(let mask=0;mask<2**u.length;mask++){let b=new Map(u.map((v,j)=>[v,(mask>>j)&1]));let possible=false;for(let p=0;p<2;p++){let total=0;for(const [v,s]of R.row)total+=(v===R.p?p:guard.has(v)?guard.get(v):b.get(v))^s;ledger.occupancyTests++;if(total===2)possible=true}if(possible)continue;if(!u.length){empty.add(R.owner);continue}
       const a=2*id.get(u[0])+(1-(mask&1)),z=u.length===1?a:2*id.get(u[1])+(1-((mask>>1)&1));adj[a^1].push(z);adj[z^1].push(a);ledger.implications+=2;
     }
   }
   if(node.empty!==undefined){if(!empty.has(node.empty))throw Error("bad empty leaf");return}
   if(node.conflict===undefined||!id.has(node.conflict))throw Error("bad leaf");let i=2*id.get(node.conflict);if(!reach(adj,i,i+1)||!reach(adj,i+1,i))throw Error("missing contradiction paths");
   }
   function walk(node,d){ledger.nodes++;ledger.maxDepth=Math.max(ledger.maxDepth,d);if(node.guard===undefined)return leaf(node);if(!id.has(node.guard)||guard.has(node.guard)||!node.zero||!node.one)throw Error("bad exhaustive guard");guard.set(node.guard,0);walk(node.zero,d+1);guard.set(node.guard,1);walk(node.one,d+1);guard.delete(node.guard)}
   walk(item.certificate,0);if(ledger.nodes!==item.discovery.nodes||ledger.leaves!==item.replay.leaves)throw Error("tree size");results.push({alias:item.alias,hash:item.hash,N:item.N,certSHA256:item.certSHA256,verified:"UNSAT",ledger})
 }
 return results;
}
const fs=require('node:fs');console.log(JSON.stringify(verify(compile,sha,...process.argv.slice(2,5).map(p=>JSON.parse(fs.readFileSync(p,'utf8')))),null,2));
