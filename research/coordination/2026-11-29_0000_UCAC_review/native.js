function sha256(s){
 const K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
 const H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19],n=s.length,L=Math.ceil((n+9)/64)*64,B=new Uint8Array(L);for(let i=0;i<n;i++){if(s.charCodeAt(i)>127)throw Error("ASCII");B[i]=s.charCodeAt(i)}B[n]=128;let len=n*8;for(let i=0;i<8;i++){B[L-1-i]=len%256;len=Math.floor(len/256)}const W=new Uint32Array(64),r=(x,k)=>(x>>>k)|(x<<(32-k));for(let o=0;o<L;o+=64){for(let j=0;j<16;j++)W[j]=(B[o+4*j]<<24)|(B[o+4*j+1]<<16)|(B[o+4*j+2]<<8)|B[o+4*j+3];for(let j=16;j<64;j++){let a=W[j-15],b=W[j-2];W[j]=(W[j-16]+(r(a,7)^r(a,18)^(a>>>3))+W[j-7]+(r(b,17)^r(b,19)^(b>>>10)))>>>0}let [a,b,c,d,e,f,g,h]=H;for(let j=0;j<64;j++){let t1=(h+(r(e,6)^r(e,11)^r(e,25))+((e&f)^((~e)&g))+K[j]+W[j])>>>0,t2=((r(a,2)^r(a,13)^r(a,22))+((a&b)^(a&c)^(b&c)))>>>0;[a,b,c,d,e,f,g,h]=[(t1+t2)>>>0,a,b,c,(d+t1)>>>0,e,f,g]}[a,b,c,d,e,f,g,h].forEach((x,i)=>H[i]=(H[i]+x)>>>0)}return H.map(x=>x.toString(16).padStart(8,"0")).join("");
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
 return {network:{format:"STRICT-EB4-v1",types,edges},source_map:{original_n:n,ternary_clauses:F,original_clause_ids:parents,representative_ports:reps,vertex_provenance:owners}};
}

function normalize(G){
 const p=4*G.types.length,adj=Array.from({length:p},()=>[]),port=new Int32Array(p),phase=new Uint8Array(p);port.fill(-1);let scans=0;
 const add=(a,b,s)=>{adj[a].push([b,s]);adj[b].push([a,s])};G.edges.forEach(e=>add(...e));G.types.forEach((t,i)=>{if(t==="E")for(let j=1;j<4;j++)add(4*i,4*i+j,0)});
 let reps=[];for(let a=0;a<p;a++)if(port[a]<0){const id=reps.length;reps.push(a);port[a]=id;const q=[a];for(let k=0;k<q.length;k++){let u=q[k];for(const [v,s] of adj[u]){scans++;let b=phase[u]^s;if(port[v]<0){port[v]=id;phase[v]=b;q.push(v)}else if(port[v]!==id||phase[v]!==b)throw Error("signed inconsistency")}}}
 const rows=[],owners=[];G.types.forEach((t,i)=>{if(t!=="B")return;const r=new Map();for(let j=0;j<4;j++){let v=port[4*i+j],c=phase[4*i+j]?2:1;r.set(v,((r.get(v)||0)+c)%3)}for(let [v,c] of r)if(!c)r.delete(v);if(r.size){rows.push(r);owners.push(i)}});return {reps,rows,owners,scans,port,phase};
}

function chart(A){
 const n=A.reps.length,deg=Array(n).fill(0),rows=A.rows.map(r=>new Map(r));for(const r of rows)for(const v of r.keys())deg[v]++;
 const order=Array.from({length:n},(_,i)=>i).sort((a,b)=>deg[a]-deg[b]||a-b),basis=new Map();let ops=0;
 for(const v of order){let i=rows.findIndex(r=>r.has(v));if(i<0)continue;const r=rows.splice(i,1)[0],k=r.get(v);if(k===2)for(const [u,c] of r)r.set(u,2*c%3);for(const s of rows)if(s.has(v)){const k=s.get(v);for(const [u,c] of r){ops++;const d=((s.get(u)||0)+6-k*c)%3;if(d)s.set(u,d);else s.delete(u)}}basis.set(v,r)}
 if(rows.some(r=>r.size))throw Error("elimination");let forms=new Map();for(const v of order)if(!basis.has(v))forms.set(v,new Map([[v,1]]));for(const [v,r] of Array.from(basis).reverse()){const f=new Map();for(const [u,c] of r)if(u!==v){const g=forms.get(u);if(!g)throw Error("missing backsolve");for(const [k,d] of g){ops++;let z=((f.get(k)||0)+6-c*d)%3;if(z)f.set(k,z);else f.delete(k)}}forms.set(v,f)}
 // Independently verify each original row vanishes under the substitution; free coordinates are identity.
 let check=0;for(const r of A.rows){let f=new Map();for(const [v,c] of r)for(const [u,d] of forms.get(v)){check++;let z=((f.get(u)||0)+c*d)%3;if(z)f.set(u,z);else f.delete(u)}if(f.size)throw Error("bad kernel") }
 for(const v of order)if(!basis.has(v)&&JSON.stringify([...forms.get(v)])!==JSON.stringify([[v,1]]))throw Error("free map");
 // rank certificate: echelon nonzero pivot rows count + reverse derivation (each step invertible). 
 const factors=[],seen=new Set();let support={};for(const f of forms.values()){support[f.size]=(support[f.size]||0)+1;if(f.size===1)continue;if(f.size!==3)return {status:"UNKNOWN",support,ops,check};let l=[...f].map(([v,c])=>c===1?v+1:-v-1).sort((a,b)=>Math.abs(a)-Math.abs(b));if(l[0]<0)l=l.map(x=>-x);let k=l.join(",");if(!seen.has(k)){seen.add(k);factors.push(l)}}
 return {status:"NAE",factors,forms,free:n-basis.size,support,ops,check};
}

function compact(factors){
 let F=factors.map(l=>l.slice()),steps=[],scans=0;const canon=l=>{const s=new Set(l);for(const x of s)if(s.has(-x))return null;let z=[...s].sort((a,b)=>Math.abs(a)-Math.abs(b));if(z[0]<0)z=z.map(x=>-x);return z};
 while(true){let I=new Map();F.forEach((l,i)=>l.forEach(x=>{scans++;let v=Math.abs(x);if(!I.has(v))I.set(v,[]);I.get(v).push(i)}));let e=[...I].filter(([v,a])=>a.length<=2).sort((a,b)=>a[1].length-b[1].length||a[0]-b[0])[0];if(!e)break;let [v,idx]=e;let a=F[idx[0]],b=idx.length===2?F[idx[1]]:null;if(a.length<2||b&&b.length<2)throw Error("short NAE");let z=null;if(b){let x=a.find(l=>Math.abs(l)===v),y=b.find(l=>Math.abs(l)===v);z=canon([...a.filter(l=>Math.abs(l)!==v),...b.filter(l=>Math.abs(l)!==v).map(l=>x===y?-l:l)])}steps.push({v,a,b,z});F=F.filter((_,i)=>!idx.includes(i));if(z)F.push(z)}
 return {F,steps,scans};
}

function clausesOf(F,gauge){let C=[];for(let l of F)for(let s of [1,-1]){let a=l.map(x=>s*x);if(a.includes(-gauge))continue;a=a.filter(x=>x!==gauge);C.push(a)}return C}

function dpll(C,cap=200000){
 let nodes=0,reads=0,unknown=false;
 function rec(A){if(++nodes>cap){unknown=true;return {open:true}}let B=A.slice();while(true){let u=0,counts=new Map();for(const cl of C){let hit=false,un=[];for(const l of cl){reads++;let b=B[Math.abs(l)]||0;if(b===Math.sign(l)){hit=true;break}if(!b)un.push(l)}if(hit)continue;if(!un.length)return {no:true};if(un.length===1){u=un[0];break}for(const l of un)counts.set(Math.abs(l),(counts.get(Math.abs(l))||0)+1)}if(u){B[Math.abs(u)]=Math.sign(u);continue}if(!counts.size)return {sat:B};let v=[...counts].sort((a,b)=>b[1]-a[1]||a[0]-b[0])[0][0],children=[];for(let b of [-1,1]){let D=B.slice();D[v]=b;let t=rec(D);if(t.sat)return t;children.push(t);if(unknown)return {open:true}}return {v,children}}}
 let t=rec([]);return {status:t.sat?"SAT":unknown?"UNKNOWN":"UNSAT",tree:t,nodes,reads};
}

function replay(C,T){let reads=0,nodes=0;function go(D,t){nodes++;let S=D.slice(),changed=true;while(changed){changed=false;let next=[];for(const cl of C){let a=[];let yes=false;for(const l of cl){reads++;if(S.includes(l)){yes=true;break}if(!S.includes(-l))a.push(l)}if(yes)continue;if(a.length===0)return true;if(a.length===1)next.push(a[0])}for(const l of next){if(S.includes(-l))return true;if(!S.includes(l)){S.push(l);changed=true}}}if(t.no||!t.children||S.includes(t.v)||S.includes(-t.v))return false;return go([...S,-t.v],t.children[0])&&go([...S,t.v],t.children[1])}const ok=go([],T);return {ok,reads,nodes}}

function backdoors(C){
 // Clause supports with >=3 variables: exact assignment backdoor to syntactic 2CNF for proper ternary CNF.
 const T=C.filter(c=>c.length===3&&new Set(c.map(Math.abs)).size===3).map(c=>c.map(Math.abs));let H=new Set(),packing=[];for(const t of T)if(t.every(v=>!H.has(v))){packing.push(t);t.forEach(v=>H.add(v))}
 // Maximal matching in primal graph is a lower bound for min vertex cover = anchored partition rank.
 let edges=new Map(),V=new Set();for(const t of T){t.forEach(v=>V.add(v));for(let i=0;i<3;i++)for(let j=i+1;j<3;j++){let a=Math.min(t[i],t[j]),b=Math.max(t[i],t[j]);edges.set(a+","+b,[a,b])}}let used=new Set(),matching=[];for(const [a,b] of edges.values())if(!used.has(a)&&!used.has(b)){used.add(a);used.add(b);matching.push([a,b])}
 // Feasible independent set and resulting exact anchor partition.
 const adj=new Map([...V].map(v=>[v,new Set()]));for(const [a,b] of edges.values()){adj.get(a).add(b);adj.get(b).add(a)}const I=[];let pool=new Set(V);while(pool.size){let v=[...pool].sort((a,b)=>[...adj.get(a)].filter(x=>pool.has(x)).length-[...adj.get(b)].filter(x=>pool.has(x)).length||a-b)[0];I.push(v);pool.delete(v);for(const x of adj.get(v))pool.delete(x)}
 let exact=null;if(V.size<=45){ // diagnostic exponential independent-set branching, cap
 let calls=0,best=I.slice();function dfs(P,Q){if(++calls>2000000)return;if(P.length+Q.length<=best.length)return;if(!P.length){best=Q.slice();return}let v=P.reduce((a,b)=>adj.get(a).size>=adj.get(b).size?a:b);dfs(P.filter(x=>x!==v&&!adj.get(v).has(x)),[...Q,v]);dfs(P.filter(x=>x!==v),Q)}dfs([...V],[]);exact={calls,complete:calls<=2000000,independent:best,rankUpper:V.size-best.length}}
 return {variables:V.size,triples:T.length,assignmentLB:packing.length,assignmentUB:H.size,packing,H:[...H],partitionLB:matching.length,partitionUB:V.size-I.length,matching,independent:I,exact};
}
module.exports={sha256,compile,normalize,chart,compact,clausesOf,dpll,replay,backdoors};
