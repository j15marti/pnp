function sha256(s){
 const K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
 let H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19],w=new Uint32Array(64),buf=new Uint8Array(Math.ceil((s.length+9)/64)*64);
 for(let i=0;i<s.length;i++){let v=s.charCodeAt(i);if(v>127)throw Error("ASCII");buf[i]=v;}buf[s.length]=128;let bits=BigInt(s.length)*8n;for(let i=0;i<8;i++)buf[buf.length-1-i]=Number((bits>>BigInt(i*8))&255n);
 const R=(x,n)=>(x>>>n)|(x<<(32-n));
 for(let off=0;off<buf.length;off+=64){for(let i=0;i<16;i++){let p=off+4*i;w[i]=(buf[p]<<24)|(buf[p+1]<<16)|(buf[p+2]<<8)|buf[p+3];}for(let i=16;i<64;i++){let x=w[i-15],y=w[i-2];w[i]=(w[i-16]+(R(x,7)^R(x,18)^(x>>>3))+w[i-7]+(R(y,17)^R(y,19)^(y>>>10)))>>>0;}
 let [a,b,c,d,e,f,g,h]=H;for(let i=0;i<64;i++){let t1=(h+(R(e,6)^R(e,11)^R(e,25))+((e&f)^((~e)&g))+K[i]+w[i])>>>0,t2=((R(a,2)^R(a,13)^R(a,22))+((a&b)^(a&c)^(b&c)))>>>0;h=g;g=f;f=e;e=(d+t1)>>>0;d=c;c=b;b=a;a=(t1+t2)>>>0;}H=H.map((v,i)=>(v+[a,b,c,d,e,f,g,h][i])>>>0);}
 return H.map(v=>v.toString(16).padStart(8,"0")).join("");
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
 const seen=new Set(),ports=new Set();for(const [a,b,s] of edges){let u=Math.floor(a/4),v=Math.floor(b/4),key=Math.min(u,v)+":"+Math.max(u,v);if(u===v||seen.has(key)||ports.has(a)||ports.has(b)||![0,1].includes(s))throw Error("bad edge");seen.add(key);ports.add(a);ports.add(b)}
 if(used.some(x=>x!==4)||ports.size!==4*types.length)throw Error("degree");
 return {network:{format:"STRICT-EB4-v1",types,edges},source_map:{original_n:n,ternary_clauses:F,original_clause_ids:parents,representative_ports:reps,vertex_provenance:owners}};
}
function closure(net){
 let p=net.types.length*4,adj=Array.from({length:p},()=>[]),visits=0,checks=0,xors=0;
 const link=(a,b,s)=>{adj[a].push([b,s]);adj[b].push([a,s]);};
 for(let [a,b,s] of net.edges)link(a,b,s);
 net.types.forEach((t,i)=>{if(t==="E")for(let j=1;j<4;j++)link(4*i,4*i+j,0);});
 let id=new Int32Array(p).fill(-1),phase=new Int8Array(p),n=0;
 for(let i=0;i<p;i++)if(id[i]<0){id[i]=n++;let q=[i];for(let k=0;k<q.length;k++){let v=q[k];for(let [u,s] of adj[v]){visits++;if(id[u]<0){id[u]=id[v];phase[u]=phase[v]^s;q.push(u);}else if(phase[u]!=(phase[v]^s))return {result:"UNSAT equality",visits};}}}
 let piv=new Map(),factors=0,localPairs=0;
 for(let i=0;i<net.types.length;i++)if(net.types[i]==="B"){
  factors++;let ports=[0,1,2,3].map(j=>4*i+j),scope=[...new Set(ports.map(v=>id[v]))],allowed=[];
  for(let z=0;z<2**scope.length;z++){checks++;if(ports.reduce((s,v)=>s+(((z>>scope.indexOf(id[v]))&1)^phase[v]),0)===2)allowed.push(z);}
  if(!allowed.length)return {result:"UNSAT occupancy",visits,checks};
  for(let a=0;a<scope.length;a++)for(let b=a+1;b<scope.length;b++){let v=((allowed[0]>>a)^(allowed[0]>>b))&1;if(allowed.every(z=>(((z>>a)^(z>>b))&1)===v))localPairs++;}
  let row=0n,rhs=0;for(let v of ports){row^=1n<<BigInt(id[v]);rhs^=phase[v];}while(row){let low=row&-row;if(!piv.has(low)){piv.set(low,[row,rhs]);break;}let [q,b]=piv.get(low);row^=q;rhs^=b;xors++;}if(!row&&rhs)return {result:"UNSAT affine",visits,checks,xors};
 }
 return {result:"UNKNOWN",ports:p,carriers:n,factors,rank:piv.size,free:n-piv.size,visits,checks,xors,localPairFacts:localPairs};
}
function run(corp){
 if(sha256("abc")!=="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad")throw Error("sha");
 let expected=[["JOINT-24","e84a0ab6dc6f74deb8daeea2ccd41cca90e3d1294411877a813471760897c209",5363624],["RANDOM-3CNF-40","8a18e86479df916ea5c7fdd760ccd561e4fea3737a94517ab8dc2d28cc7e6bdb",5027816]];
 return expected.map(([id,hash,N])=>{let x=corp.instances.find(z=>z.id===id),g=compile(x),s=JSON.stringify(g.network)+"\n",actual=sha256(s);if(actual!==hash||s.length*8!==N)throw Error("auth "+id+" "+actual);return {id,hash,N,sourceHash:sha256(x.dimacs),sourceN:x.dimacs.length*8,mapHash:sha256(JSON.stringify(g.source_map)+"\n"),...closure(g.network)};});
}
const fs=require('node:fs'); console.log(JSON.stringify(run(JSON.parse(fs.readFileSync(process.argv[2],'utf8'))),null,2));
