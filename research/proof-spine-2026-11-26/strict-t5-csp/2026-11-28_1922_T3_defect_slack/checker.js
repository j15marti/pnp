function sha(s){
 const K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
 const H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19], W=new Int32Array(64), R=(x,n)=>(x>>>n)|(x<<(32-n));const n=s.length,L=Math.ceil((n+9)/64)*64;
 for(let pos=0;pos<L;pos+=64){for(let j=0;j<16;j++){let a=0;for(let k=0;k<4;k++){let i=pos+4*j+k,b=i<n?s.charCodeAt(i):i===n?128:i>=L-4?(n*8>>>((L-1-i)*8))&255:0;if(b>255)throw Error("nonascii");a=(a<<8)|b}W[j]=a}
 for(let i=16;i<64;i++){let a=W[i-15],b=W[i-2];W[i]=(W[i-16]+(R(a,7)^R(a,18)^(a>>>3))+W[i-7]+(R(b,17)^R(b,19)^(b>>>10)))|0}let [a,b,c,d,e,f,g,h]=H;for(let i=0;i<64;i++){let t=(h+(R(e,6)^R(e,11)^R(e,25))+((e&f)^(~e&g))+K[i]+W[i])|0,u=((R(a,2)^R(a,13)^R(a,22))+((a&b)^(a&c)^(b&c)))|0;h=g;g=f;f=e;e=(d+t)|0;d=c;c=b;b=a;a=(t+u)|0} [a,b,c,d,e,f,g,h].forEach((x,i)=>H[i]=(H[i]+x)|0)}
 return H.map(x=>(x>>>0).toString(16).padStart(8,"0")).join("");
}

function native(G){
 const {types,edges}=G, n=4*types.length,P=Int32Array.from({length:n},(_,i)=>i),S=new Uint8Array(n);
 function find(a){if(P[a]===a)return [a,0];let [r,s]=find(P[a]);S[a]^=s;P[a]=r;return [r,S[a]]}
 function join(a,b,s){let [u,x]=find(a),[v,y]=find(b);if(u===v){if((x^y)!==s)throw Error("parity contradiction");return}if(u<v){P[v]=u;S[v]=x^y^s}else{P[u]=v;S[u]=x^y^s}}
 let joins=0;for(let v=0;v<types.length;v++)if(types[v]==="E")for(let j=1;j<4;j++){join(4*v,4*v+j,0);joins++}
 for(const [a,b,s] of edges){join(a,b,s);joins++}
 const rows=[],seen=new Map();let supportTests=0;for(let v=0;v<types.length;v++)if(types[v]==="B"){
 const p=[0,1,2,3].map(j=>find(4*v+j)),scope=[...new Set(p.map(a=>a[0]))].sort((a,b)=>a-b),ok=[];
 for(let w=0;w<2**scope.length;w++){supportTests++;if(p.reduce((s,[r,b])=>s+(((w>>scope.indexOf(r))&1)^b),0)===2)ok.push(w)}
 const key=JSON.stringify([scope,ok]);if(!seen.has(key)){seen.set(key,rows.length);rows.push({scope,ok,parents:[v]})}else rows[seen.get(key)].parents.push(v)
 }
 return {rows,find,joins,supportTests};
}

function solveRows(original){
 let rows=original.map((a,i)=>({...a,id:i})),next=rows.length,trace=[],joinTests=0,visits=0,nodes=0,cap=4000000;
 const roots=new Set(rows.flatMap(x=>x.scope));
 // Early generalized arc consistency before projection.
 function propagate(R,a){let change=true;while(change){change=false;for(const row of R){let support=0,ones=0,zeros=0;for(const w of row.ok){if(++visits>cap)return null;let good=true;for(let i=0;i<row.scope.length;i++)if(a.has(row.scope[i])&&a.get(row.scope[i])!==((w>>i)&1)){good=false;break}if(good){support++;ones|=w;zeros|=((1<<row.scope.length)-1)^w}}if(!support)return false;for(let i=0;i<row.scope.length;i++){const v=row.scope[i];if(!a.has(v)&&(!((ones>>i)&1)||!((zeros>>i)&1))){a.set(v,(ones>>i)&1);change=true}}}}return true}
 const early=new Map(),er=propagate(rows,early);if(er===false)return {decision:"UNSAT",early:[...early],visits,joins:0};
 if(er===null)return {decision:"UNKNOWN",visits};
 // Eliminate degree <=2 only when total scope <=8. Exact existential table join, retain parent IDs and eliminated coordinates.
 while(true){const occ=new Map();for(const row of rows)for(const v of row.scope){if(!occ.has(v))occ.set(v,[]);occ.get(v).push(row)}
 let chosen=null;for(const [v,rs] of occ){if(rs.length>2)continue;const scope=[...new Set(rs.flatMap(x=>x.scope))].sort((a,b)=>a-b);if(scope.length<=8&&(!chosen||scope.length<chosen.scope.length||(scope.length===chosen.scope.length&&v<chosen.v)))chosen={v,rs,scope}}
 if(!chosen)break;const {v,rs,scope}=chosen,out=scope.filter(x=>x!==v),ok=[],extension=[];
 for(let w=0;w<2**out.length;w++){let ex=[];for(let b=0;b<2;b++){joinTests++;if(rs.every(row=>row.ok.includes(row.scope.reduce((u,x,j)=>u|((x===v?b:(w>>out.indexOf(x))&1)<<j),0))))ex.push(b)}if(ex.length){ok.push(w);extension.push(ex)}}
 const row={id:next++,scope:out,ok,parents:rs.map(x=>x.id)};trace.push({eliminated:v,row,extension});rows=rows.filter(x=>!rs.includes(x));if(out.length||!ok.length)rows.push(row);if(!ok.length)break;
 }
 const deg=new Map();for(const row of rows)for(const v of row.scope)deg.set(v,(deg.get(v)||0)+1);
 const order=[...deg].sort((a,b)=>b[1]-a[1]||a[0]-b[0]).map(x=>x[0]);
 function rec(a){nodes++;if(nodes>10000)return {status:"UNKNOWN"};let p=propagate(rows,a);if(p===null)return {status:"UNKNOWN"};if(!p)return {status:"UNSAT",leaf:true};let v=order.find(x=>!a.has(x));if(v===undefined)return {status:"SAT",assignment:[...a]};let l=rec(new Map([...a,[v,0]]));if(l.status!=="UNSAT")return l;let r=rec(new Map([...a,[v,1]]));if(r.status!=="UNSAT")return r;return {status:"UNSAT",v,l,r}}
 const proof=rec(new Map(early));
 return {decision:proof.status,roots:roots.size,early:[...early],residual:order.length,rows:rows.length,joinTests,visits,nodes,trace,proof};
}

function lift(G,N,clauses,groups){
 const {source_map:M,network}=G,{find}=N;let rowChecks=0,truthChecks=0;const refs=M.representative_ports;
 const rep=(id,sign=0)=>{const [p,s]=refs[id],[r,t]=find(p);return [r,s^t^sign]};
 const match=(p,q)=>p[0]===q[0]&&p[1]===q[1];
 const all=[];for(let i=0;i<M.ternary_clauses.length;i++){
 const [a,b,c]=M.ternary_clauses[i], lit=x=>rep("x"+Math.abs(x),Number(x<0));
 const expected=[[lit(a),lit(b),rep("z"+i),rep("w"+i+"_0")],[rep("z"+i,1),lit(c),rep("f"),rep("w"+i+"_1")]];
 for(let j=0;j<2;j++)for(let k=0;k<2;k++){let v=4*i+2*j+k;const owner=M.vertex_provenance[v];if(network.types[v]!=="B"||owner.join(",")!==["clause",M.original_clause_ids[i],i,j,k].join(","))throw Error("owner");for(let t=0;t<4;t++){rowChecks++;if(!match(find(4*v+t),expected[j][t]))throw Error("port mismatch")}}
 // Exhaust all assignments to the seven relative gadget coordinates, with both f values.
 let valid=0;for(let w=0;w<128;w++){let [a,b,c,z,f,u,v]=Array.from({length:7},(_,j)=>(w>>j)&1);truthChecks++;if(a+b+z+u!==2||1-z+c+f+v!==2)continue;valid++;let k=(a^f)+(b^f)+(c^f);if(k===0||k!==3-(u^f)-(v^f)||Number(k===2)!==(u^v))throw Error("defect identity")}
 all.push({i:i+1,original:M.original_clause_ids[i],slack:[refs["w"+i+"_0"],refs["w"+i+"_1"]],anchor:refs.f,valid});
 }
 const used=new Set();let groupRows=[];for(const group of groups){let mask=new Set(),rhs=0;for(const id of group){if(used.has(id))throw Error("overlap");used.add(id);const c=clauses[id-1];if(c.length!==3)throw Error("not ternary");const indices=M.original_clause_ids.map((p,i)=>p===id?i:-1).filter(i=>i>=0);if(indices.length!==1||M.ternary_clauses[indices[0]].join(",")!==c.join(","))throw Error("not original ternary");rhs^=1^(c.filter(x=>x<0).length&1);for(const l of c){const x=Math.abs(l);if(mask.has(x))mask.delete(x);else mask.add(x)}}
 if(mask.size||rhs!==1)throw Error("invalid dependency");groupRows.push(group.map(id=>all[M.original_clause_ids.indexOf(id)].slack))}
 return {rowChecks,truthChecks,groups:groups.length,covered:used.size,groupRows,all};
}

function companion(clauses,n){
 let visits=0,nodes=0,cap=2000000;function rec(a){nodes++;let change=true;while(change){change=false;for(const c of clauses){let sat=false,free=[];for(const l of c){if(++visits>cap)return {status:"UNKNOWN"};let v=a[Math.abs(l)];if(v===-1)free.push(l);else if(v===Number(l>0)){sat=true;break}}if(sat)continue;if(!free.length)return {status:"UNSAT",leaf:true};if(free.length===1){a[Math.abs(free[0])]=Number(free[0]>0);change=true}}}let v=a.findIndex((x,i)=>i>0&&x===-1);if(v<0)return {status:"SAT",assignment:a};let b=a.slice();a[v]=0;b[v]=1;let l=rec(a);if(l.status!=="UNSAT")return l;let r=rec(b);return r.status==="UNSAT"?{status:"UNSAT",v,l,r}:r}const proof=rec(Array(n+1).fill(-1));return {decision:proof.status,visits,nodes,proof};
}
module.exports={sha,native,solveRows,lift,companion};
