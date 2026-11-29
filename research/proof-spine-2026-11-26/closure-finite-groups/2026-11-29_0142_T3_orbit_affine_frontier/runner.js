function sha(s){
 const K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
 const H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];const n=s.length,N=Math.ceil((n+9)/64)*64,buf=new Uint8Array(N);for(let i=0;i<n;i++){if(s.charCodeAt(i)>127)throw Error("nonascii");buf[i]=s.charCodeAt(i)}buf[n]=128;let len=n*8;for(let i=0;i<8;i++){buf[N-1-i]=len%256;len=Math.floor(len/256)}const ro=(x,k)=>(x>>>k)|(x<<(32-k));const W=new Uint32Array(64);
 for(let p=0;p<N;p+=64){for(let i=0;i<16;i++)W[i]=(buf[p+4*i]<<24)|(buf[p+4*i+1]<<16)|(buf[p+4*i+2]<<8)|buf[p+4*i+3];for(let i=16;i<64;i++){let a=W[i-15],b=W[i-2];W[i]=(W[i-16]+(ro(a,7)^ro(a,18)^(a>>>3))+W[i-7]+(ro(b,17)^ro(b,19)^(b>>>10)))>>>0}let[a,b,c,d,e,f,g,h]=H;for(let i=0;i<64;i++){let t=(h+(ro(e,6)^ro(e,11)^ro(e,25))+((e&f)^(~e&g))+K[i]+W[i])|0;let u=((ro(a,2)^ro(a,13)^ro(a,22))+((a&b)^(a&c)^(b&c)))|0;h=g;g=f;f=e;e=(d+t)|0;d=c;c=b;b=a;a=(t+u)|0} [a,b,c,d,e,f,g,h].forEach((x,i)=>H[i]=(H[i]+x)>>>0)}
 return H.map(x=>x.toString(16).padStart(8,"0")).join("");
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

function parity(x){let p=0;while(x){x&=x-1n;p^=1}return p}

function run(instance,reg,depth=4){
 const g=compile(instance),bytes=JSON.stringify(g.network)+"\n",hash=sha(bytes),mapHash=sha(JSON.stringify(g.source_map)+"\n"),cnfHash=sha(instance.dimacs);
 if(reg&&(hash!==reg.sha256||bytes.length*8!==reg.N_bits||mapHash!==reg.source_map_sha256||cnfHash!==reg.source_cnf.sha256||instance.dimacs.length*8!==reg.source_cnf.N_bits))throw Error("authentication failure "+instance.id);
 const {types,edges}=g.network, np=4*types.length, adj=Array.from({length:np},()=>[]);let edgeChecks=0;
 const link=(a,b,s)=>{adj[a].push([b,s]);adj[b].push([a,s])};
 for(const [a,b,s] of edges)link(a,b,s);
 types.forEach((t,v)=>{if(t==="E")for(let i=1;i<4;i++)link(4*v,4*v+i,0)});
 const idx=new Int32Array(np).fill(-1),sgn=new Uint8Array(np),reps=[];
 for(let p=0;p<np;p++)if(idx[p]<0){let j=reps.length;reps.push(p);idx[p]=j;let q=[p];for(let k=0;k<q.length;k++){let a=q[k];for(const[b,s]of adj[a]){edgeChecks++;let z=sgn[a]^s;if(idx[b]<0){idx[b]=j;sgn[b]=z;q.push(b)}else if(idx[b]!==j||sgn[b]!==z)throw Error("signed contradiction")}}}
 const n=reps.length,bit=j=>1n<<BigInt(j+1),rows=[],deg=new Int32Array(n);let localChecks=0;
 types.forEach((t,v)=>{if(t!=="B")return;const vs=Array.from(new Set([0,1,2,3].map(k=>idx[4*v+k]))).sort((a,b)=>a-b),support=[];for(let w=0;w<1<<vs.length;w++){let sum=0;for(let k=0;k<4;k++)sum+=((w>>vs.indexOf(idx[4*v+k]))&1)^sgn[4*v+k];localChecks++;if(sum===2)support.push(w)}for(const w of support)if(!support.includes(w^((1<<vs.length)-1)))throw Error("complement fail");vs.forEach(j=>deg[j]++);rows.push({vs,support,owner:v})});
 const rootorder=Array.from({length:n},(_,i)=>i).sort((a,b)=>deg[b]-deg[a]||reps[a]-reps[b]).slice(0,depth);
 const counter=()=>({rowVisits:0,localParity:0,geXor:0,geScan:0,rounds:0,leaves:0,dead:0,peakBasisRows:0});
 function high(x){return x.toString(2).length-1}
 function insert(B,x,c){while(x){c.geScan++;let k=high(x);if(B.has(k)){x^=B.get(k);c.geXor++}else{B.set(k,x);c.peakBasisRows=Math.max(c.peakBasisRows,B.size);return true}}return false}
 function reduce(B,x,c){for(const[k,r]of [...B].sort((a,b)=>b[0]-a[0])){c.geScan++;if((x>>BigInt(k))&1n){x^=r;c.geXor++}}return x}
 function close(guard,c,reverse=false){c.leaves++;const a=new Int8Array(n).fill(-1);for(const[j,b]of guard)a[j]=b;const order=reverse?[...rows].reverse():rows;let B;
 for(;;){c.rounds++;let changed=false;B=new Map();for(let j=0;j<n;j++)if(a[j]>=0)insert(B,bit(j)|BigInt(a[j]),c);
 for(const r of order){const {vs,support}=r;const live=support.filter(w=>{c.rowVisits++;return vs.every((j,k)=>a[j]<0||a[j]===((w>>k)&1))});if(!live.length){c.dead++;return null}
 for(let mask=1;mask<1<<vs.length;mask++){let val=parity(BigInt(mask&live[0])),ok=true;for(const w of live){c.localParity++;if(parity(BigInt(mask&w))!==val){ok=false;break}}if(ok){let x=BigInt(val);vs.forEach((j,k)=>{if(mask>>k&1)x|=bit(j)});insert(B,x,c)}}
 if(B.has(0)){c.dead++;return null}}
 for(let j=0;j<n;j++)if(a[j]<0){let z=reduce(B,bit(j),c);if(z===0n||z===1n){a[j]=Number(z);changed=true}}
 if(!changed)return B;
 }}
 function intersect(A,B,c){const R=new Map(),C=new Map(),out=new Map();for(const x of A.values()){let y=reduce(B,x,c),z=x;while(y){let k=high(y);c.geScan++;if(R.has(k)){y^=R.get(k);z^=C.get(k);c.geXor+=2}else{R.set(k,y);C.set(k,z);break}}if(!y)insert(out,z,c)}return out}
 function comp(B,c){const C=new Map();for(const x of B.values())insert(C,x^BigInt(parity(x>>1n)),c);return C}
 const rootC=counter(),root=close([],rootC);if(!root)return{hash,N:bytes.length*8,cnfHash,mapHash,root:"UNSAT",n,rootC};
 function frontier(gauge,reverse){const c=counter();let A=null;for(let word=0;word<1<<depth;word++){if(gauge&&(word&1))continue;let B=close(rootorder.map((j,k)=>[j,(word>>k)&1]),c,reverse);if(!B)continue;A=A===null?B:intersect(A,B,c);if(gauge)A=intersect(A,comp(B,c),c)}return{A,c}}
 const full=frontier(false,false),orbit=frontier(true,false),replay=frontier(true,true);
 const check=counter();function equivalent(A,B){if(!A||!B)return A===B;return A.size===B.size&&[...A.values()].every(x=>reduce(B,x,check)===0n)}
 if(!equivalent(full.A,orbit.A)||!equivalent(orbit.A,replay.A))throw Error("consensus mismatch");
 const credit=new Map(root),independent=[];if(orbit.A)for(const x of orbit.A.values()){if(insert(credit,x,check))independent.push({ports:reps.filter((p,j)=>Boolean(x&bit(j))),rhs:Number(x&1n)})}
 const rank=orbit.A?.size??null;
 return {model:"STRICT-EB4-v1",hash,N:bytes.length*8,cnfHash,cnfN:instance.dimacs.length*8,mapHash,n,owners:rows.length,rootRank:root.size,frontierRank:rank,delta:rank===null?null:rank-root.size,independent,decision:orbit.A?"UNKNOWN":"UNSAT",splitOriginalPorts:rootorder.map(j=>reps[j]),edgeChecks,localChecks,rootC,full:full.c,orbit:orbit.c,reverseReplay:replay.c,comparison:check,guard:"EMPTY",residual:"ROOT"};
}
const fs=require('node:fs'); const corpus=JSON.parse(fs.readFileSync(process.argv[2],'utf8')),registry=JSON.parse(fs.readFileSync(process.argv[3],'utf8')); const out=[]; for(const id of ['JOINT-24','RANDOM-3CNF-40'])out.push({id,...run(corpus.instances.find(x=>x.id===id),registry.instances.find(x=>x.alias==='EB-'+id),4)}); for(const [id,dimacs] of [['SAT-control','p cnf 1 1\n1 0\n'],['UNSAT-control','p cnf 1 2\n1 0\n-1 0\n']])out.push({id,...run({id,nvars:1,dimacs},null,2)}); console.log(JSON.stringify(out,null,2));
