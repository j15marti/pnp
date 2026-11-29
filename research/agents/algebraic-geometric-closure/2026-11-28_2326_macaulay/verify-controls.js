const fs=require('node:fs');
function check(g,p,certs){
 const n=g.types.length*4,adj=Array.from({length:n},()=>[]),root=new Int32Array(n).fill(-1),sign=new Uint8Array(n);
 function e(a,b,s){adj[a].push([b,s]);adj[b].push([a,s])}for(const [a,b,s]of g.edges)e(a,b,s);for(let i=0;i<g.types.length;i++)if(g.types[i]==="E")for(let j=1;j<4;j++)e(4*i,4*i+j,0);
 let edgeScans=0,ownerChecks=0,localNodes=0,termChecks=0;
 for(let i=0;i<n;i++)if(root[i]<0){root[i]=i;let q=[i];for(let j=0;j<q.length;j++){let v=q[j];for(const [w,s]of adj[v]){edgeScans++;let a=sign[v]^s;if(root[w]<0){root[w]=i;sign[w]=a;q.push(w)}else if(root[w]!==i||sign[w]!==a)throw Error("wire parity")}}}
 const checked=new Set();
 function testClause(i){if(checked.has(i))return;const C=p.clauses[i],a=new Map([[p.gauge,0]]),rows=C.owners.map(v=>{if(g.types[v]!=="B")throw Error("owner");return Array.from({length:4},(_,j)=>[root[4*v+j],sign[4*v+j]])});
 for(const [v,b]of C.c){let u=p.vars[v];if(a.has(u)&&a.get(u)!==b)throw Error("guard clash");a.set(u,b)}
 let vars=[...new Set(rows.flatMap(r=>r.map(x=>x[0])))].filter(v=>!a.has(v));if(vars.length>22)throw Error("local owner scope cap");function search(k){localNodes++;for(let r of rows){let l=0,u=0;for(let [v,s]of r){if(!a.has(v))u++;else l+=a.get(v)^s}if(l>2||l+u<2)return false}if(k===vars.length)return true;for(let b=0;b<2;b++){a.set(vars[k],b);if(search(k+1))return true}a.delete(vars[k]);return false}
 if(search(0))throw Error("invalid projected clause "+i);checked.add(i);ownerChecks++}
 function toggle(s,x){if(s.has(x))s.delete(x);else s.add(x)}
 function verifyIdentity(proof,expected){let sum=new Set();for(const [i,m]of proof){testClause(i);let terms=new Set([BigInt(m)]);for(const [v,b]of p.clauses[i].c){let t=new Set();for(const a of terms){toggle(t,a|(1n<<BigInt(v)));if(!b)toggle(t,a)}terms=t}for(const a of terms){toggle(sum,a);termChecks++}}
 if(sum.size!==expected.size||[...sum].some(x=>!expected.has(x)))throw Error("syzygy mismatch")}
 for(const d of certs){if(!d)continue;if(d.cert)verifyIdentity(d.cert,new Set([0n]));for(const A of d.affine){let b=BigInt(A.bits),expected=new Set();if(b&1n)expected.add(0n);for(let i=0;i<p.vars.length;i++)if((b>>BigInt(i+1))&1n)expected.add(1n<<BigInt(i));verifyIdentity(A.proof,expected)}}
 return {edgeScans,ownerChecks,localNodes,termChecks}
}
function prism(k,odd){let E=[],adj=Array.from({length:2*k},()=>[]);function edge(a,b){E.push([a,b]);adj[a].push(E.length);adj[b].push(E.length)}for(let i=0;i<k;i++){edge(i,(i+1)%k);edge(i+k,(i+1)%k+k);edge(i,i+k)}let C=[];for(let i=0;i<2*k;i++)for(let m=0;m<8;m++){let parity=((m&1)^((m>>1)&1)^((m>>2)&1));if(parity===+(odd&&i===0))continue;C.push(adj[i].map((v,j)=>((m>>j)&1)?-v:v))}return {nvars:E.length,dimacs:`p cnf ${E.length} ${C.length}\n`+C.map(c=>c.join(" ")+" 0").join("\n")+"\n"}}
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
function project(g){
 let n=g.types.length*4,p=Int32Array.from({length:n},(_,i)=>i),s=new Uint8Array(n),unions=0,steps=0;
 function find(i){let r=i,t=0;while(p[r]!==r){t^=s[r];r=p[r];steps++}return [r,t]}
 function join(i,j,t){unions++;let [a,u]=find(i),[b,v]=find(j);if(a===b){if((u^v)!==t)throw Error("inconsistent wires");return}if(a>b)[a,b]=[b,a];p[b]=a;s[b]=u^v^t}
 for(const [a,b,t] of g.edges)join(a,b,t);for(let i=0;i<g.types.length;i++)if(g.types[i]==="E")for(let j=1;j<4;j++)join(4*i,4*i+j,0);
 let rows=[],keys=new Set();for(let i=0;i<g.types.length;i++)if(g.types[i]==="B"){let r=Array.from({length:4},(_,j)=>find(i*4+j)).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);let a=r.map(([v,t])=>2*v+t).join(),b=r.map(([v,t])=>2*v+1-t).sort((x,y)=>x-y).join();if(keys.has(a)||keys.has(b))continue;keys.add(a);keys.add(b);rows.push({owner:i,r})}
 let occ=new Map();for(const {r} of rows)for(const [v]of r)occ.set(v,(occ.get(v)||0)+1);
 let gauge=[...occ].sort((a,b)=>b[1]-a[1]||a[0]-b[0])[0][0]; // global complement symmetry
 let relations=[],elims=[],tests=0;
 for(const {r,owner} of rows){let priv=r.find(([v])=>occ.get(v)===1);let vs=[...new Set(r.map(x=>x[0]).filter(v=>v!==gauge&&v!==priv?.[0]))].sort((a,b)=>a-b),ok=[];
 for(let m=0;m<2**vs.length;m++){let hit=false;for(let k=0;k<(priv?2:1);k++){tests++;let sum=r.reduce((z,[v,t])=>z+((v===gauge?0:v===priv?.[0]?k:(m>>vs.indexOf(v))&1)^t),0);if(sum===2)hit=true}if(hit)ok.push(m)}
 if(priv)elims.push({v:priv[0],owners:[owner]});relations.push({vs,ok,owners:[owner]})}
 // exact bounded-scope existential joins. Include every variable's incident relation, never just a subset.
 let joins=0;
 while(true){let incid=new Map();for(let i=0;i<relations.length;i++)for(const v of relations[i].vs){if(!incid.has(v))incid.set(v,[]);incid.get(v).push(i)}
 let best=null;for(const [v,ids] of incid){if(ids.length>2)continue;let vs=[...new Set(ids.flatMap(i=>relations[i].vs))].filter(w=>w!==v).sort((a,b)=>a-b);if(vs.length>4)continue;if(!best||vs.length<best.vs.length||(vs.length===best.vs.length&&v<best.v))best={v,ids,vs}}
 if(!best)break;let {v,ids,vs}=best,old=ids.map(i=>relations[i]),ok=[];for(let m=0;m<2**vs.length;m++){let hit=false;for(let k=0;k<2;k++){tests++;if(old.every(R=>R.ok.includes(R.vs.reduce((z,w,j)=>z+((w===v?k:(m>>vs.indexOf(w))&1)<<j),0))))hit=true}if(hit)ok.push(m)}
 let owners=old.flatMap(r=>r.owners);elims.push({v,owners});relations=relations.filter((_,i)=>!ids.includes(i));relations.push({vs,ok,owners});joins++}
 // minimal forbidden subcubes, clause falsification assignments.
 let vars=[...new Set(relations.flatMap(r=>r.vs))].sort((a,b)=>a-b),idx=new Map(vars.map((v,i)=>[v,i])),clauses=[],clKeys=new Set();
 for(const R of relations){for(let mask=0;mask<2**R.vs.length;mask++){for(let val=0;val<2**R.vs.length;val++){if(val&~mask)continue;if(R.ok.some(a=>(a&mask)===val))continue;let minimal=true;for(let j=0;j<R.vs.length;j++)if(mask&(1<<j)){let m=mask^(1<<j);if(!R.ok.some(a=>(a&m)===(val&m)))minimal=false}if(!minimal)continue;let c=R.vs.flatMap((v,j)=>mask&(1<<j)?[[idx.get(v),(val>>j)&1]]:[]);let key=JSON.stringify(c);if(!clKeys.has(key)){clKeys.add(key);clauses.push({c,owners:R.owners})}}}}
 return {vars,clauses,gauge,elims,ledger:{unions,steps,rows:rows.length,joins,tests,relations:relations.length}}
}
function macaulay(n,clauses,D,limit=2000000){
 // Boolean quotient F2[x]/(x_i^2-x_i). Clause falsifier = product of x_i for assigned 1 and (1+x_i) for assigned 0.
 // Canonical columns sorted by degree then lexicographic index; high degree pivots first.
 let masks=[],index=new Map();function enumM(k,start,mask){if(!k){index.set(mask,masks.length);masks.push(mask);return}for(let i=start;i<=n-k;i++)enumM(k-1,i+1,mask|(1n<<BigInt(i)))}for(let d=0;d<=D;d++)enumM(d,0,0n);
 let basis=new Map(),ops=0,rows=0,descriptors=[],peak=0,contr=null,stopped=false;
 function polynomial(c){let terms=new Set([0n]);for(const [v,b] of c){let m=1n<<BigInt(v),t=new Set();function flip(x){if(t.has(x))t.delete(x);else t.add(x)}for(const x of terms){flip(x|m);if(!b)flip(x)}terms=t}return terms}
 function encode(terms,m){let out=0n;for(const x of terms){let i=index.get(x|m);if(i===undefined)throw Error("degree");out^=1n<<BigInt(i)}return out}
 const polys=clauses.map(({c})=>polynomial(c));const deg=clauses.map(({c})=>c.length);
 function add(i,m){let r=encode(polys[i],m),w=1n<<BigInt(rows);descriptors.push([i,m.toString()]);rows++;while(r){if(++ops>limit){stopped=true;return}let k=r.toString(2).length-1;if(k===0){contr=w;return}let b=basis.get(k);if(!b){basis.set(k,[r,w]);peak=Math.max(peak,basis.size);return}r^=b[0];w^=b[1]}}
 // Full conventional bounded degree multipliers, ordered by multiplier degree.
 for(let d=0;d<=D&&!contr&&!stopped;d++){for(let i=0;i<clauses.length&&!contr&&!stopped;i++){if(deg[i]+d>D)continue;function visit(k,start,m){if(contr||stopped)return;if(!k){add(i,m);return}for(let j=start;j<=n-k&&!contr&&!stopped;j++)visit(k-1,j+1,m|(1n<<BigInt(j)))}visit(d,0,0n)}}
 let cert=null,checkOps=0;if(contr){cert=[];let r=0n;for(let j=0;j<rows;j++)if((contr>>BigInt(j))&1n){let [i,m]=descriptors[j];cert.push([i,m]);r^=encode(polynomial(clauses[i].c),BigInt(m));checkOps++}if(r!==1n)throw Error("certificate failed")}
 let affine=[];for(const [k,[r,w]]of basis)if(k<=n){let proof=[];for(let j=0;j<rows;j++)if((w>>BigInt(j))&1n)proof.push(descriptors[j]);let r2=0n;for(const [i,m]of proof)r2^=encode(polynomial(clauses[i].c),BigInt(m));if(r2!==r)throw Error("affine cert");affine.push({bits:r.toString(),proof})}
 return {D,n,columns:masks.length,rows,ops,rank:basis.size,peak,stopped,cert,checkOps,affine}
}

const [corpus,results]=process.argv.slice(2).map(p=>JSON.parse(fs.readFileSync(p,'utf8')));for(const a of results){const g=compile(corpus.instances.find(x=>x.id===a.alias)).network;console.log(a.alias,check(g,a.projection,[a.d3,a.d4]));}for(const k of [3,5,8])for(const odd of [false,true]){const g=compile(prism(k,odd)).network,p=project(g),d=macaulay(p.vars.length,p.clauses,3);console.log(k,odd,!!d.cert,check(g,p,[d]));}
