// Node reproduction: node audit.js compile.js benchmarks.json instance-registry-v1.json > results.json
const fs=require('fs');
function sha(s){const K=[],H=[];for(let p=2;K.length<64;p++){let prime=true;for(let q=2;q*q<=p;q++)if(p%q===0){prime=false;break}if(prime){if(H.length<8)H.push(Math.floor((Math.sqrt(p)%1)*4294967296)|0);K.push(Math.floor((Math.cbrt(p)%1)*4294967296)|0)}}const n=s.length,bytes=new Uint8Array(Math.ceil((n+9)/64)*64);for(let i=0;i<n;i++){let c=s.charCodeAt(i);if(c>127)throw Error("nonASCII");bytes[i]=c}bytes[n]=128;let b=n*8;for(let i=0;i<8;i++){bytes[bytes.length-1-i]=b%256;b=Math.floor(b/256)}const ro=(x,k)=>(x>>>k)|(x<<(32-k));let W=new Int32Array(64);for(let j=0;j<bytes.length;j+=64){for(let i=0;i<16;i++){let k=j+4*i;W[i]=(bytes[k]<<24)|(bytes[k+1]<<16)|(bytes[k+2]<<8)|bytes[k+3]}for(let i=16;i<64;i++){let a=W[i-15],b=W[i-2];W[i]=(W[i-16]+(ro(a,7)^ro(a,18)^(a>>>3))+W[i-7]+(ro(b,17)^ro(b,19)^(b>>>10)))|0}let [a,b,c,d,e,f,g,h]=H;for(let i=0;i<64;i++){let t=(h+(ro(e,6)^ro(e,11)^ro(e,25))+((e&f)^(~e&g))+K[i]+W[i])|0,u=((ro(a,2)^ro(a,13)^ro(a,22))+((a&b)^(a&c)^(b&c)))|0;[a,b,c,d,e,f,g,h]=[(t+u)|0,a,b,c,(d+t)|0,e,f,g]}[a,b,c,d,e,f,g,h].forEach((v,i)=>H[i]=(H[i]+v)|0)}return H.map(x=>(x>>>0).toString(16).padStart(8,"0")).join("")}
function run(G,sha,mode="native"){
 const start=Date.now(),count={union:0,table:0,join:0,closure:0,polyEval:0,polyXor:0,multiple:0,replay:0}; let tables=[],orig=[],map=[],elim=[],forced=[],gauge=null,contr=false,n;
 const proj=(w,S,T)=>T.reduce((z,v,j)=>z|(((w>>S.indexOf(v))&1)<<j),0);
 const all=(S)=>Array.from({length:2**S.length},(_,i)=>i);
 const mk=(S,ok,ids)=>({S,W:all(S).filter(w=>{count.table++;return ok(w)}),ids});
 if(mode==="native"){
  n=4*G.types.length;const p=Int32Array.from({length:n},(_,i)=>i),z=new Uint8Array(n),size=new Int32Array(n).fill(1);
  function f(i){let j=i,b=0;while(p[j]!==j){b^=z[j];j=p[j];count.union++}return [j,b]}
  function u(i,j,k){count.union++;let [a,b]=f(i),[c,d]=f(j);if(a===c){if((b^d)!==k)contr=true;return}if(size[a]<size[c]){[a,c]=[c,a]}p[c]=a;z[c]=b^d^k;size[a]+=size[c]}
  G.types.forEach((t,i)=>{if(t==="E")for(let j=1;j<4;j++)u(4*i,4*i+j,0)});G.edges.forEach(([a,b,s])=>u(a,b,s));map=Array.from({length:n},(_,i)=>f(i));
  // Verify all E/edge maps independently.
  G.types.forEach((t,i)=>{if(t==="E")for(let j=1;j<4;j++){if(map[4*i].join()!=map[4*i+j].join())throw Error("E map")}});G.edges.forEach(([a,b,s])=>{if(map[a][0]!==map[b][0]||(map[a][1]^map[b][1])!==s)throw Error("edge map")});
  G.types.forEach((t,i)=>{if(t==="B"){const a=map.slice(4*i,4*i+4),S=[...new Set(a.map(q=>q[0]))].sort((a,b)=>a-b);tables.push(mk(S,w=>a.reduce((s,[r,b])=>s+(((w>>S.indexOf(r))&1)^b),0)===2,[i]))}});
 }else{n=G.nvars;G.dimacs.trim().split("\n").slice(1).forEach((l,i)=>{const a=l.split(/\s+/).map(Number).slice(0,-1),S=[...new Set(a.map(Math.abs))].sort((a,b)=>a-b);tables.push(mk(S,w=>a.some(v=>((w>>S.indexOf(Math.abs(v)))&1)===(v>0?1:0)),[i+1]))})}
 orig=tables.map(t=>({S:t.S.slice(),W:t.W.slice(),ids:t.ids.slice()}));
 function dedup(){const M=new Map();for(const t of tables){if(!t.W.length){contr=true;continue}if(t.W.length===2**t.S.length)continue;let k=t.S.join(",");if(M.has(k)){let x=M.get(k);x.W=x.W.filter(w=>t.W.includes(w));x.ids.push(...t.ids);if(!x.W.length)contr=true}else M.set(k,{S:t.S.slice(),W:t.W.slice(),ids:t.ids.slice()})}tables=[...M.values()]}
 dedup();const raw={rows:tables.length,variables:new Set(tables.flatMap(t=>t.S)).size};
 // Global complement gauge is valid in native model only. Choose highest incidence after exact dedup.
 if(mode==="native"&&tables.length){let freq=new Map();for(const t of tables)for(const v of t.S)freq.set(v,(freq.get(v)||0)+1);gauge=[...freq].sort((a,b)=>b[1]-a[1]||a[0]-b[0])[0][0];tables.push({S:[gauge],W:[0],ids:[]});dedup()}
 function gac(){let dom=new Map(),changed=true;while(changed&&!contr){changed=false;for(const t of tables){let old=t.W.length;t.W=t.W.filter(w=>t.S.every((v,j)=>{count.closure++;return ((dom.get(v)||3)&(1<<((w>>j)&1)))!==0}));if(!t.W.length){contr=true;break}if(old!==t.W.length)changed=true;for(let j=0;j<t.S.length;j++){let v=t.S[j],m=0;for(let w of t.W)m|=1<<((w>>j)&1);let d=(dom.get(v)||3)&m;if(d!==(dom.get(v)||3)){dom.set(v,d);changed=true}}}}return dom}
 let dom=gac();let intake={forced:[...dom].filter(([v,m])=>m!==3).length,rows:tables.length};
 // Exact local joins and existential projections. Protect high-width regions: stop rather than claiming completeness.
 for(let step=0;step<2000&&!contr;step++){
   let occ=new Map();tables.forEach((t,i)=>t.S.forEach(v=>{if(!occ.has(v))occ.set(v,[]);occ.get(v).push(i)}));
   let choices=[];for(const [v,I] of occ){if(v===gauge)continue;let U=[...new Set(I.flatMap(i=>tables[i].S))].sort((a,b)=>a-b);if(I.length<=2&&U.length<=5)choices.push({v,I,U})}
   if(!choices.length)break;choices.sort((a,b)=>a.I.length-b.I.length||a.U.length-b.U.length||a.v-b.v);let {v,I,U}=choices[0],bucket=I.map(i=>tables[i]),S=U.filter(x=>x!==v),W=[],lift=[];
   for(let w of all(S)){let a=[];for(let b=0;b<2;b++){count.join++;let j=U.indexOf(v),q=0;for(let k=0;k<U.length;k++)q|=(U[k]===v?b:((w>>S.indexOf(U[k]))&1))<<k;if(bucket.every(t=>t.W.includes(proj(q,U,t.S))))a.push(b)}if(a.length){W.push(w);lift.push([w,a[0]])}}
   // independent local reverse check by enumeration over union, including both values.
   let check=new Set();for(let q of all(U)){count.replay++;if(bucket.every(t=>t.W.includes(proj(q,U,t.S))))check.add(proj(q,U,S))}if(W.length!==check.size||W.some(w=>!check.has(w)))throw Error("projection");
   elim.push({v,S,lift,parents:bucket.map(t=>({S:t.S,W:t.W,ids:t.ids}))});tables=tables.filter((_,i)=>!I.includes(i));tables.push({S,W,ids:[...new Set(bucket.flatMap(t=>t.ids))]});dedup();
 }
 dom=gac();const vars=[...new Set(tables.flatMap(t=>t.S))].sort((a,b)=>a-b),h=vars.length;
 const summary={raw,intake,eliminated:elim.length,chart:{h,rows:tables.length,words:tables.reduce((a,t)=>a+t.W.length,0),maxScope:Math.max(0,...tables.map(t=>t.S.length)),gauge,hash:sha(JSON.stringify({tables,elim,gauge})+"\n")},forcedAfter:[...dom].filter(([v,m])=>m!==3).length};
 // A low-degree moment relaxation: local vanishing basis + admissible monomial multiples.
 // For each degree, derive all local identities independently from finite word evaluation.
 function poly(D){if(h>60)return {D,status:"dimension cap"};const mons=[],idx=new Map();function add(m,start,k){mons.push(m);if(k===D)return;for(let j=start;j<h;j++)add(m|(1n<<BigInt(j)),j+1,k+1)}add(0n,0,0);mons.sort((a,b)=>{let da=pc(a),db=pc(b);return da-db||(a<b?-1:a>b?1:0)});mons.forEach((m,i)=>idx.set(m,i));const B=new Map(),basisProof=new Map(),generators=[],attemptCap=180000,xorCap=1200000;let attempts=0,xors=0,ref=null,capped=false;function pc(x){let c=0;while(x){x&=x-1n;c++}return c}
   function top(x){return x.toString(2).length-1}
   function insert(p,desc){attempts++;if(attempts>attemptCap){capped=true;return}let proof=1n<<BigInt(generators.length);generators.push(desc);while(p){let k=top(p);if(!B.has(k)){B.set(k,p);basisProof.set(k,proof);if(p===1n)ref=proof;return}p^=B.get(k);proof^=basisProof.get(k);xors++;count.polyXor++;if(xors>xorCap){capped=true;return}}}
   let local=0;
   for(let ti=0;ti<tables.length&&!ref&&!capped;ti++){
    const t=tables[ti],S=t.S.map(v=>vars.indexOf(v));let E=new Map();
    for(let m=0;m<2**S.length;m++){let g=0n;for(let j=0;j<S.length;j++)if((m>>j)&1)g|=1n<<BigInt(S[j]);if(pc(g)>D)continue;
     let ev=0n;for(let j=0;j<t.W.length;j++){count.polyEval++;if((t.W[j]&m)===m)ev|=1n<<BigInt(j)}
     let terms=1n<<BigInt(m);while(ev){let k=top(ev);if(!E.has(k)){E.set(k,[ev,terms]);break}let [e,p]=E.get(k);ev^=e;terms^=p}
     if(ev)continue;local++;
     let base=[];for(let k=0;k<2**S.length;k++)if((terms>>BigInt(k))&1n){let a=0n;for(let j=0;j<S.length;j++)if((k>>j)&1)a|=1n<<BigInt(S[j]);base.push(a)}
     // independently check every allowed word for the relation before admission.
     for(let w of t.W){let value=0;for(let k=0;k<2**S.length;k++)if((terms>>BigInt(k))&1n)value^=Number((w&k)===k);if(value)throw Error("identity")}
     let deg=Math.max(...base.map(pc));for(const mul of mons){if(pc(mul)>D-deg)break;let p=0n;for(const a of base)p^=1n<<BigInt(idx.get(a|mul));count.multiple++;insert(p,{ti,terms:terms.toString(16),mul:mul.toString(16)});if(ref||capped)break}
     if(ref||capped)break
    }
   }
   let cert=null;if(ref){cert=[];let sum=new Set();for(let k=0;k<generators.length;k++)if((ref>>BigInt(k))&1n){let g=generators[k];cert.push(g);let t=tables[g.ti],S=t.S.map(v=>vars.indexOf(v));for(let m=0;m<2**S.length;m++)if((BigInt("0x"+g.terms)>>BigInt(m))&1n){let a=BigInt("0x"+g.mul);for(let j=0;j<S.length;j++)if((m>>j)&1)a|=1n<<BigInt(S[j]);let key=a.toString(16);if(sum.has(key))sum.delete(key);else sum.add(key)}}if(sum.size!==1||!sum.has("0"))throw Error("certificate replay")}
   return {D,monomials:mons.length,local,attempts,xors,rank:B.size,status:ref?"UNSAT":capped?"UNKNOWN cap":"UNKNOWN relaxation",certificate:cert};
 }
 let algebra=[];if(!contr){algebra.push(poly(2));if(algebra[0].status!=="UNSAT")algebra.push(poly(3));}
 // Exact small affine chart enumeration is a control, not a universal algorithm.
 let terminal={status:contr?"UNSAT by empty table":"UNKNOWN"};if(!contr&&h<=16){let hit=null,tests=0;for(let w=0;w<2**h;w++){tests++;if(tables.every(t=>t.W.includes(proj(w,vars,t.S)))){hit=w;break}}terminal={status:hit===null?"UNSAT by exhaustive chart":"SAT",tests};if(hit!==null){let values=new Map(vars.map((v,j)=>[v,(hit>>j)&1]));for(let i=elim.length-1;i>=0;i--){let e=elim[i],w=e.S.reduce((a,v,j)=>a|((values.get(v)||0)<<j),0),q=e.lift.find(x=>x[0]===w);if(!q)throw Error("reverse lift");values.set(e.v,q[1])}for(const t of orig){let w=t.S.reduce((a,v,j)=>a|((values.get(v)||0)<<j),0);if(!t.W.includes(w))throw Error("original witness")}if(mode==="native"){let x=map.map(([v,b])=>(values.get(v)||0)^b);for(const [a,b,s] of G.edges)if((x[a]^x[b])!==s)throw Error("native edge");for(let i=0;i<G.types.length;i++){let z=x.slice(i*4,i*4+4);if(G.types[i]==="E"?z.some(a=>a!==z[0]):z.reduce((a,b)=>a+b)!==2)throw Error("native vertex")}terminal.witnessSHA=sha(x.join("")+"\n")}else terminal.witness=[...values];}}
 return {summary,algebra,terminal,counts:count,elapsedMs:Date.now()-start,chart: {tables,vars,elim,gauge}};
}
const comp=fs.readFileSync(process.argv[2],'utf8'),compile=new Function(comp.slice(comp.indexOf('function compile('),comp.indexOf('function auditLocal('))+';return compile')();const corpus=JSON.parse(fs.readFileSync(process.argv[3],'utf8')),reg=JSON.parse(fs.readFileSync(process.argv[4],'utf8'));const results=[];for(const id of ['JOINT-24','RANDOM-3CNF-40']){const c=corpus.instances.find(x=>x.id===id),r=reg.instances.find(x=>x.alias==='EB-'+id),G=compile(c).network,bytes=JSON.stringify(G)+'\n',hash=sha(bytes),cnfhash=sha(c.dimacs);if(hash!==r.sha256||bytes.length*8!==r.N_bits||cnfhash!==r.source_cnf.sha256||c.dimacs.length*8!==r.source_cnf.N_bits)throw Error('auth');results.push({id:r.instance_id,short:r.short_id,N:r.N_bits,hash,cnfhash,native:run(G,sha),companion:run(c,sha,'cnf')})}for(const c of [{"id":"SAT3","nvars":3,"dimacs":"p cnf 3 2\n1 2 3 0\n-1 2 -3 0\n"},{"id":"UNSAT3","nvars":3,"dimacs":"p cnf 3 8\n1 2 3 0\n1 2 -3 0\n1 -2 3 0\n1 -2 -3 0\n-1 2 3 0\n-1 2 -3 0\n-1 -2 3 0\n-1 -2 -3 0\n"}]){const G=compile(c).network;results.push({id:c.id,hash:sha(JSON.stringify(G)+'\n'),N:(JSON.stringify(G)+'\n').length*8,native:run(G,sha)})}console.log(JSON.stringify(results,null,2));
