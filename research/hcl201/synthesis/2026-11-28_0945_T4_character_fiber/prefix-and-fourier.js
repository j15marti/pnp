/* Reproduce with node checker.js corpus.json registry.json; pinned compiler and forest projector included verbatim except final return. */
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
function run(net,e,cap=12000000){
 const P=e.P;if(P.decision!=="EXACT"||e.forced.length)throw Error("not admitted");let used=e.work,stage="setup",ledger={projection:e.work};const tick=(n=1)=>{if(used+n>cap)throw Error("CAP");used+=n;ledger[stage]=(ledger[stage]||0)+n};
 const V=[...new Set(P.tables.flatMap(t=>t.B))].sort((a,b)=>a-b),ix=new Map(V.map((x,i)=>[x,i])),n=V.length, q=V.map((_,i)=>i);
 const F=P.F.map(c=>c.map(l=>(l<0?-1:1)*(ix.get(Math.abs(l)-1)+1)));
 const tabs=P.tables.map(t=>({v:t.B.map(v=>ix.get(v)),words:t.witness.map(w=>w[0]),owners:t.owners}));
 const rowsByOwner=new Map(e.rows.flatMap(r=>r.owners.map(v=>[v,r])));const demands=P.tables.map(t=>{const b=new Set(t.B),rows=[...new Set(t.owners.map(v=>rowsByOwner.get(v)))];return rows.map(r=>{let coeff=new Map();for(let [v,s] of r.ports)if(b.has(v))coeff.set(ix.get(v),(coeff.get(ix.get(v))||0)+(s?-1:1));return [...coeff].filter(x=>x[1])})});
 const signedKey=c=>c.slice().sort((a,b)=>a-b).join(",");
 const fkeys=new Set(F.map(signedKey));if(!F.every(c=>fkeys.has(signedKey(c.map(l=>-l)))))throw Error("gauge symmetry");
 for(let t of tabs){const A=new Set(t.words),full=(1<<t.v.length)-1;for(let w of A){tick();if(!A.has(w^full))throw Error("table gauge")}}
 // Two independently implemented closure engines: CNF literal scans and exact regional support filtering.
 function up(clauses,pins){let a=new Int8Array(n).fill(-1);for(let [i,b] of pins){if(a[i]>=0&&a[i]!==b)return null;a[i]=b}let change=true;while(change){change=false;for(let c of clauses){let free=0,last=0,sat=false;for(let l of c){tick();let b=a[Math.abs(l)-1];if(b===+(l>0)){sat=true;break}if(b<0){free++;last=l}}if(sat)continue;if(!free)return null;if(free===1){a[Math.abs(last)-1]=+(last>0);change=true}}}return a}
 function gac(extra,pins){let a=new Int8Array(n).fill(-1);for(let [i,b] of pins){if(a[i]>=0&&a[i]!==b)return null;a[i]=b}let change=true;while(change){change=false;for(let t of tabs){let zero=0,one=0,hits=0;for(let w of t.words){tick();let good=true;for(let j=0;j<t.v.length;j++){tick();if(a[t.v[j]]>=0&&a[t.v[j]]!==((w>>j)&1)){good=false;break}}if(good){hits++;one|=w;zero|=(~w)&((1<<t.v.length)-1)}}if(!hits)return null;for(let j=0;j<t.v.length;j++){let m=1<<j;if(!(zero&m)||!(one&m)){let b=+(!!(one&m));if(a[t.v[j]]<0){a[t.v[j]]=b;change=true}else if(a[t.v[j]]!==b)return null}}}
 for(let c of extra){let u=0,lst=0,hit=false;for(let l of c){tick();let b=a[Math.abs(l)-1];if(b===+(l>0)){hit=true;break}if(b<0){u++;lst=l}}if(hit)continue;if(!u)return null;if(u===1){a[Math.abs(lst)-1]=+(lst>0);change=true}}}return a}
 function rank(vs){let B=new Map();for(let a of vs)while(a){tick();let k=a&-a;if(!B.has(k)){B.set(k,a);break}a^=B.get(k)}return B.size}
 // Affine chart from checked unary and binary clauses: a signed equality requires BOTH forbidden patterns.
 function chart(extra,pins){const D=Array.from({length:n+1},(_,i)=>i),S=new Int8Array(n+1);const find=i=>{let s=0;while(D[i]!==i){tick();s^=S[i];i=D[i]}return [i,s]};let conflict=false;function link(i,j,z){let [a,x]=find(i),[b,y]=find(j);if(a===b){if((x^y)!==z)conflict=true}else{D[a]=b;S[a]=x^y^z}}
 for(let [i,b] of pins)link(i,n,b);
 const K=new Set([...F,...extra].filter(c=>c.length<=2).map(signedKey));
 for(let c of [...F,...extra]){tick();if(c.length===1)link(Math.abs(c[0])-1,n,+(c[0]>0));if(c.length===2&&K.has(signedKey(c.map(l=>-l))))link(Math.abs(c[0])-1,Math.abs(c[1])-1,+(c[0]*c[1]>0))}
 const [z,zs]=find(n);const f=q.map(i=>{let [r,s]=find(i);return r===z?[0n,s^zs]:[1n<<BigInt(r),s]});return {conflict,f,free:rank(f.map(x=>x[0]))}}
 // Exact Fourier character cancellation: group signed coefficients by affine character.
 function metrics(ch){if(ch.conflict)return {conflict:true};let out={free:ch.free,sumActive:0,sumFourier:0,strictRegions:0,periodDimensions:0,maxFourier:0,local:[]};
 for(let i=0;i<tabs.length;i++){let active=[],support=[];for(let row of demands[i]){let g=new Map();for(let [v,c] of row){tick();let [h,s]=ch.f[v];if(h){active.push(h);g.set(h,(g.get(h)||0)+(s?-c:c))}}for(let [h,c] of g)if(c)support.push(h)}
 let a=rank(active),f=rank(support),full=rank(tabs[i].v.map(v=>ch.f[v][0]));out.sumActive+=a;out.sumFourier+=f;out.periodDimensions+=full-f;out.maxFourier=Math.max(out.maxFourier,f);if(f<a)out.strictRegions++;out.local.push([a,f,full]);}return out}
 const extra=[],learned=[],pins=n?[[0,0]]:[];stage="early";let early=up(F,[]);if(!early)throw Error("unexpected root conflict");let earlyPins=q.filter(i=>early[i]>=0).map(i=>[i,early[i]]);let root=metrics(chart([],earlyPins));let gauge=up(F,pins),gaugePins=gauge?q.filter(i=>gauge[i]>=0).map(i=>[i,gauge[i]]):pins;
 let initial=metrics(chart([],gaugePins)); // forced bits learned by source CNF UP under the gauge.
 // Source-ranked candidate pairs: same signed demand row, then co-region, with stable IDs.
 let pairScore=new Map();for(let t of tabs)for(let i=0;i<t.v.length;i++)for(let j=i+1;j<t.v.length;j++){let a=t.v[i],b=t.v[j],k=a+":"+b;pairScore.set(k,(pairScore.get(k)||0)+1)}
 for(let rows of demands)for(let r of rows)for(let i=0;i<r.length;i++)for(let j=i+1;j<r.length;j++){let a=Math.min(r[i][0],r[j][0]),b=Math.max(r[i][0],r[j][0]),k=a+":"+b;pairScore.set(k,(pairScore.get(k)||0)+4)}
 let pairs=[...pairScore].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).map(([k])=>k.split(":").map(Number));
 // Exact graph Laplacian power smoothing used only as heuristic, not a rank deduction.
 stage="spectral";let W=Array.from({length:n},()=>new Map());for(let [k,w] of pairScore){let [a,b]=k.split(":").map(Number);W[a].set(b,w);W[b].set(a,w)}let z=q.map(i=>2*i-n);for(let k=0;k<8;k++)z=z.map((v,i)=>{let s=0,d=0;for(let [j,w] of W[i]){tick();s+=z[j]*w;d+=w}return (v+s/Math.max(d,1))/2});
 let spectralOrder=q.slice().sort((a,b)=>z[a]-z[b]||a-b);
 let attempts=0,failedReplay=0,terminal=false,probeCap=false,prefix=[];
 stage="binary-discovery";const before=used;try{outer:for(let [a,b] of pairs){if(used-before>1800000||attempts>=480){probeCap=true;break}for(let x=0;x<2;x++)for(let y=0;y<2;y++){if(gauge&&((gauge[a]>=0&&gauge[a]!==x)||(gauge[b]>=0&&gauge[b]!==y)))continue;const c=[(x?-1:1)*(a+1),(y?-1:1)*(b+1)];if(fkeys.has(signedKey(c))||extra.some(d=>signedKey(d)===signedKey(c)))continue;attempts++;stage="binary-discovery";if(up(F.concat(extra),pins.concat([[a,x],[b,y]]))!==null)continue;stage="binary-replay";if(gac(extra,pins.concat([[a,x],[b,y]]))!==null){failedReplay++;continue}extra.push(c);learned.push({clause:c.map(l=>(l<0?-1:1)*(V[Math.abs(l)-1]+1)),probe:[[V[a],x],[V[b],y]]});stage="binary-closure";gauge=up(F.concat(extra),pins);if(!gauge){terminal=true;break outer}let prior=stage;stage='prefix-metric';let m=metrics(chart(extra,q.filter(i=>gauge[i]>=0).map(i=>[i,gauge[i]])));prefix.push({learned:learned.length,free:m.free,sumActive:m.sumActive,sumFourier:m.sumFourier,strictRegions:m.strictRegions,periodDimensions:m.periodDimensions,maxFourier:m.maxFourier});stage=prior;}}}catch(err){if(err.message!=="CAP")throw err;probeCap=true}
 stage="metric-after";let after=terminal?{conflict:true}:metrics(chart(extra,gauge?q.filter(i=>gauge[i]>=0).map(i=>[i,gauge[i]]):pins));
 // Matched protected exact terminals. DPLL and independent proof replay with GAC.
 function dpll(name,learn,order){stage=name;let start=used,nodes=0;let pref=new Map(order.map((v,i)=>[v,i]));const C=F.concat(learn);function rec(p){nodes++;if(used-start>1800000)throw Error("ARM");let a=up(C,p);if(!a)return {no:true};let active=C.filter(c=>!c.some(l=>a[Math.abs(l)-1]===+(l>0)));if(!active.length)return {yes:Array.from(a,x=>x<0?0:x)};let count=new Map();for(let c of active)for(let l of c){tick();let i=Math.abs(l)-1;if(a[i]<0)count.set(i,(count.get(i)||0)+1)}let v=[...count].sort((a,b)=>b[1]-a[1]||pref.get(a[0])-pref.get(b[0]))[0][0];let left=rec(p.concat([[v,0]]));if(left.yes)return left;let right=rec(p.concat([[v,1]]));if(right.yes)return right;return {v,left,right}}
 let t;try{t=rec(pins)}catch(err){if(!["ARM","CAP"].includes(err.message))throw err;return {decision:"UNKNOWN",nodes,events:used-start}}let discovery=used-start;stage=name+"-replay";let rs=used;
 function verify(p,t){let a=gac(learn,p);if(t.no){if(a!==null)throw Error("bad leaf");return}if(!a){return}if(t.yes){for(let c of C){tick(c.length);if(!c.some(l=>t.yes[Math.abs(l)-1]===+(l>0)))throw Error("SAT");}return}verify(p.concat([[t.v,0]]),t.left);verify(p.concat([[t.v,1]]),t.right)}
 try{verify(pins,t)}catch(err){if(err.message==="CAP")return {decision:"UNKNOWN",nodes,events:used-start,reason:"replay cap"};throw err}let replay=used-rs,portWitness;
 if(t.yes){stage=name+"-lift";let a=new Map(V.map((v,i)=>[v,t.yes[i]]));for(let T of P.tables){let w=T.B.reduce((s,v,j)=>s|((a.get(v)||0)<<j),0),s=T.witness.find(x=>x[0]===w);if(!s)throw Error("lift missing");T.I.forEach((v,j)=>a.set(v,s[1][j]))}portWitness=e.root.map((v,i)=>(a.get(v)||0)^e.sign[i]);for(let [u,v,s] of net.edges){tick();if((portWitness[u]^portWitness[v])!==s)throw Error("edge")}for(let i=0;i<net.types.length;i++){tick();let b=portWitness.slice(4*i,4*i+4);if(net.types[i]==="E"?!b.every(x=>x===b[0]):b.reduce((a,x)=>a+x,0)!==2)throw Error("owner")}}
 return {decision:t.yes?"SAT":"UNSAT",nodes,discovery,replay,tree:t,portWitness}}
 const arms=[];for(let [name,l,o] of [["baseline",[],q],["spectral-terminal",[],spectralOrder],["hybrid",extra,q],["parent-removal",[],q]]){try{arms.push({name,...dpll(name,l,o)})}catch(err){if(err.message!=="CAP")throw err;arms.push({name,decision:"UNKNOWN",reason:"aggregate cap"});break}}
 return {originalHigh:V,gaugePort:V[0],earlyForced:earlyPins.map(([i,b])=>[V[i],b]),root,initial,after,prefix,attempts,learned,failedReplay,probeCap,terminal,arms,ledger,used,projection:{components:P.components,maxB:P.maxB,maxI:P.maxI,rank:P.highRank,forced:e.forced},maps:P.tables.map(t=>({owners:t.owners,B:t.B,I:t.I}))};
}

function fiberAudit(){
 let seed=92141;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};const par=x=>{let z=0;while(x){z^=1;x&=x-1}return z};let cases=0,strict=0,periodChecks=0,tagChecks=0,largest=0,examples=[];
 for(let k=0;k<256;k++){let d=1+rand(6),b=2+rand(8),r=1+rand(4),h=Array.from({length:b},()=>rand(1<<d)),a=Array.from({length:b},()=>rand(2)),A=Array.from({length:r},()=>Array.from({length:b},()=>rand(3)-1)),tag=Array.from({length:b},()=>rand(32));
 if(k===0){d=2;b=2;r=1;h=[1,1];a=[0,1];A=[[1,1]];tag=[1,2]}
 let nonzero=new Set(),chars=new Set();for(let row of A){let sums=new Map();row.forEach((c,j)=>{if(c&&h[j]){nonzero.add(h[j]);sums.set(h[j],(sums.get(h[j])||0)+c*(a[j]?-1:1))}});for(let [v,c] of sums)if(c)chars.add(v)}
 let z=[];for(let t=0;t<1<<d;t++){let x=h.map((v,j)=>a[j]^par(t&v)),dd=A.map(row=>row.reduce((s,c,j)=>s+c*x[j],0)),tt=x.reduce((s,v,j)=>v?s^tag[j]:s,0);z.push({dd:dd.join(","),tt,x})}
 let K=[],activeK=[];for(let p=0;p<1<<d;p++){let predicted=[...chars].every(v=>!par(v&p)),actual=z.every((v,t)=>v.dd===z[t^p].dd);periodChecks+=z.length;if(predicted!==actual)throw Error("period");if(predicted)K.push(p);if([...nonzero].every(v=>!par(v&p)))activeK.push(p)}
 if(K.length>activeK.length){strict++;if(examples.length<4)examples.push({d,b,A,h,a,periodSize:K.length,coordinatePeriodSize:activeK.length})}largest=Math.max(largest,K.length);
 // Quotient by demand-period kernel, retain external tag cosets; check exact recovery for every target tag.
 let seen=new Set(),full=new Set(),recon=new Set();const feasible=v=>v.dd.split(",").map(Number).reduce((s,x)=>s+x,0)%2===0;
 for(let v of z)if(feasible(v))full.add(v.tt);
 for(let t=0;t<z.length;t++)if(!seen.has(t)){let group=K.map(p=>t^p);group.forEach(u=>seen.add(u));if(!feasible(z[t]))continue;for(let u of group){tagChecks++;if(z[u].dd!==z[t].dd)throw Error("fiber demand");recon.add(z[u].tt)}}
 for(let j=0;j<32;j++){tagChecks++;if(full.has(j)!==recon.has(j))throw Error("tag");}cases++;
 }
 return {cases,strict,largest,periodChecks,tagChecks,examples}
}
module.exports={compile,experiment,sha,run,fiberAudit};
