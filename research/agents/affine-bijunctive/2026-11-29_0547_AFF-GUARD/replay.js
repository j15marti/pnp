function sha256(s){
 const K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
 const H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19],w=new Int32Array(64),len=s.length,tot=Math.ceil((len+9)/64)*64,rr=(x,n)=>(x>>>n)|(x<<(32-n));
 for(let o=0;o<tot;o+=64){for(let i=0;i<16;i++){let v=0;for(let j=0;j<4;j++){let k=o+4*i+j;v=(v<<8)|(k<len?s.charCodeAt(k):k===len?128:k>=tot-8?Math.floor(len*8/2**(8*(tot-1-k)))&255:0)}w[i]=v}
 for(let i=16;i<64;i++){let a=w[i-15],b=w[i-2];w[i]=(w[i-16]+(rr(a,7)^rr(a,18)^(a>>>3))+w[i-7]+(rr(b,17)^rr(b,19)^(b>>>10)))|0}
 let [a,b,c,d,e,f,g,h]=H;for(let i=0;i<64;i++){let t=(h+(rr(e,6)^rr(e,11)^rr(e,25))+((e&f)^(~e&g))+K[i]+w[i])|0,u=((rr(a,2)^rr(a,13)^rr(a,22))+((a&b)^(a&c)^(b&c)))|0;h=g;g=f;f=e;e=(d+t)|0;d=c;c=b;b=a;a=(t+u)|0}
 [a,b,c,d,e,f,g,h].forEach((v,i)=>H[i]=(H[i]+v)|0)}
 return H.map(v=>(v>>>0).toString(16).padStart(8,"0")).join("");
}

function compile(instance){
 const lines=instance.dimacs.trimEnd().split("\n");lines.shift();let next=instance.nvars;const F=[];
 for(const line of lines){let a=line.split(/\s+/).map(Number);if(a.pop()!==0)throw Error("bad DIMACS");if(!a.length){let v=++next;F.push([v,v,v],[-v,-v,-v])}else if(a.length<=3){while(a.length<3)a.push(a[a.length-1]);F.push(a)}else{let prev=++next;F.push([a[0],a[1],prev]);for(let j=2;j<a.length-2;j++){let t=++next;F.push([-prev,a[j],t]);prev=t}F.push([-prev,a[a.length-2],a[a.length-1]])}}
 const types=[],used=[],edges=[],groups=new Map();
 const V=t=>{types.push(t);used.push(0);return types.length-1},P=v=>{if(used[v]>=4)throw Error("port");return 4*v+used[v]++},E=(a,b,s=0)=>edges.push([a,b,s]);
 const wire=(a,b,s)=>{let v=Array.from({length:5},()=>V("E"));for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)if(i!==0||j!==1)E(P(v[i]),P(v[j]));E(a,P(v[0]),s);E(b,P(v[1]))};
 const occ=(id,s,p)=>{if(!groups.has(id))groups.set(id,[]);groups.get(id).push([p,s])};
 F.forEach(([a,b,c],i)=>{const L=x=>["x"+Math.abs(x),Number(x<0)],z="z"+i,T=[[L(a),L(b),[z,0]],[[z,1],L(c),["f",0]]];for(let j=0;j<2;j++)for(let k=0;k<2;k++){let v=V("B");for(let [id,s] of T[j])occ(id,s,P(v));occ("w"+i+"_"+j,0,P(v))}});
 for(const [id,O] of groups){if(O.length===2){wire(O[0][0],O[1][0],O[0][1]^O[1][1]);continue}const a=Array.from({length:(O.length-2)/2},()=>V("E"));for(let i=1;i<a.length;i++)wire(P(a[i-1]),P(a[i]),0);let k=0;for(let v of a)while(used[v]<4){let [p,s]=O[k++];wire(P(v),p,s)}if(k!==O.length)throw Error("fanout")}
 const seen=new Set(),ports=new Set();for(let [a,b,s] of edges){let u=a>>2,v=b>>2,key=Math.min(u,v)+":"+Math.max(u,v);if(u===v||seen.has(key)||ports.has(a)||ports.has(b)||![0,1].includes(s))throw Error("graph");seen.add(key);ports.add(a);ports.add(b)}if(used.some(x=>x!==4)||ports.size!==4*types.length)throw Error("degree");
 return {format:"STRICT-EB4-v1",types,edges};
}

function chart(net){
 let n=net.types.length*4,adj=Array.from({length:n},()=>[]),r=new Int32Array(n).fill(-1),s=new Int8Array(n);
 const edge=(a,b,z)=>{adj[a].push([b,z]);adj[b].push([a,z])};net.types.forEach((t,i)=>{if(t==="E")for(let j=1;j<4;j++)edge(4*i,4*i+j,0)});for(let e of net.edges)edge(...e);
 for(let p=0;p<n;p++)if(r[p]===-1){r[p]=p;let st=[p];while(st.length){let a=st.pop();for(let [b,z] of adj[a]){let q=s[a]^z;if(r[b]===-1){r[b]=p;s[b]=q;st.push(b)}else if(r[b]!==p||s[b]!==q)throw Error("signed parity contradiction")}}}
 let fm=new Map(),scans=0;net.types.forEach((t,i)=>{if(t!=="B")return;let p=[0,1,2,3].map(j=>4*i+j),v=[...new Set(p.map(a=>r[a]))].sort((a,b)=>a-b),w=[];for(let x=0;x<2**v.length;x++){scans++;if(p.reduce((acc,a)=>acc+(((x>>v.indexOf(r[a]))&1)^s[a]),0)===2)w.push(x)}let key=JSON.stringify([v,w]);if(!fm.has(key))fm.set(key,[v,w,[]]);fm.get(key)[2].push(i)});
 let f=[...fm.values()],initial=[...new Set(f.flatMap(a=>a[0]))].length,forget=0;
 for(;;){let cnt=new Map();for(let [v] of f)for(let x of v)cnt.set(x,(cnt.get(x)||0)+1);let changed=false;f=f.map(([v,w,o])=>{let j=v.findIndex(x=>cnt.get(x)===1);if(j<0)return[v,w,o];changed=true;forget++;let u=v.filter((_,i)=>i!==j),z=[...new Set(w.map(x=>(x&((1<<j)-1))|((x>>(j+1))<<j)))].sort((a,b)=>a-b);return[u,z,o]});if(!changed)break}
 let v=[...new Set(f.flatMap(a=>a[0]))].sort((a,b)=>a-b),ix=new Map(v.map((x,i)=>[x,i]));
 return {v,f:f.map(([u,w,o])=>[u.map(x=>ix.get(x)),w,o]),initial,forget,scans};
}

function verifyMoment(C,cert){
 const hash=sha256(JSON.stringify({v:C.v,f:C.f}));if(hash!==cert.chart_sha256)throw Error("chart hash mismatch "+hash);
 const pair=(a,b)=>a+","+b,es=new Set();for(let [v] of C.f)for(let i=0;i<v.length;i++)for(let j=i+1;j<v.length;j++)es.add(pair(C.v[v[i]],C.v[v[j]]));
 let E=[...es].map(x=>x.split(",").map(Number)).sort((a,b)=>a[0]-b[0]||a[1]-b[1]),idx=new Map(E.map(([a,b],i)=>[pair(a,b),i])),rows=[];
 for(let [v,w] of C.f){let z=Array.from({length:8},(_,i)=>i).find(x=>!w.includes(x)),c=[],rhs=2;if(v.length!==3||w.length!==6||w.includes(z^7))throw Error("NAE");for(let i=0;i<3;i++)for(let j=i+1;j<3;j++){let k=1-2*(((z>>i)^(z>>j))&1);c.push([idx.get(pair(C.v[v[i]],C.v[v[j]])),k]);if(k<0)rhs--}for(let x=0;x<8;x++){let sum=0,k=0;for(let i=0;i<3;i++)for(let j=i+1;j<3;j++)sum+=c[k++][1]*(((x>>i)^(x>>j))&1);if((sum===rhs)!==w.includes(x))throw Error("row truth")};rows.push([c,rhs])}
 let ad=new Map();for(let [a,b] of E){if(!ad.has(a))ad.set(a,new Set());if(!ad.has(b))ad.set(b,new Set());ad.get(a).add(b);ad.get(b).add(a)}
 let ineq=[];for(let [a,b] of E)for(let c of [...ad.get(a)].sort((x,y)=>x-y))if(c>b&&ad.get(b).has(c)){let t=[idx.get(pair(a,b)),idx.get(pair(a,c)),idx.get(pair(b,c))];ineq.push([t.map(i=>[i,1]),2]);for(let k of t)ineq.push([t.map(i=>[i,i===k?1:-1]),0])}
 for(let i=0;i<E.length;i++)ineq.push([[[i,1]],1]);for(let i=0;i<E.length;i++)ineq.push([[[i,-1]],0]);
 if(JSON.stringify(E[cert.index])!==JSON.stringify(cert.edge))throw Error("edge");
 const gcd=(a,b)=>b?gcd(b,a%b):(a<0n?-a:a),frac=s=>{let [a,b="1"]=String(s).split("/");return[BigInt(a),BigInt(b)]};
 let out=[];for(let bit=0;bit<2;bit++){let all=[...rows,[[[cert.index,1]],bit],...ineq],arm=cert.arms[bit],den=1n;for(let [,s] of arm){let [,b]=frac(s);den=den/gcd(den,b)*b}let accum=new Map(),rhs=0n,products=0,guard=0n,seen=new Set();for(let [i,s] of arm){let [a,b]=frac(s),v=a*(den/b);if(i<0||i>=all.length||seen.has(i)||(i>rows.length&&v<0n))throw Error("invalid multiplier");seen.add(i);let [c,t]=all[i];rhs+=v*BigInt(t);if(i===rows.length)guard=v;for(let [j,k] of c){accum.set(j,(accum.get(j)||0n)+v*BigInt(k));products++}}if(rhs!==-den||[...accum.values()].some(x=>x!==0n))throw Error("bad Farkas");out.push({bit,rows:arm.length,products,guard:guard.toString()+"/"+den.toString()})}
 return {hash,edge:cert.edge,observations:E.length,arms:out};
}

function guards(C,limit=100){
 const n=C.v.length,bit=i=>1n<<BigInt(i+1),forms=[];
 for(let [v,w,o] of C.f){if(v.length!==3||w.length!==6)throw Error("not NAE");let z=Array.from({length:8},(_,i)=>i).find(x=>!w.includes(x));let a=bit(v[0])^bit(v[1])^BigInt((z^(z>>1))&1),b=bit(v[0])^bit(v[2])^BigInt((z^(z>>2))&1);forms.push([a,b,o])}
 let stats={reductions:0,xors:0,scans:0,rounds:0,probes:0,failed:0,admissions:0,intersectionTests:0};
 function basis(rows=[]){let M=new Map();const piv=x=>x.toString(2).length-1;function red(x){stats.reductions++;while(x>1n){let p=piv(x);if(!M.has(p)){// reduce remaining pivots too
 for(let [q,y] of M)if(q<p&&((x>>BigInt(q))&1n)){x^=y;stats.xors++} // map order not sorted: use full sorted pass below instead
 break}x^=M.get(p);stats.xors++}for(let q of [...M.keys()].sort((a,b)=>b-a))if((x>>BigInt(q))&1n){x^=M.get(q);stats.xors++}return x}
 function add(x){x=red(x);if(x===0n)return false;if(x===1n){M.set(0,1n);return true}let p=piv(x);M.set(p,x);return true}
 // canonical descending pass only, replace red with stable sorted order to avoid order issues
 function reduce(x){stats.reductions++;for(let q of [...M.keys()].sort((a,b)=>b-a))if((x>>BigInt(q))&1n){x^=M.get(q);stats.xors++}return x}
 function insert(x){x=reduce(x);if(!x)return false;M.set(piv(x),x);return true}
 for(let x of rows)insert(x);return {M,reduce,insert}}
 function close(rows){let B=basis(rows);for(;;){stats.rounds++;if(B.M.has(0))return B;let changed=false;for(let [a,b] of forms){stats.scans++;a=B.reduce(a);b=B.reduce(b);if(a===1n||b===1n||a===(b^1n))continue;let e=a===0n?b^1n:b===0n||a===b?a^1n:null;if(e!==null){changed=B.insert(e)||changed;if(B.M.has(0))return B}}if(!changed)return B}}
 // Intersection via Gaussian elimination of images of arm A basis modulo arm B.
 function intersection(A,B){let Q=new Map(),out=[];for(let x of A.M.values()){let y=B.reduce(x),orig=x;while(y){stats.intersectionTests++;let p=y.toString(2).length-1;if(!Q.has(p)){Q.set(p,[y,orig]);break}let [z,w]=Q.get(p);y^=z;orig^=w}if(!y)out.push(orig)}return out}
 let root=close([]),events=[],candidates=[...new Set(forms.flatMap(([a,b])=>[a&~1n,b&~1n,(a^b)&~1n]))].sort((a,b)=>a<b?-1:a>b?1:0);
 for(let g of candidates.slice(0,limit)){if(root.M.has(0))break;g=root.reduce(g);if(g<=1n)continue;stats.probes++;let R=[...root.M.values()],A=close([...R,g]),B=close([...R,g^1n]);let a=A.M.has(0),b=B.M.has(0),newRows=a&&b?[1n]:a?[g^1n]:b?[g]:intersection(A,B);if(a||b)stats.failed+=Number(a)+Number(b);let gained=[];for(let x of newRows)if(root.insert(x)){gained.push(x.toString(16));stats.admissions++}if(gained.length){events.push({guard:g.toString(16),armRanks:[A.M.size,B.M.size],armContradictions:[a,b],rows:gained});root=close([...root.M.values()])}}
 return {n,factors:forms.length,candidateCount:candidates.length,rank:root.M.size,status:root.M.has(0)?"UNSAT":"UNKNOWN",stats,events};
}
const fs=require("node:fs");const corpus=JSON.parse(fs.readFileSync(process.argv[2])),registry=JSON.parse(fs.readFileSync(process.argv[3])),cert=JSON.parse(fs.readFileSync(process.argv[4]));
for(let id of ["JOINT-24","RANDOM-3CNF-40"]){let inst=corpus.instances.find(x=>x.id===id),entry=registry.instances.find(x=>x.alias==="EB-"+id),net=compile(inst),raw=JSON.stringify(net)+"\n",hash=sha256(raw);if(hash!==entry.sha256||raw.length*8!==entry.N_bits)throw Error("native auth");let C=chart(net);console.log(JSON.stringify({id,hash,N:raw.length*8,cnfHash:sha256(inst.dimacs),initial:C.initial,forget:C.forget,tableChecks:C.scans,chartHash:sha256(JSON.stringify({v:C.v,f:C.f})),guard:guards(C,100),moment:id==="JOINT-24"?verifyMoment(C,cert):null}));}
