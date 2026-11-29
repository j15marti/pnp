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

function run(compile,sha,corpus,registry){
 const mod=x=>((x%3)+3)%3;
 function normalize(g){
   const P=4*g.types.length,p=Int32Array.from({length:P},(_,i)=>i),s=new Uint8Array(P);let joins=0;
   function find(a){if(p[a]===a)return [a,0];let [b,v]=find(p[a]);s[a]^=v;p[a]=b;return [b,s[a]]}
   function union(a,b,v){joins++;let [x,i]=find(a),[y,j]=find(b);if(x===y)return (i^j)===v;if(x>y){[x,y]=[y,x];[i,j]=[j,i]}p[y]=x;s[y]=i^j^v;return true}
   for(const [a,b,v] of g.edges)if(!union(a,b,v))return {bad:true,joins};
   for(let i=0;i<g.types.length;i++)if(g.types[i]==="E")for(let j=1;j<4;j++)if(!union(4*i,4*i+j,0))return {bad:true,joins};
   const roots=[],idx=new Map(),map=Array.from({length:P},(_,a)=>{let [r,v]=find(a);if(!idx.has(r)){idx.set(r,roots.length);roots.push(r)}return [idx.get(r),v]});
   const rows=[],seen=new Set();
   for(let i=0;i<g.types.length;i++)if(g.types[i]==="B"){const r=map.slice(4*i,4*i+4).map(([a,v])=>[a,v]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const k=JSON.stringify(r),q=JSON.stringify(r.map(([a,v])=>[a,v^1]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]));if(!seen.has(k)&&!seen.has(q)){seen.add(k);rows.push(r)}}
   return {bad:false,n:roots.length,map,rows,joins};
 }
 function forms(c,reverse=false){
   const n=c.n,degree=new Uint32Array(n),mat=c.rows.map(r=>{const a=new Uint8Array(n);for(const [v,s]of r){a[v]=mod(a[v]+(s?2:1));degree[v]++}return a});
   const order=Array.from({length:n},(_,i)=>i).sort((i,j)=>reverse?degree[j]-degree[i]||j-i:degree[i]-degree[j]||i-j);
   let rank=0,updates=0,scans=0;const piv=[];
   for(const j of order){let k=rank;while(k<mat.length&&!mat[k][j]){k++;scans++}if(k===mat.length)continue;[mat[k],mat[rank]]=[mat[rank],mat[k]];const r=mat[rank];if(r[j]===2)for(let t=0;t<n;t++){r[t]=mod(2*r[t]);updates++}
    for(let q=0;q<mat.length;q++)if(q!==rank&&mat[q][j]){let b=mat[q][j];for(let t=0;t<n;t++){mat[q][t]=mod(mat[q][t]-b*r[t]);updates++}}
    piv.push(j);rank++}
   const ps=new Set(piv),free=order.filter(i=>!ps.has(i)),f=Array.from({length:n},()=>[]);free.forEach((v,j)=>f[v]=[[j,1]]);
   piv.forEach((v,i)=>f[v]=free.flatMap((j,k)=>mat[i][j]?[[k,mod(-mat[i][j])]]:[]));
   return {f,k:free.length,rank,free,updates,scans};
 }
 function anchor(f,k){
   const selected=new Set(),packed=[];let scans=0;
   for(const row of f){const z=row.map(x=>x[0]).filter(i=>{scans++;return !selected.has(i)});for(let j=0;j+2<z.length;j+=3){const t=z.slice(j,j+3);packed.push(t);t.forEach(i=>selected.add(i))}}
   const greedy=new Set();let greedyScans=0;
   while(true){const count=new Uint32Array(k);let active=false;for(const row of f){const rem=row.filter(([i])=>!greedy.has(i));greedyScans+=row.length;if(rem.length>2){active=true;for(const [i]of rem)count[i]++}}if(!active)break;let best=0;for(let i=1;i<k;i++)if(count[i]>count[best])best=i;greedy.add(best)}
   const H=[...(greedy.size<selected.size?greedy:selected)].sort((a,b)=>a-b);
   return {H,packed,packedUpper:selected.size,greedyUpper:greedy.size,scans,greedyScans};
 }
 function twoSAT(n,clauses){
   const g=Array.from({length:2*n},()=>[]),r=g.map(()=>[]);let edges=0;
   const add=(a,b)=>{g[a].push(b);r[b].push(a);edges++};
   for(const [a,b] of clauses){add(a^1,b);add(b^1,a)}
   let seen=new Uint8Array(2*n),ord=[];
   for(let i=0;i<2*n;i++)if(!seen[i]){seen[i]=1;let st=[[i,0]];while(st.length){let a=st[st.length-1],v=a[0];if(a[1]<g[v].length){let w=g[v][a[1]++];if(!seen[w]){seen[w]=1;st.push([w,0])}}else{ord.push(v);st.pop()}}}
   const comp=new Int32Array(2*n).fill(-1);let cc=0;
   for(let i=ord.length-1;i>=0;i--){let v=ord[i];if(comp[v]>=0)continue;comp[v]=cc;let st=[v];while(st.length){let w=st.pop();for(let t of r[w])if(comp[t]<0){comp[t]=cc;st.push(t)}}cc++}
   const x=[];for(let i=0;i<n;i++){if(comp[2*i]===comp[2*i+1])return {x:null,edges};x.push(Number(comp[2*i+1]>comp[2*i]))}
   if(clauses.some(([a,b])=>x[a>>1]!== (a&1)&&x[b>>1]!== (b&1)))throw Error("SCC witness");
   return {x,edges};
 }
 function terminal(F,limit=10){
   const {f,k}=F,A=anchor(f,k),H=A.H,h=new Set(H),hist={};for(const row of f)hist[row.length]=(hist[row.length]||0)+1;
   const out={k,rank:F.rank,hist,anchorCount:H.length,packingLower:A.packed.length,packingUpper:A.packedUpper,greedyUpper:A.greedyUpper,anchorScans:A.scans+A.greedyScans,fieldUpdates:F.updates,fieldScans:F.scans,arms:0,truthTests:0,implicationEdges:0};
   if(f.some(row=>row.length===0))return {...out,status:"UNSAT",reason:"zero coordinate"};
   if(H.length>limit)return {...out,status:"UNKNOWN",reason:"anchor cap"};
   for(let mask=0;mask<2**H.length;mask++){out.arms++;const fix=new Map(H.map((v,i)=>[v,(mask>>i)&1]));let clauses=[],bad=false;
    for(const row of f){let c=0,free=[];for(const [i,a]of row){if(h.has(i))c=mod(c+a*(fix.get(i)?2:1));else free.push([i,a])}if(free.length>2)throw Error("not covered");
     for(let w=0;w<2**free.length;w++){out.truthTests++;let v=c;free.forEach(([,a],j)=>v+=a*((w>>j)&1?2:1));if(mod(v))continue;if(!free.length){bad=true;break}let a=2*free[0][0]+(1-(w&1)),b=free.length===1?a:2*free[1][0]+(1-((w>>1)&1));clauses.push([a,b])}if(bad)break}
    if(bad)continue;const R=twoSAT(k,clauses);out.implicationEdges+=R.edges;if(!R.x)continue;for(const [i,b]of fix)R.x[i]=b;
    const signs=f.map(row=>mod(row.reduce((v,[i,a])=>v+a*(R.x[i]?2:1),0)));if(signs.some(v=>!v))throw Error("bad form witness");return {...out,status:"SAT",signs};
   }return {...out,status:"UNSAT"};
 }
 function nativeCheck(g,c,signs){const b=c.map.map(([i,s])=>Number(signs[i]===2)^s);return g.edges.every(([a,d,s])=>(b[a]^b[d])===s)&&g.types.every((t,i)=>{const a=b.slice(4*i,4*i+4);return t==="E"?a.every(v=>v===a[0]):a.reduce((s,v)=>s+v,0)===2})}
 function cnfSolve(dimacs,cap=100000){let rows=dimacs.trim().split("\n");let n=+rows.shift().split(" ")[2];const C=rows.map(r=>r.split(/\s+/).map(Number).slice(0,-1));let nodes=0,tests=0;
  function solve(x){if(++nodes>cap)return "UNKNOWN";while(true){let changed=false,score=new Uint32Array(n+1),all=true;for(const row of C){let open=[],hit=false;for(const l of row){tests++;const v=x[Math.abs(l)];if(v===-1)open.push(l);else if(v===Number(l>0)){hit=true;break}}if(hit)continue;all=false;if(!open.length)return "UNSAT";if(open.length===1){const l=open[0];x[Math.abs(l)]=Number(l>0);changed=true}else for(const l of open)score[Math.abs(l)]++}if(all)return "SAT";if(changed)continue;let i=1;for(let j=2;j<=n;j++)if(score[j]>score[i])i=j;if(!score[i])throw Error("branch");let y=x.slice();y[i]=0;let a=solve(y);if(a==="SAT"||a==="UNKNOWN")return a;x[i]=1;return solve(x)}}
  return {status:solve(new Int8Array(n+1).fill(-1)),nodes,tests};
 }
 function nativeExact(c,cap=30000){
   let F=c.rows.map(row=>{const v=[...new Set(row.map(r=>r[0]))].sort((a,b)=>a-b);let r=[];for(let i=0;i<2**v.length;i++)if(row.reduce((z,[a,s])=>z+(((i>>v.indexOf(a))&1)^s),0)===2)r.push(i);return {v,r}});
   let joins=0,tupleTests=0,projections=0,nodes=0,scans=0;
   // exact existential variable projection, bounded local scope, all factors involving the variable included
   while(true){let best=null;const occ=Array.from({length:c.n},()=>[]);F.forEach((f,i)=>f.v.forEach(v=>occ[v].push(i)));
    for(let v=0;v<c.n;v++){let I=occ[v];if(!I.length)continue;let V=[...new Set(I.flatMap(i=>F[i].v))].sort((a,b)=>a-b);scans+=I.length;if(V.length<=7&&(!best||V.length<best.V.length||V.length===best.V.length&&I.length<best.I.length))best={v,I,V}}
    if(!best)break;let {v,I,V}=best,U=V.filter(i=>i!==v),R=new Set();for(let a=0;a<2**V.length;a++){let ok=true;for(let i of I){let f=F[i],w=0;for(let j=0;j<f.v.length;j++)w|=((a>>V.indexOf(f.v[j]))&1)<<j;tupleTests++;if(!f.r.includes(w)){ok=false;break}}if(ok){let w=0;U.forEach((u,j)=>w|=((a>>V.indexOf(u))&1)<<j);R.add(w)}}joins++;projections++;if(!R.size)return {status:"UNSAT",joins,tupleTests,projections,nodes,scans};const drop=new Set(I);F=F.filter((_,i)=>!drop.has(i));if(R.size!==2**U.length)F.push({v:U,r:[...R]})
   }
   function dfs(x){if(++nodes>cap)return "UNKNOWN";while(true){let changed=false;let score=new Uint32Array(c.n);let all=true;
    for(const {v,r}of F){let supp=new Uint8Array(v.length),count=0;for(const w of r){tupleTests++;if(v.every((a,j)=>x[a]===-1||x[a]===((w>>j)&1))){count++;v.forEach((a,j)=>supp[j]|=1<<((w>>j)&1))}}if(!count)return "UNSAT";for(let j=0;j<v.length;j++)if(x[v[j]]===-1){all=false;score[v[j]]++;if(supp[j]===1||supp[j]===2){x[v[j]]=supp[j]===1?0:1;changed=true}}}
    if(all)return "SAT";if(changed)continue;let i=0;for(let j=1;j<c.n;j++)if(score[j]>score[i])i=j;if(!score[i])throw Error("branch");let y=x.slice();y[i]=0;let a=dfs(y);if(a!=="UNSAT")return a;x[i]=1;return dfs(x)}}
   return {status:dfs(new Int8Array(c.n).fill(-1)),joins,tupleTests,projections,nodes,scans,residualFactors:F.length};
 }
 if(sha("abc")!=="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"||sha("")!=="e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855")throw Error("SHA vectors");
 const roots=[];
 for(const alias of ["JOINT-24","RANDOM-3CNF-40"]){let src=corpus.instances.find(z=>z.id===alias),reg=registry.instances.find(z=>z.alias==="EB-"+alias),G=compile(src),bytes=JSON.stringify(G.network)+"\n",map=JSON.stringify(G.source_map)+"\n";if(sha(bytes)!==reg.sha256||bytes.length*8!==reg.N_bits||sha(src.dimacs)!==reg.source_cnf.sha256||sha(map)!==reg.source_map_sha256)throw Error("authentication "+alias);
  let c=normalize(G.network);if(c.bad)throw Error("unexpected signed contradiction");let A=terminal(forms(c)),B=terminal(forms(c,true));for(const t of [A,B])if(t.status==="SAT"&&!nativeCheck(G.network,c,t.signs))throw Error("native check");let exact=nativeExact(c);let cnf=cnfSolve(src.dimacs);roots.push({alias,hash:reg.sha256,N:reg.N_bits,cnfHash:reg.source_cnf.sha256,mapHash:reg.source_map_sha256,n:c.n,rows:c.rows.length,joins:c.joins,lowDegree:A,highDegree:B,exact,cnf});
 }
 // independently enumerate physical edges on strict K5 controls
 let seed=20261128;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed}
 const controls={count:0,SAT:0,UNSAT:0,UNKNOWN:0,errors:0,anchorHistogram:{},branches:0};
 for(let t=0;t<128;t++){const types=Array.from({length:5},()=>rand()>>>31?"E":"B"),edges=[],u=[0,0,0,0,0];for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)edges.push([4*i+u[i]++,4*j+u[j]++,rand()>>>31]);const g={types,edges};let yes=false;
  for(let w=0;w<1024&&!yes;w++){const b=new Uint8Array(20);edges.forEach(([a,d,s],i)=>{b[a]=(w>>i)&1;b[d]=b[a]^s});yes=types.every((q,i)=>{let z=b.slice(4*i,4*i+4);return q==="E"?z.every(v=>v===z[0]):z.reduce((s,v)=>s+v,0)===2})}
  const c=normalize(g),T=c.bad?{status:"UNSAT",anchorCount:0,arms:0}:terminal(forms(c));if(T.status==="SAT"&&!nativeCheck(g,c,T.signs))throw Error("control witness");controls.count++;controls[T.status]++;controls.branches+=T.arms;controls.anchorHistogram[T.anchorCount]=(controls.anchorHistogram[T.anchorCount]||0)+1;if(T.status!==(yes?"SAT":"UNSAT"))controls.errors++;
 }
 // high dimensional homogeneous sign chart: one shared anchor yields 2SAT after gauge.
 // each row a+b+c !=0 encodes NAE; SAT planted b=-anchor, c arbitrary.
 // NO core uses all four signed pairs of two free coordinates with common anchor.
 const scale=[];
 for(const k of [16,64,256,1024])for(const no of [false,true]){let f=Array.from({length:k},(_,i)=>[[i,1]]);for(let i=1;i+1<k;i++)f.push([[0,1],[i,1],[i+1,1]]);if(no)for(let a of [1,2])for(let b of [1,2])f.push([[0,1],[1,a],[2,b]]);let T=terminal({f,k,rank:0,updates:0,scans:0});if(T.status!==(no?"UNSAT":"SAT"))throw Error("scale");delete T.signs;scale.push({k,no,...T})}
 return {roots,controls,scale,scope:"source-only native table elimination and exact search are finite baselines; thin-chart terminal cap 10; controls are deterministic; no universal polynomial bound"};
}
const fs=require('node:fs');console.log(JSON.stringify(run(compile,sha,JSON.parse(fs.readFileSync(process.argv[2],'utf8')),JSON.parse(fs.readFileSync(process.argv[3],'utf8'))),null,2));
