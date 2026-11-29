// Node.js: node run.js compile.js benchmarks.json instance-registry-v1.json > results.json
function sha(s){const K=[],H=[];for(let n=2;K.length<64;n++){let p=true;for(let j=2;j*j<=n;j++)if(n%j===0){p=false;break}if(p){if(H.length<8)H.push((Math.sqrt(n)%1*4294967296)|0);K.push((Math.cbrt(n)%1*4294967296)|0)}}let a=[];for(let i=0;i<s.length;i++){if(s.charCodeAt(i)>127)throw Error("ascii");a.push(s.charCodeAt(i))}let l=a.length*8;a.push(128);while(a.length%64!==56)a.push(0);for(let i=7;i>=0;i--)a.push(Math.floor(l/256**i)%256);const r=(x,n)=>(x>>>n)|(x<<(32-n));for(let i=0;i<a.length;i+=64){let w=[];for(let j=0;j<16;j++)w[j]=(a[i+4*j]<<24)|(a[i+4*j+1]<<16)|(a[i+4*j+2]<<8)|a[i+4*j+3];for(let j=16;j<64;j++){let x=w[j-15],y=w[j-2];w[j]=(w[j-16]+(r(x,7)^r(x,18)^(x>>>3))+w[j-7]+(r(y,17)^r(y,19)^(y>>>10)))|0}let [A,B,C,D,E,F,G,T]=H;for(let j=0;j<64;j++){let t=(T+(r(E,6)^r(E,11)^r(E,25))+((E&F)^(~E&G))+K[j]+w[j])|0,u=((r(A,2)^r(A,13)^r(A,22))+((A&B)^(A&C)^(B&C)))|0;[A,B,C,D,E,F,G,T]=[(t+u)|0,A,B,C,(D+t)|0,E,F,G]}[A,B,C,D,E,F,G,T].forEach((x,j)=>H[j]=(H[j]+x)|0)}return H.map(x=>(x>>>0).toString(16).padStart(8,"0")).join("")}

function project(G){
 let n=4*G.types.length,p=Int32Array.from({length:n},(_,i)=>i),s=new Uint8Array(n),L={walk:0,unions:0,tableTests:0,joinChecks:0,bucketScans:0};
 function find(x){let t=0;while(p[x]!==x){t^=s[x];x=p[x];L.walk++}return [x,t]}
 function merge(a,b,t){let [u,x]=find(a),[v,y]=find(b);L.unions++;if(u===v){if((x^y)!==t)throw Error("cycle");return}if(u>v)[u,v]=[v,u];p[v]=u;s[v]=x^y^t}
 const ports=new Set(),pairs=new Set();
 for(const [a,b,t] of G.edges){let u=a>>2,v=b>>2,k=[Math.min(u,v),Math.max(u,v)].join(",");if(a<0||b<0||a>=n||b>=n||u===v||pairs.has(k)||ports.has(a)||ports.has(b)||![0,1].includes(t))throw Error("invalid");ports.add(a);ports.add(b);pairs.add(k);merge(a,b,t)}
 if(ports.size!==n)throw Error("degree");
 for(let v=0;v<G.types.length;v++){if(G.types[v]==="E"){for(let j=1;j<4;j++)merge(4*v,4*v+j,0)}else if(G.types[v]!=="B")throw Error("type")}
 const normalize=()=>{const f=new Map();for(let v=0;v<G.types.length;v++)if(G.types[v]==="B"){let a=[0,1,2,3].map(j=>{let [r,t]=find(4*v+j);return (r+1)*(t?-1:1)}).sort((x,y)=>x-y),b=a.map(x=>-x).sort((x,y)=>x-y);if(b.join(",")<a.join(","))a=b;let k=a.join(",");if(!f.has(k))f.set(k,{a,parents:[]});f.get(k).parents.push(v)}return [...f.values()]};
 let F=normalize(),freq=new Map();for(const {a} of F)for(const v of new Set(a.map(Math.abs)))freq.set(v,(freq.get(v)||0)+1);
 if(!freq.size)throw Error("no B");
 let gauge=[...freq].sort((a,b)=>b[1]-a[1]||a[0]-b[0])[0][0];
 let T=F.map(({a,parents})=>{let vs=[...new Set(a.map(Math.abs))].filter(v=>v!==gauge).sort((x,y)=>x-y),ok=[];for(let w=0;w<2**vs.length;w++)if(a.reduce((s,l)=>s+((Math.abs(l)===gauge?0:w>>vs.indexOf(Math.abs(l))&1)^+(l<0)),0)===2)ok.push(w);return {vs,ok,parents}});
 let trace=[];for(const [v,k] of freq){if(v===gauge||k>2)continue;L.bucketScans+=T.length;let B=T.filter(t=>t.vs.includes(v));if(!B.length)continue;let vs=[...new Set(B.flatMap(t=>t.vs))].filter(x=>x!==v).sort((a,b)=>a-b);if(vs.length>12)continue;let ok=[],lift=[];for(let w=0;w<2**vs.length;w++)for(let b=0;b<2;b++){let good=B.every(t=>{L.tableTests++;let z=t.vs.reduce((q,x,i)=>q|((x===v?b:w>>vs.indexOf(x)&1)<<i),0);return t.ok.includes(z)});if(good){ok.push(w);lift.push(b);break}}
 let out={vs,ok,parents:[...new Set(B.flatMap(t=>t.parents))]};
 // Separate relational join algorithm verifies projection and every stored extension.
 let J=[new Map()];for(const t of B){let next=[];for(const a of J)for(const w of t.ok){L.joinChecks++;let m=new Map(a),good=true;for(let i=0;i<t.vs.length;i++){let x=t.vs[i],b=w>>i&1;if(m.has(x)&&m.get(x)!==b){good=false;break}m.set(x,b)}if(good)next.push(m)}J=next}
 let M=new Map();for(const m of J){let w=vs.reduce((q,x,i)=>q|(m.get(x)<<i),0);if(!M.has(w))M.set(w,new Set());M.get(w).add(m.get(v))}if(M.size!==ok.length||ok.some((w,i)=>!M.get(w)?.has(lift[i])))throw Error("projection");
 trace.push({v,vs,ok,lift,parents:out.parents});T=T.filter(t=>!B.includes(t));T.push(out)}
 const clauses=[],others=[];for(const t of T){let miss=[];for(let w=0;w<2**t.vs.length;w++)if(!t.ok.includes(w))miss.push(w);if(miss.length===1)clauses.push({ls:t.vs.map((v,i)=>miss[0]>>i&1?-v:v),parents:t.parents});else if(miss.length)others.push(t)}
 return {gauge,clauses,others,trace,L,initial:F.length,final:T.length,find};
}

function extract(C){
 let key=a=>a.slice().sort((x,y)=>x-y).join(","),idx=new Map(C.map(c=>[key(c.ls),c])),R=[],tests=0;
 for(const c of C){if(c.ls.length<2||new Set(c.ls.map(Math.abs)).size!==c.ls.length)continue;let parents=[...c.parents],pairs=[],yes=true;for(let i=0;i<c.ls.length;i++)for(let j=i+1;j<c.ls.length;j++){tests++;let t=idx.get(key([-c.ls[i],-c.ls[j]]));if(!t)yes=false;else{parents.push(...t.parents);pairs.push(t.ls)}}if(yes)R.push({ls:c.ls,parents:[...new Set(parents)].sort((a,b)=>a-b),rhs:1-c.ls.filter(x=>x<0).length})}return {R,tests}
}

function powerTwo(R,V,q){
 // Unit pivots followed by exact division of the even active subsystem.
 const mod=(x,m)=>((x%m)+m)%m;let n=V.length,m=R.length,src=R.map(r=>[...V.map(v=>r.ls.includes(v)?1:r.ls.includes(-v)?-1:0),r.rhs]),A=src.map(r=>r.map(x=>mod(x,q))),Y=Array.from({length:m},(_,i)=>Array.from({length:m},(_,j)=>+(i===j))),active=V.map((_,i)=>i),rows=Array.from({length:m},(_,i)=>i),Q=q,ops=0,levels=[],certificate=null;
 while(Q>1&&rows.length){let pivots=0;for(;;){let ri=-1,cj=-1;for(const i of rows){let c=active.find(j=>A[i][j]%2);if(c!==undefined){ri=i;cj=c;break}}if(ri<0)break;let u=1;while(mod(u*A[ri][cj],Q)!==1){u+=2;ops++}for(let j=0;j<=n;j++){A[ri][j]=mod(A[ri][j]*u,Q);ops++}for(let j=0;j<m;j++){Y[ri][j]=mod(Y[ri][j]*u,q);ops++}for(const i of rows)if(i!==ri&&A[i][cj]){let f=A[i][cj];for(let j=0;j<=n;j++){A[i][j]=mod(A[i][j]-f*A[ri][j],Q);ops++}for(let j=0;j<m;j++){Y[i][j]=mod(Y[i][j]-f*Y[ri][j],q);ops++}}rows=rows.filter(i=>i!==ri);active=active.filter(j=>j!==cj);pivots++}
 levels.push({Q,pivots,remaining:rows.length});let bad=rows.find(i=>A[i][n]%2);if(bad!==undefined){certificate=Y[bad].map(y=>mod(y*(Q/2),q));break}
 for(const i of rows)for(let j=0;j<=n;j++){if(A[i][j]%2)throw Error("division");A[i][j]/=2;ops++}Q/=2;
 }
 let checker=0;if(certificate){for(let j=0;j<=n;j++){let sum=0;for(let i=0;i<m;i++){sum=mod(sum+certificate[i]*src[i][j],q);checker++}if(j<n?sum!==0:sum===0)throw Error("bad modular witness")}}
 return {q,levels,ops,checker,certificate}
}

function affine(R,V,cap=4096){
 // BigInt is used for exact bit vectors; report bitwise operations, not constant-time tariff.
 let n=V.length,mask=R.map(r=>r.ls.reduce((s,l)=>s|(1n<<BigInt(V.indexOf(Math.abs(l)))),0n)),A=mask.map((x,i)=>x|(BigInt((R[i].rhs%2+2)%2)<<BigInt(n))),piv=[],ops=0,checks=0;
 let bit=(x,i)=>Number(x>>BigInt(i)&1n),pc=x=>{let s=0;while(x){x&=x-1n;s++}return s};
 for(let j=0;j<n;j++){let k=piv.length,i=A.findIndex((x,i)=>i>=k&&bit(x,j));if(i<0)continue;[A[i],A[k]]=[A[k],A[i]];for(let l=0;l<A.length;l++)if(l!==k&&bit(A[l],j)){A[l]^=A[k];ops++}piv.push(j)}
 if(A.some(x=>x===1n<<BigInt(n)))return {status:"UNSAT-parity",ops};
 const free=V.map((_,i)=>i).filter(i=>!piv.includes(i)),dimension=free.length;if(dimension>Math.log2(cap))return {status:"UNKNOWN-cap",rank:piv.length,dimension,ops};
 let hist={},witness=null;
 for(let j=0;j<2**dimension;j++){let w=free.reduce((z,v,i)=>z|(BigInt(j>>i&1)<<BigInt(v)),0n);for(let i=0;i<piv.length;i++)if((pc(w&A[i])+bit(A[i],n))&1)w|=1n<<BigInt(piv[i]);let bad=0;for(let i=0;i<R.length;i++){let val=R[i].ls.reduce((s,l)=>s+(l>0?bit(w,V.indexOf(l)):-bit(w,V.indexOf(-l))),0);checks++;if((val-R[i].rhs)%2)throw Error("affine replay");if(val!==R[i].rhs)bad++}hist[bad]=(hist[bad]||0)+1;if(!bad&&!witness)witness=V.map((v,i)=>[v,bit(w,i)])}
 return {status:witness?"ROW-SAT":"UNSAT-rows",rank:piv.length,dimension,words:2**dimension,ops,checks,hist,witness,rref:A.map(String),free:free.map(i=>V[i])}
}

function cnf(x){return x.dimacs.trimEnd().split("\n").slice(1).map((l,i)=>({ls:l.split(/\s+/).map(Number).slice(0,-1),parents:[i+1]}))}

function run(compile,corpus,reg){
 if(sha("abc")!=="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"||sha("")!=="e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855")throw Error("sha");
 let roots=[],controls=[];
 for(const id of ["JOINT-24","RANDOM-3CNF-40"]){
 let x=corpus.instances.find(z=>z.id===id),r=reg.instances.find(z=>z.alias==="EB-"+id),g=compile({nvars:x.nvars,dimacs:x.dimacs}),str=JSON.stringify(g.network)+"\n",auth={sha:sha(str),N:str.length*8,cnf:sha(x.dimacs),map:sha(JSON.stringify(g.source_map)+"\n")};if(auth.sha!==r.sha256||auth.N!==r.N_bits||auth.cnf!==r.source_cnf.sha256||auth.map!==r.source_map_sha256)throw Error("auth");
 let p=project(g.network),e=extract(p.clauses),V=[...new Set(p.clauses.flatMap(c=>c.ls.map(Math.abs)))].sort((a,b)=>a-b),a=affine(e.R,V),z=powerTwo(e.R,V,16),c=cnf(x),d=extract(c),cv=Array.from({length:x.nvars},(_,i)=>i+1),ca=affine(d.R,cv),cz=powerTwo(d.R,cv,16);
 // Provenance not used in discovery. Audit native clauses against original relative source coordinates only now.
 let byRoot=new Map();for(let i=1;i<=x.nvars;i++){let [port,t]=g.source_map.representative_ports["x"+i],[v,s]=p.find(port);byRoot.set(v+1,[i,t^s])}let [fp,ft]=g.source_map.representative_ports.f,[fv,fs]=p.find(fp);if(fv+1!==p.gauge)throw Error("anchor map");let f=ft^fs;
 let key=a=>a.slice().sort((x,y)=>x-y).join(","),cc=c.map(c=>key(c.ls)).sort(),nc=p.clauses.map(c=>key(c.ls.map(l=>{let [i,s]=byRoot.get(Math.abs(l));return i*((+(l<0)^s^f)?-1:1)}))).sort();if(JSON.stringify(cc)!==JSON.stringify(nc)||p.others.length)throw Error("adapter audit");
 roots.push({id,auth,guard:"EMPTY",internalGauge:{carrier1based:p.gauge,value:0,dischargedByGlobalComplement:true},residual:"ROOT",native:{ledger:p.L,initial:p.initial,final:p.final,traceLength:p.trace.length,traceHash:sha(JSON.stringify(p.trace)),chartHash:sha(JSON.stringify(p.clauses)),V,rows:e.R,rowChecks:e.tests,affine:a,modular:z},companion:{rows:d.R,affine:ca,modular:cz},mapAudit:"exact sorted clause multiset under relative source map"});
 }
 for(const id of ["CYCLIC-3DM-4","CYCLIC-3DM-8","CYCLIC-3DM-16"]){let x=corpus.instances.find(z=>z.id===id),r=reg.instances.find(z=>z.alias==="EB-"+id).source_cnf;if(sha(x.dimacs)!==r.sha256||x.dimacs.length*8!==r.N_bits)throw Error("cnf auth");let e=extract(cnf(x)),V=Array.from({length:x.nvars},(_,i)=>i+1),mods=[2,4,8,16].map(q=>powerTwo(e.R,V,q));controls.push({id,hash:r.sha256,N:r.N_bits,rows:e.R.length,vars:V.length,checks:e.tests,moduli:mods})}
 // SAT and obstruction controls for modular arithmetic and Boolean completion, explicitly not native registrations.
 for(let k of [2,4,8,16,32]){let V=Array.from({length:k},(_,i)=>i+1),R=V.map((v,i)=>({ls:[v,V[(i+1)%k]],rhs:1}));if(k===2)R=[R[0]];let a=affine(R,V),m=powerTwo(R,V,16);if(a.status!=="ROW-SAT"||m.certificate)throw Error("sat control");controls.push({id:"even-cycle-"+k,affine:a,modular:m})}
 return {roots,controls}
}
function branch(C,cap=1000000){
 let events=0,nodes=0,checks=0,initialUnits=0;
 function close(a){for(;;){let change=false;for(let i=0;i<C.length;i++){let u=[],sat=false;for(const l of C[i]){if(++events>cap)throw Error("cap");if(!a.has(Math.abs(l)))u.push(l);else if(a.get(Math.abs(l))===+(l>0)){sat=true;break}}if(sat)continue;if(!u.length)return i;if(u.length===1){a.set(Math.abs(u[0]),+(u[0]>0));change=true}}if(!change)return -1}}
 function rec(a){nodes++;let c=close(a);if(nodes===1)initialUnits=a.size;if(c>=0)return {conflict:c};let count=new Map();for(const r of C)if(!r.some(l=>a.get(Math.abs(l))===+(l>0)))for(const l of r)if(!a.has(Math.abs(l)))count.set(Math.abs(l),(count.get(Math.abs(l))||0)+1);if(!count.size)return {witness:[...a]};let v=[...count].sort((a,b)=>b[1]-a[1]||a[0]-b[0])[0][0];let p=rec(new Map([...a,[v,1]]));if(p.witness)return p;let m=rec(new Map([...a,[v,0]]));return m.witness?m:{v,p,m}}
 let proof;try{proof=rec(new Map())}catch(e){if(e.message==="cap")return {status:"UNKNOWN",events,nodes};throw e}
 function verify(t,a){for(;;){let fresh=new Set(),bad=false;for(const c of C){let u=[];for(const l of c){checks++;if(a.has(l)){u=null;break}if(!a.has(-l))u.push(l)}if(u===null)continue;if(!u.length){bad=true;break}if(u.length===1)fresh.add(u[0])}if(bad||[...fresh].some(l=>fresh.has(-l))){if(t.conflict===undefined)throw Error("inner");return}let add=[...fresh].filter(l=>!a.has(l));if(!add.length)break;for(const l of add)a.add(l)}if(t.conflict!==undefined||t.v===undefined||a.has(t.v)||a.has(-t.v))throw Error("leaf/split");verify(t.p,new Set([...a,t.v]));verify(t.m,new Set([...a,-t.v]))}
 if(proof.witness){let a=new Map(proof.witness);if(!C.every(c=>c.some(l=>a.get(Math.abs(l))===+(l>0))))throw Error("sat")}else verify(proof,new Set());
 return {status:proof.witness?"SAT":"UNSAT",events,nodes,checks,initialUnits,proof}
}

function runExtra(compile,corpus){
 const x=corpus.instances.find(x=>x.id==="RANDOM-3CNF-40"),g=compile({nvars:x.nvars,dimacs:x.dimacs}),s=JSON.stringify(g.network)+"\n";if(sha(s)!=="8a18e86479df916ea5c7fdd760ccd561e4fea3737a94517ab8dc2d28cc7e6bdb"||s.length*8!==5027816)throw Error("auth");const p=project(g.network);if(p.others.length)throw Error("chart");let d=branch(p.clauses.map(c=>c.ls));
 // SAT control: exact source-native projection, including nonclausal tables as all forbidden words.
 let dimacs="p cnf 3 4\n1 2 3 0\n-1 -2 0\n-1 -3 0\n-2 -3 0\n",h=compile({nvars:3,dimacs}),c=project(h.network),C=c.clauses.map(t=>t.ls);
 for(const t of c.others)for(let w=0;w<2**t.vs.length;w++)if(!t.ok.includes(w))C.push(t.vs.map((v,i)=>w>>i&1?-v:v));
 let a=branch(C);if(a.status!=="SAT")throw Error("control");
 let bits=new Map(a.proof.witness);bits.set(c.gauge,0);for(const st of c.trace.slice().reverse()){let w=st.vs.reduce((s,v,i)=>s|((bits.get(v)??0)<<i),0),j=st.ok.indexOf(w);if(j<0)throw Error("lift");bits.set(st.v,st.lift[j])}
 let port=Array.from({length:h.network.types.length*4},(_,i)=>{let [v,b]=c.find(i);return (bits.get(v+1)??0)^b});let checks=0;for(let v=0;v<h.network.types.length;v++){let a=port.slice(v*4,v*4+4);if(h.network.types[v]==="E"?a.some(b=>b!==a[0]):a.reduce((s,x)=>s+x,0)!==2)throw Error("vertex");checks++}for(const [a,b,s] of h.network.edges){if((port[a]^port[b])!==s)throw Error("edge");checks++}let f=h.source_map.representative_ports.f,anchor=port[f[0]]^f[1],w=[1,2,3].map(i=>{let [p,s]=h.source_map.representative_ports["x"+i];return port[p]^s^anchor});if(w.reduce((a,b)=>a+b,0)!==1)throw Error("cnf");
 return {random:{sha:sha(s),N:s.length*8,guard:"EMPTY",residual:"ROOT",gauge:p.gauge,chartHash:sha(JSON.stringify(p.clauses)),parents:p.clauses.map(c=>c.parents),ledger:p.L,...d},nativeSAT:{model:"STRICT-EB4-v1",sha:sha(JSON.stringify(h.network)+"\n"),N:(JSON.stringify(h.network)+"\n").length*8,cnfHash:sha(dimacs),dimacs,witness:w,portBits:port,checks,chart:a,nonclausalTables:c.others.length}}
}
const fs=require('node:fs');const src=fs.readFileSync(process.argv[2],'utf8');const compile=new Function(src.slice(src.indexOf('function compile('),src.indexOf('function auditLocal'))+';return compile')();console.log(JSON.stringify(runExtra(compile,JSON.parse(fs.readFileSync(process.argv[3],'utf8'))),null,2));
