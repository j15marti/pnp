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
function experiment(net,limit=10000000){
 let work=0;const ledger={};let phase="closure";function tick(n=1){if(work+n>limit)throw Error("CAP");work+=n;ledger[phase]=(ledger[phase]||0)+n}
 const n=net.types.length*4,adj=Array.from({length:n},()=>[]),root=new Int32Array(n).fill(-1),sign=new Uint8Array(n);
 const add=(a,b,s)=>{adj[a].push([b,s]);adj[b].push([a,s]);tick()};for(let [a,b,s] of net.edges)add(a,b,s);for(let v=0;v<net.types.length;v++)if(net.types[v]==="E")for(let j=1;j<4;j++)add(4*v,4*v+j,0);
 for(let p=0;p<n;p++)if(root[p]<0){root[p]=p;let Q=[p];while(Q.length){let a=Q.pop();for(let [b,s] of adj[a]){tick();if(root[b]<0){root[b]=p;sign[b]=sign[a]^s;Q.push(b)}else if(root[b]!==p||sign[b]!== (sign[a]^s))return {decision:"UNSAT-transport",ledger,work}}}}
 let raw=[],ded=new Map();for(let v=0;v<net.types.length;v++)if(net.types[v]==="B"){let ports=Array.from({length:4},(_,j)=>[root[4*v+j],sign[4*v+j]]),scope=[...new Set(ports.map(p=>p[0]))].sort((a,b)=>a-b),mask=0;
 for(let w=0;w<2**scope.length;w++){tick(4);if(ports.reduce((a,[p,s])=>a+(((w>>scope.indexOf(p))&1)^s),0)===2)mask|=1<<w}
 if(!mask)return {decision:"UNSAT-empty-row",ledger,work};let row={ports,scope,mask,owners:[v]};raw.push(row);let key=JSON.stringify([scope,mask]);if(!ded.has(key))ded.set(key,{...row,owners:[]});ded.get(key).owners.push(v)}
 let rows=[...ded.values()],forced=[];for(let r of rows)for(let j=0;j<r.scope.length;j++){let d=0;for(let w=0;w<2**r.scope.length;w++){tick();if((r.mask>>>w)&1)d|=1<<((w>>j)&1)}if(d!==3)forced.push([r.scope[j],d===2?1:0])}
 if(forced.length)return {decision:"UNKNOWN-forced-unimplemented",forced,ledger,work};
 function project(R,name){
 phase=name+"-projection";let occ=new Map();for(let i=0;i<R.length;i++)for(let [v] of R[i].ports){tick();if(!occ.has(v))occ.set(v,[]);occ.get(v).push(i)}
 let H=new Set([...occ].filter(([v,a])=>a.length>2).map(([v])=>v)),V=[...occ.keys()].sort((a,b)=>a-b),ord=V.filter(v=>!H.has(v)).concat(V.filter(v=>H.has(v))),ix=new Map(ord.map((v,i)=>[v,i])),basis=new Map(),proj=0;
 for(let r of R){let a=0n,b=0;for(let [v,s] of r.ports){a^=1n<<BigInt(ix.get(v));b^=s}while(a){tick();let k=a&-a;if(!basis.has(k)){basis.set(k,[a,b]);break}let [x,y]=basis.get(k);a^=x;b^=y}if(!a&&b)return {decision:"UNSAT-parity",high:H.size}}
 let lowCount=V.length-H.size;for(let k of basis.keys())if(k>=1n<<BigInt(lowCount))proj++;
 let graph=R.map(()=>[]);for(let [v,a] of occ)if(!H.has(v)&&a.length===2){let [i,j]=a;if(i===j)return {decision:"UNKNOWN-loop",high:H.size};graph[i].push([j,v]);graph[j].push([i,v])}
 let seen=new Set(),tables=[],F=[],dense=0,maxI=0,maxB=0,cycles=0;
 // Exact interval/count message: local independent physical low incidences, including signed child messages.
 for(let start=0;start<R.length;start++)if(!seen.has(start)){
  let order=[],par=new Map([[start,[-1,-1]]]),Q=[start];seen.add(start);let cycle=false;
  while(Q.length){let u=Q.pop();order.push(u);for(let [v,k] of graph[u]){tick();if(par.get(u)[0]===v&&par.get(u)[1]===k)continue;if(seen.has(v)){cycle=true;continue}seen.add(v);par.set(v,[u,k]);Q.push(v)}}
  let vars=[...new Set(order.flatMap(i=>R[i].scope))].sort((a,b)=>a-b),B=vars.filter(v=>H.has(v)),I=vars.filter(v=>!H.has(v));maxI=Math.max(maxI,I.length);maxB=Math.max(maxB,B.length);
  if(cycle||B.length>12){cycles++;continue}
  let allowed=[],bi=new Map(B.map((v,i)=>[v,i])),reverse=order.slice().reverse();
  for(let w=0;w<2**B.length;w++){
   let msg=new Map();
   for(let u of reverse){let row=R[u],parent=par.get(u)[1],children=new Map(graph[u].filter(([v])=>par.get(v)?.[0]===u).map(([v,k])=>[k,v])),out=[null,null];
    for(let pin=0;pin<(parent<0?1:2);pin++){
     let states=new Map([[0,[]]]);
     for(let v of row.scope){let choices=H.has(v)?[(w>>bi.get(v))&1]:v===parent?[pin]:children.has(v)?[0,1].filter(z=>msg.get(children.get(v))[z]!==null):[0,1],next=new Map();
      for(let [sum,ass] of states)for(let z of choices){tick();let a=sum;for(let [p,s] of row.ports)if(p===v)a+=z^s;if(a<=2&&!next.has(a))next.set(a,ass.concat([[v,z]]))}states=next
     }if(states.has(2))out[pin]=states.get(2)
    }msg.set(u,out)
   }
   if(msg.get(start)[0]!==null){let a=new Map(B.map((v,j)=>[v,(w>>j)&1]));for(let u of order){let p=par.get(u)[1];for(let [v,z] of msg.get(u)[p<0?0:a.get(p)]){tick();if(a.has(v)&&a.get(v)!==z)throw Error("lift mismatch");a.set(v,z)}if(R[u].ports.reduce((s,[v,k])=>s+(a.get(v)^k),0)!==2)throw Error("occupancy lift")}allowed.push([w,I.map(v=>a.get(v))])}
  }
  let A=new Set(allowed.map(x=>x[0]));dense+=2**B.length-A.size;
  // Produce prime forbidden partial assignments by exact ternary cube counts.
  let full=(1<<B.length)-1,C=new Map();for(let m=full;m>=0;m--){let k=(full^m)&-(full^m);for(let v=m;;v=(v-1)&m){tick();C.set(m+":"+v,m===full?+A.has(v):C.get((m|k)+":"+v)+C.get((m|k)+":"+(v|k)));if(v===0)break}}
  let clauses=[];for(let m=0;m<=full;m++)for(let v=m;;v=(v-1)&m){tick();if(!C.get(m+":"+v)&&B.every((_,j)=>!(m&(1<<j))||C.get((m^(1<<j))+":"+(v&~(1<<j)))>0))clauses.push(B.flatMap((x,j)=>m&(1<<j)?[((v>>j)&1)?-(x+1):x+1]:[]));if(v===0)break}
  for(let w=0;w<=full;w++){let yes=true;for(let c of clauses){tick(c.length+1);if(!c.some(l=>((w>>B.indexOf(Math.abs(l)-1))&1)===+(l>0))){yes=false;break}}if(yes!==A.has(w))throw Error("cube check")}
  F.push(...clauses);tables.push({owners:order.flatMap(i=>R[i].owners).sort((a,b)=>a-b),B,I,witness:allowed,clauses});
 }
 return {decision:cycles?"UNKNOWN-cyclic":"EXACT",high:H.size,low:lowCount,rank:basis.size,highRank:proj,dimension:H.size-proj,rows:R.length,components:tables.length,maxI,maxB,dense,cycles,tables,F};
 }
 function solve(F,mode,cap=400000){
  phase=mode;let start=work,nodes=0,vars=[...new Set(F.flat().map(Math.abs))].sort((a,b)=>a-b),score=new Map(),rank=new Map();
  if(mode.includes("spectral")){let nei=new Map(vars.map(v=>[v,new Map()]));for(let c of F)for(let a of c)for(let b of c){tick();let x=Math.abs(a),y=Math.abs(b);if(x!==y)nei.get(x).set(y,(nei.get(x).get(y)||0)+1)}let z=new Map(vars.map((v,i)=>[v,2*i-vars.length]));for(let i=0;i<8;i++){let u=new Map();for(let v of vars){let s=0,d=0;for(let [j,w] of nei.get(v)){tick();s+=w*z.get(j);d+=w}u.set(v,(z.get(v)+s/Math.max(1,d))/2)}z=u}vars.slice().sort((a,b)=>z.get(a)-z.get(b)||a-b).forEach((v,i)=>rank.set(v,i))}
  function t(){if(work-start>=cap)throw Error("LOCALCAP");tick()}
  function up(a){for(;;){let unit=0,active=[];for(let c of F){let free=[],sat=false;for(let l of c){t();let v=a.get(Math.abs(l));if(v===+(l>0)){sat=true;break}if(v===undefined)free.push(l)}if(sat)continue;if(!free.length)return null;if(free.length===1){unit=free[0];break}active.push(free)}if(!unit)return active;a.set(Math.abs(unit),+(unit>0))}}
  function rec(a){nodes++;let A=up(a);if(!A)return {no:1};if(!A.length)return {yes:[...a]};let f=new Map();for(let c of A)for(let l of c){t();let v=Math.abs(l);f.set(v,(f.get(v)||0)+1)}let v=[...f].sort((a,b)=>b[1]-a[1]||(rank.get(a[0])??a[0])-(rank.get(b[0])??b[0]))[0][0];let l=new Map(a);l.set(v,0);let x=rec(l);if(x.yes)return x;let r=new Map(a);r.set(v,1);let y=rec(r);if(y.yes)return y;return {v,x,y}}
  try{let tree=rec(new Map());return {decision:tree.yes?"SAT":"UNSAT",tree,nodes,events:work-start}}catch(e){if(e.message==="LOCALCAP"||e.message==="CAP")return {decision:"UNKNOWN",nodes,events:work-start};throw e}
 }
 function verify(F,t){phase="replay";let start=work;function r(a,t){let change=true;while(change){change=false;for(let c of F){let hit=false,u=0,k=0;for(let l of c){tick();let b=a.get(Math.abs(l));if(b===+(l>0))hit=true;else if(b===undefined){u++;k=l}}if(hit)continue;if(!u){if(!t.no)throw Error("leaf");return}if(u===1){a.set(Math.abs(k),+(k>0));change=true}}}if(t.no||!t.v||a.has(t.v))throw Error("split");for(let [b,c] of [[0,t.x],[1,t.y]]){let q=new Map(a);q.set(t.v,b);r(q,c)}}if(t.yes){let a=new Map(t.yes);if(!F.every(c=>c.some(l=>a.get(Math.abs(l))===+(l>0))))throw Error("sat proof")}else r(new Map(),t);return work-start}
 function lift(P,t){phase="native-lift";let a=new Map(t.yes.map(([v,b])=>[v-1,b]));for(let T of P.tables){let w=T.B.reduce((s,v,j)=>s|((a.get(v)||0)<<j),0),q=T.witness.find(x=>x[0]===w);if(!q)throw Error("no section");T.I.forEach((v,j)=>a.set(v,q[1][j]))}let bits=Array.from(root,(v,i)=>(a.get(v)||0)^sign[i]);for(let [u,v,s] of net.edges){tick();if((bits[u]^bits[v])!==s)throw Error("edge lift")}for(let v=0;v<net.types.length;v++){tick();let b=bits.slice(4*v,4*v+4);if(net.types[v]==="E"?!b.every(x=>x===b[0]):b.reduce((a,x)=>a+x,0)!==2)throw Error("vertex lift")}return bits}
let P=project(rows,"dedup");return {P,rows,raw,root:Array.from(root),sign:Array.from(sign),forced,work,ledger};}

function sha(s){let K=[],H=[],j=2;while(K.length<64){let prime=true;for(let i=2;i*i<=j;i++)if(j%i===0){prime=false;break}if(prime){if(H.length<8)H.push((Math.sqrt(j)%1*4294967296)|0);K.push((Math.cbrt(j)%1*4294967296)|0)}j++}let a=Array.from(s,c=>c.charCodeAt(0));if(a.some(x=>x>127))throw Error("ASCII only");let l=a.length*8;a.push(128);while(a.length%64!==56)a.push(0);for(let i=7;i>=0;i--)a.push(Math.floor(l/256**i)%256);const rr=(x,n)=>(x>>>n)|(x<<(32-n));for(let i=0;i<a.length;i+=64){let w=[];for(let j=0;j<16;j++)w.push((a[i+j*4]<<24)|(a[i+j*4+1]<<16)|(a[i+j*4+2]<<8)|a[i+j*4+3]);for(let j=16;j<64;j++){let x=w[j-15],y=w[j-2];w[j]=(w[j-16]+(rr(x,7)^rr(x,18)^(x>>>3))+w[j-7]+(rr(y,17)^rr(y,19)^(y>>>10)))|0}let [A,B,C,D,E,F,G,J]=H;for(let j=0;j<64;j++){let t=(J+(rr(E,6)^rr(E,11)^(0) ^rr(E,25))+((E&F)^(~E&G))+K[j]+w[j])|0,u=((rr(A,2)^rr(A,13)^rr(A,22))+((A&B)^(A&C)^(B&C)))|0;[A,B,C,D,E,F,G,J]=[(t+u)|0,A,B,C,(D+t)|0,E,F,G]}H=H.map((h,k)=>(h+[A,B,C,D,E,F,G,J][k])|0)}return H.map(x=>(x>>>0).toString(16).padStart(8,"0")).join("")}

function chart(e,p,b){
 const gp=e.root[p],gb=b^e.sign[p],ids=[...new Set(e.P.tables.flatMap(t=>t.B))].sort((a,b)=>a-b).filter(x=>x!==gp),ix=new Map(ids.map((v,i)=>[v,i]));
 if(!e.P.tables.some(t=>t.B.includes(gp)))throw Error("gauge");
 const F=e.P.tables.map(t=>{let k=t.B.indexOf(gp),v=t.B.filter(x=>x!==gp).map(x=>ix.get(x)),a=[];
 for(let [w] of t.witness){if(k>=0&&((w>>k)&1)!==gb)continue;let q=0,j=0;for(let l=0;l<t.B.length;l++)if(l!==k)q|=((w>>l)&1)<<j++;a.push(q)}
 return {v,a:[...new Set(a)].sort((a,b)=>a-b),owners:t.owners}});
 return {ids,F,gp,gb,p,b};
}
function acquire(C,mode,cap=1600000){
 const h=C.ids.length,F=C.F.map(t=>({v:t.v.slice(),a:t.a.slice()})),inc=Array.from({length:h},()=>[]),pairs=new Map(),cache=new Map(),delta=[],L=[],stats={events:0,probes:0,hits:0,rootSkips:0,visits:0,tuples:0,deleted:0,first:null,rootChecks:0},start=Date.now();let peak=0;
 function tick(k=1){if(stats.events+k>cap)throw Error("CAP");stats.events+=k}
 function register(f,i){for(let v of f.v){tick();inc[v].push(i)}}
 F.forEach(register);
 for(let i=0;i<F.length;i++)if(F[i].v.length===2){let k=F[i].v.join(":");if(pairs.has(k)){let f=F[pairs.get(k)];f.a=f.a.filter(w=>F[i].a.includes(w))}else pairs.set(k,i)}
 const order=[];for(let i=0;i<h;i++)for(let j=i+1;j<h;j++){let s=0;for(let z of inc[i]){tick();if(inc[j].includes(z))s++}for(let w=0;w<4;w++){tick();order.push({i,j,w,s,d:inc[i].length+inc[j].length})}}
 order.sort((a,b)=>{tick();return mode==="lex"?a.i-b.i||a.j-b.j||a.w-b.w:b.s-a.s||b.d-a.d||a.i-b.i||a.j-b.j||a.w-b.w});
 function close(d,seed){
  let q=[],seen=new Uint8Array(F.length);function add(i){tick();if(!seen[i]){seen[i]=1;q.push(i)}}seed.forEach(add);
  for(let t=0;t<q.length;t++){let i=q[t],f=F[i];seen[i]=0;stats.visits++;tick();let support=new Uint8Array(f.v.length),hit=false;
   for(let w of f.a){stats.tuples++;tick();let ok=true;for(let j=0;j<f.v.length;j++){tick();if(!(d[f.v[j]]&(1<<((w>>j)&1)))){ok=false;break}}if(!ok)continue;hit=true;for(let j=0;j<f.v.length;j++){tick();support[j]|=1<<((w>>j)&1)}}
   if(!hit)return null;
   for(let j=0;j<f.v.length;j++){let v=f.v[j],u=d[v]&support[j];tick();if(!u)return null;if(u!==d[v]){stats.deleted++;d[v]=u;for(let z of inc[v])if(z!==i)add(z)}}
  }return d;
 }
 let root=new Uint8Array(h).fill(3);
 function reRoot(seed){stats.rootChecks++;root=close(root,seed);return root}
 function probe(p){let k=p.i+":"+p.j+":"+p.w,c=cache.get(k),d,seed;
  if(mode==="cached"&&c){d=c.d.slice();seed=[...new Set(delta.slice(c.version))];stats.hits++;tick(seed.length+1)}
  else{d=root.slice();seed=[...new Set([...inc[p.i],...inc[p.j]])]}
  for(let [v,b] of [[p.i,p.w&1],[p.j,p.w>>1]]){d[v]&=1<<b;if(!d[v])return null}
  stats.probes++;let out=close(d,seed);
  if(out&&mode==="cached"){cache.set(k,{d:out,version:delta.length});peak=Math.max(peak,cache.size*h)}return out;
 }
 function admit(p){let k=p.i+":"+p.j,i=pairs.get(k);if(i===undefined){i=F.length;F.push({v:[p.i,p.j],a:[0,1,2,3]});pairs.set(k,i);register(F[i],i)}F[i].a=F[i].a.filter(w=>w!==p.w);delta.push(i);return i}
 let status="UNKNOWN",why="saturated",round=0;
 try{if(!reRoot(F.map((_,i)=>i))){status="UNSAT";why="root"}else outer:for(;;){round++;let n=0;
  for(let p of order){tick();let k=pairs.get(p.i+":"+p.j);if(k!==undefined&&!F[k].a.includes(p.w))continue;
   if(mode!=="unpruned"&&(!(root[p.i]&(1<<(p.w&1)))||!(root[p.j]&(1<<(p.w>>1))))){stats.rootSkips++;continue}
   if(!probe(p)){let i=admit(p);L.push([[C.ids[p.i],p.w&1],[C.ids[p.j],p.w>>1]]);n++;if(stats.first===null)stats.first=stats.events;
    if(!reRoot([i])){status="UNSAT";why="root-after-admission";break outer}
   }
  }if(!n)break;
 }}catch(e){if(e.message!=="CAP")throw e;why="cap"}
 return {status,why,round,L,stats,peakCacheDomainBytes:peak,ms:Date.now()-start};
}
function replay(C,epochs,omit=-1,cap=1000000){
 const h=C.ids.length,ix=new Map(C.ids.map((v,i)=>[v,i])),F=C.F.map(t=>({v:t.v.slice(),a:t.a.slice()})),M=new Map();let events=0,accepted=0,rejected=0,ordinal=0;
 const tick=()=>{if(events>=cap)throw Error("CAP");events++};
 for(let i=0;i<F.length;i++)if(F[i].v.length===2){let k=F[i].v.join(":");if(M.has(k)){let f=F[M.get(k)];f.a=f.a.filter(w=>F[i].a.includes(w))}else M.set(k,i)}
 function close(pins){let d=Array(h).fill(3);for(let [v,b] of pins){if(!ix.has(v))throw Error("ID");d[ix.get(v)]&=1<<b;if(!d[ix.get(v)])return false}
  for(;;){let change=false;for(let i=F.length-1;i>=0;i--){let f=F[i],s=f.v.map(()=>0),hit=false;
   for(let w of f.a){tick();if(f.v.every((v,j)=>{tick();return d[v]&(1<<((w>>j)&1))})){hit=true;f.v.forEach((v,j)=>s[j]|=1<<((w>>j)&1))}}
   if(!hit)return false;for(let j=0;j<f.v.length;j++){let v=f.v[j],a=d[v]&s[j];if(a!==d[v]){change=true;d[v]=a}}}if(!change)return d;}
 }
 function add(p){let a=p.map(([v,b])=>[ix.get(v),b]).sort((x,y)=>x[0]-y[0]),k=a.map(x=>x[0]).join(":"),w=a[0][1]+2*a[1][1];if(!M.has(k)){M.set(k,F.length);F.push({v:a.map(x=>x[0]),a:[0,1,2,3]})}let f=F[M.get(k)];f.a=f.a.filter(x=>x!==w)}
 try{for(let ep of epochs){let good=[];for(let p of ep){if(ordinal++===omit)continue;if(!close(p)){good.push(p);accepted++}else rejected++}for(let p of good)add(p);if(!close([]))return {status:"UNSAT",accepted,rejected,events,ordinal}}
 return {status:"UNKNOWN",accepted,rejected,events,ordinal};
 }catch(e){if(e.message!=="CAP")throw e;return {status:"UNKNOWN-cap",accepted,rejected,events,ordinal}}
}
function lift(e,C,net){let h=C.ids.length;if(h>20)return null;
 for(let w=0;w<2**h;w++){if(!C.F.every(t=>t.a.includes(t.v.reduce((s,i,j)=>s|(((w>>i)&1)<<j),0))))continue;let a=new Map(C.ids.map((v,i)=>[v,(w>>i)&1]));a.set(C.gp,C.gb);
 for(let t of e.P.tables){let word=t.B.reduce((s,v,j)=>s|(a.get(v)<<j),0),z=t.witness.find(x=>x[0]===word);if(!z)throw Error("lift");t.I.forEach((v,j)=>a.set(v,z[1][j]))}
 let bits=e.root.map((v,i)=>(a.get(v)||0)^e.sign[i]);if(!net.edges.every(([u,v,s])=>(bits[u]^bits[v])===s))throw Error("edge");if(!net.types.every((t,v)=>{let b=bits.slice(4*v,4*v+4);return t==="E"?b.every(x=>x===b[0]):b.reduce((x,y)=>x+y,0)===2}))throw Error("vertex");return {word:w,checked:net.edges.length+net.types.length,bits};}return null;
}
function feedback(I,cap=300000){
 const F=I.dimacs.trimEnd().split("\n").slice(1).map(s=>s.split(" ").map(Number).slice(0,-1)),n=I.nvars;
 function arm(mode){let a=Array(n).fill(0),events=0,steps=[],changes=0;let tick=()=>{if(++events>cap)throw Error("CAP")};
  function score(a){let bad=0,zero=0;for(let c of F){let k=0,s=0;for(let l of c){tick();if(a[Math.abs(l)-1]===+(l>0)){k++;s+=Math.sign(l)}}if(k===0)bad++;else if((s%3+3)%3===0)zero++}return [bad,zero]}
  try{let s=score(a);if(mode!=="base")for(;;){let cand=[];for(let i=0;i<n;i++){let b=a.slice();b[i]^=1;let q=score(b);if(q[0]<s[0])cand.push({i,b,q})}if(!cand.length)break;cand.sort((x,y)=>x.q[0]-y.q[0]||x.i-y.i);let first=cand[0];if(mode==="residue")cand.sort((x,y)=>x.q[0]-y.q[0]||x.q[1]-y.q[1]||x.i-y.i);let c=cand[0];if(c.i!==first.i)changes++;a=c.b;s=c.q;steps.push([c.i+1,...s])}
   return {mode,status:s[0]?"UNKNOWN":"SAT-witness",events,changes,steps,bad:s[0],assignment:a,rows:F.map(c=>{let v=c.map(l=>a[Math.abs(l)-1]===+(l>0)?Math.sign(l):0),k=v.reduce((s,x)=>s+x*x,0);return [k,k%3,(v.reduce((s,x)=>s+x,0)%3+3)%3]})};
  }catch(e){if(e.message!=="CAP")throw e;return {mode,status:"UNKNOWN-cap",events,changes,steps}}
 }return ["base","table","residue"].map(arm);
}
function run(corpus,registry,peers={}){
 if(sha("abc")!=="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad")throw Error("hash");
 const out=[];
 for(let id of ["JOINT-24","RANDOM-3CNF-40","SAT-CONTROL"]){let I=id==="SAT-CONTROL"?{nvars:4,dimacs:"p cnf 4 4\n1 2 3 0\n1 -2 4 0\n-1 3 4 0\n2 3 -4 0\n"}:corpus.instances.find(x=>x.id===id);
  let G=compile(I),s=JSON.stringify(G.network)+"\n",hash=sha(s),map=sha(JSON.stringify(G.source_map)+"\n"),cnf=sha(I.dimacs),R=registry.instances.find(x=>x.alias==="EB-"+id);
  if(R&&(R.sha256!==hash||R.N_bits!==s.length*8||R.source_cnf.sha256!==cnf||R.source_map_sha256!==map))throw Error("auth");
  let e=experiment(G.network);if(e.P.decision!=="EXACT")throw Error("projection");
  let freq=new Map();for(let t of e.P.tables)for(let v of t.B)freq.set(v,(freq.get(v)||0)+1);let p=[...freq].sort((a,b)=>b[1]-a[1]||a[0]-b[0])[0][0],C=chart(e,p,0);
  let arms={};for(let mode of ["lex","ranked","cached","unpruned"])arms[mode]=acquire(C,mode);
  let check=arms.ranked.status==="UNSAT"?replay(C,arms.ranked.L.map(p=>[p])):null;
  let peerChecks={};for(let [name,raw] of Object.entries(peers[id]||{})){let j=JSON.parse(raw);if(j.instance_id!=="STRICT-EB4-v1:sha256:"+hash||j.original_N_bits!==s.length*8||JSON.stringify(j.inner_guard_artifact??j.internal_guard)!=="[[10,0]]")throw Error("peer source/guard");let M=chart(e,10,0),ep=j.proof?.epochs??j.forbidden_pairs.map(p=>[p]);peerChecks[name]={sha:sha(raw),full:replay(M,ep),first:replay(M,ep,0,450000),last:replay(M,ep,ep.flat().length-1,450000)}}
  let sat=id==="SAT-CONTROL"?lift(e,C,G.network):null;if(id==="SAT-CONTROL"&&(!sat||Object.values(arms).some(a=>a.status==="UNSAT")))throw Error("SAT control");
  let fb=feedback(I);
  out.push({id,hash,N:s.length*8,cnf,map,vertices:G.network.types.length,edges:G.network.edges.length,projection:e.work,regions:e.P.components,high:e.P.high,forced:e.forced,gauge:[p,0],chartSHA:sha(JSON.stringify(C)+"\n"),chart:C,arms,check,peerChecks,sat,feedback:fb});
 }
 return out;
}



function regional(C, exclusions=[], cap=3000000){
 const n=C.ids.length, F=C.F.map((f,i)=>({v:f.v.slice(),a:f.a.slice(),owners:[i]})); let events=0,phase="gac",ledger={},peak=0,history=[],admissions=[],result={};
 const tick=(k=1)=>{if(events+k>cap)throw Error("CAP");events+=k;ledger[phase]=(ledger[phase]||0)+k};
 const ix=new Map(C.ids.map((v,i)=>[v,i]));
 function fuse(F){let M=new Map();for(let f of F){let key=f.v.join(",");if(M.has(key)){let g=M.get(key);g.a=g.a.filter(w=>{tick();return f.a.includes(w)});g.owners.push(...f.owners)}else M.set(key,{v:f.v.slice(),a:f.a.slice(),owners:f.owners.slice()})}return [...M.values()]}
 function close(F,pins=[]){let d=Array(n).fill(3);for(let [v,b] of pins){d[v]&=1<<b;if(!d[v])return null}
  for(;;){let change=false;for(let f of F){let s=f.v.map(()=>0),hit=false;for(let w of f.a){tick();if(f.v.every((v,j)=>{tick();return d[v]&(1<<((w>>j)&1))})){hit=true;f.v.forEach((v,j)=>s[j]|=1<<((w>>j)&1))}}if(!hit)return null;for(let j=0;j<f.v.length;j++){let v=f.v[j],z=d[v]&s[j];if(!z)return null;if(z!==d[v]){d[v]=z;change=true}}}if(!change)return d}
 }
 let G=fuse(F),d=close(G);result.initial={factors:G.length,variables:n,forced:d?d.filter(x=>x!==3).length:null};
 if(!d)return {...result,status:"UNSAT-GAC",events,ledger};
 try{
 for(let [a,b] of exclusions){phase="admission-replay";let pins=[a,b].map(([v,z])=>[ix.get(v),z]).sort((a,b)=>a[0]-b[0]);if(pins.some(p=>p[0]===undefined))throw Error("bad ID");if(close(G,pins))throw Error("unverified parent exclusion");let w=pins[0][1]+2*pins[1][1];G=fuse(G.concat([{v:pins.map(p=>p[0]),a:[0,1,2,3].filter(q=>q!==w),owners:[F.length+admissions.length]}]));admissions.push([a,b]);d=close(G);if(!d)return {...result,status:"UNSAT-GAC",admissions,events,ledger}}
 phase="affine-alias";
 let parent=Array.from({length:n+1},(_,i)=>i),sg=Array(n+1).fill(0);
 function find(x){let z=0;while(parent[x]!==x){tick();z^=sg[x];x=parent[x]}return [x,z]}
 function link(x,y,b){let [a,s]=find(x),[c,t]=find(y);if(a===c){if((s^t)!==b)throw Error("ALIAS-CONFLICT");return false}if(a===n)[a,c]=[c,a];parent[a]=c;sg[a]=s^t^b;return true}
 for(let i=0;i<n;i++)if(d[i]!==3)link(i,n,d[i]===2?1:0);
 let aliasRounds=0;
 for(;;){let changed=false;aliasRounds++;
 for(let f of G){if(!f.a.length)return {...result,status:"UNSAT-empty",events,ledger};for(let i=0;i<f.v.length;i++){let z=(f.a[0]>>i)&1;if(f.a.every(w=>{tick();return ((w>>i)&1)===z}))changed=link(f.v[i],n,z)||changed;for(let j=i+1;j<f.v.length;j++){let b=((f.a[0]>>i)^(f.a[0]>>j))&1;if(f.a.every(w=>{tick();return (((w>>i)^(w>>j))&1)===b}))changed=link(f.v[i],f.v[j],b)||changed}}}
 G=fuse(G.map(f=>{let map=f.v.map(find),v=[...new Set(map.map(x=>x[0]).filter(x=>x!==n))].sort((a,b)=>a-b),a=[];for(let w of f.a){tick();let z=0,ok=true;for(let j=0;j<map.length;j++){let [r,s]=map[j],b=((w>>j)&1)^s;if(r===n){if(b)ok=false;continue}let k=v.indexOf(r);if(map.slice(0,j).some(x=>x[0]===r)&&((z>>k)&1)!==b)ok=false;if(b)z|=1<<k}if(ok&&!a.includes(z))a.push(z)}return {v,a,owners:f.owners}}));
 if(!changed)break;
 }
 let alias=Array.from({length:n},(_,i)=>find(i));result.alias={rounds:aliasRounds,roots:new Set(alias.map(x=>x[0]).filter(x=>x!==n)).size,fixed:alias.filter(x=>x[0]===n).length,map:alias,factors:G.length};
 if(G.some(f=>!f.a.length))return {...result,status:"UNSAT-empty",events,ledger};
 // Tagged disagreement map: every equality of an occurrence to its first occurrence gets its own bit.
 phase="tag-build";let inc=new Map(),tags=0,cols=G.map(f=>f.v.map(()=>0n));
 G.forEach((f,i)=>f.v.forEach((v,j)=>{tick();if(!inc.has(v))inc.set(v,[]);inc.get(v).push([i,j])}));
 for(let L of inc.values())for(let k=1;k<L.length;k++){let bit=1n<<BigInt(tags++);for(let [i,j] of [L[0],L[k]])cols[i][j]^=bit}
 const D=G.map((f,i)=>f.a.map(w=>{let x=0n;for(let j=0;j<f.v.length;j++){tick();if(w&(1<<j))x^=cols[i][j]}return x}));
 const uniq=a=>[...new Set(a)],B=[];
 function red(x,rows=B){for(let [p,v] of rows){tick();if(x&p)x^=v}return x}
 function put(x,rows=B){x=red(x,rows);if(!x)return false;rows.push([1n<<BigInt(x.toString(2).length-1),x]);return true}
 function dims(){let Q=[],t=0n,nonlinear=0,words=0;for(let A of D){let U=uniq(A.map(x=>red(x)));words+=U.length;t^=U[0];let P=[];for(let x of U)put(x^U[0],P);if(BigInt(U.length)!==(1n<<BigInt(P.length)))nonlinear++;for(let x of U)put(x^U[0],Q)}return {rank:Q.length,nonlinear,deficit:Q.length-nonlinear,words,targetOutside:Boolean(red(t,Q))}}
 phase="rank";result.before=dims();result.tags=tags;
 // Work list includes all pairs sharing a carrier; triples are connected walks, deterministic order.
 let adj=G.map(()=>new Set());for(let L of inc.values())for(let [i] of L)for(let [j] of L)if(i!==j){tick();adj[i].add(j)}
 let groups=G.map((_,i)=>[i]),pairCount=0,tri=new Set();for(let i=0;i<G.length;i++)for(let j of adj[i])if(i<j){groups.push([i,j]);pairCount++;for(let k of new Set([...adj[i],...adj[j]]))if(k!==i&&k!==j)tri.add([i,j,k].sort((a,b)=>a-b).join(","))}
 groups.push(...[...tri].map(s=>s.split(",").map(Number)));result.candidates={single:G.length,pairs:pairCount,triples:tri.size};
 // One full scan, then restart only when the quotient changed. Work bounded by tags+1 scans.
 phase="period-discovery";let rounds=0,visited=0,skips=0,cache=[],cacheVersion=-1;
 try{for(;;){rounds++;let old=B.length;for(let ids of groups){tick();visited++;let U=[0n];for(let i of ids){if(cacheVersion!==B.length){cache=D.map(A=>uniq(A.map(x=>red(x))));cacheVersion=B.length}let V=cache[i];if(U.length*V.length>4096){U=null;skips++;break}let W=[];for(let x of U)for(let y of V){tick();W.push(x^y)}U=uniq(W)}if(!U||U.length<=1||U.length%2)continue;peak=Math.max(peak,U.length);let S=new Set(U);for(let x of U){let h=red(x^U[0]);if(!h)continue;if(U.every(y=>{tick();return S.has(y^h)})){if(!put(h))throw Error("dependent");history.push({ids:ids.slice(),owners:ids.map(i=>G[i].owners),h:h.toString(16),supportSize:U.length});break}}
 }if(B.length===old)break}
 }catch(e){if(e.message!=="CAP")throw e;result.capped=true}
 result.scan={rounds,visited,skips,peakSupportWords:peak};result.history=history;result.admissions=admissions;result.chartFactors=G;
 // Verification independent of discovery: enumerate original tuple sums first, then quotient via a low-bit basis.
 phase="period-check";let V=[],checks=0;
 function lowred(x){for(let [p,v] of V){checks++;if(x&p)x^=v}return x}
 for(let a of history){let u=[0n];for(let i of a.ids){let w=[];for(let x of u)for(let y of D[i]){checks++;w.push(x^y)}u=uniq(w)}u=uniq(u.map(lowred));let h=lowred(BigInt("0x"+a.h));if(!h||!u.every(x=>{checks++;return u.includes(x^h)}))throw Error("period replay");V.push([h&-h,h])}
 // rank and cap: verification budget separate, explicitly reported. If discovery cap reached, do not pretend full scan.
 let finalRank=null;if(events<cap){phase="rank-after";try{finalRank=dims()}catch(e){if(e.message!=="CAP")throw e}}
 return {...result,status:"UNKNOWN",after:finalRank,periodRank:B.length,replayRank:V.length,replayChecks:checks,events,ledger};
 }catch(e){if(e.message==="ALIAS-CONFLICT")return {...result,status:"UNSAT-affine-alias",events,ledger,admissions};if(e.message==="CAP")return {...result,status:"UNKNOWN-cap",events,ledger,admissions,history};throw e}
}

module.exports={compile,experiment,sha,chart,acquire,replay,lift,regional};
