function sha(s){
 const K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
 const h=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19],r=(x,n)=>(x>>>n)|(x<<(32-n));
 const len=s.length,L=Math.ceil((len+9)/64)*64,w=new Uint32Array(64);
 const byte=i=>i<len?s.charCodeAt(i):i===len?128:i>=L-8?Number((BigInt(len)*8n>>BigInt((L-1-i)*8))&255n):0;
 for(let j=0;j<L;j+=64){for(let i=0;i<16;i++){let k=j+4*i;w[i]=(byte(k)<<24)|(byte(k+1)<<16)|(byte(k+2)<<8)|byte(k+3)}for(let i=16;i<64;i++){let x=w[i-15],y=w[i-2];w[i]=(w[i-16]+(r(x,7)^r(x,18)^(x>>>3))+w[i-7]+(r(y,17)^r(y,19)^(y>>>10)))>>>0}let [a,b,c,d,e,f,g,z]=h;for(let i=0;i<64;i++){let t=(z+(r(e,6)^r(e,11)^r(e,25))+((e&f)^(~e&g))+K[i]+w[i])|0,u=((r(a,2)^r(a,13)^r(a,22))+((a&b)^(a&c)^(b&c)))|0;[a,b,c,d,e,f,g,z]=[(t+u)|0,a,b,c,(d+t)|0,e,f,g]}[a,b,c,d,e,f,g,z].forEach((x,i)=>h[i]=(h[i]+x)>>>0)}
 return h.map(x=>x.toString(16).padStart(8,"0")).join("");
}

function compile(x){
 const lines=x.dimacs.trimEnd().split("\n");lines.shift();let next=x.nvars;const F=[],parents=[];const add=(a,id)=>{F.push(a);parents.push(id)};
 lines.forEach((l,i)=>{let a=l.split(/\s+/).map(Number);a.pop();let id=i+1;if(!a.length){let v=++next;add([v,v,v],id);add([-v,-v,-v],id)}else if(a.length<=3){while(a.length<3)a.push(a.at(-1));add(a,id)}else{let p=++next;add([a[0],a[1],p],id);for(let j=2;j<a.length-2;j++){let t=++next;add([-p,a[j],t],id);p=t}add([-p,a.at(-2),a.at(-1)],id)}});
 const types=[],used=[],edges=[],groups=new Map(),reps={},owners=[];
 const V=(t,o)=>{types.push(t);used.push(0);owners.push(o);return types.length-1},P=v=>4*v+used[v]++,E=(a,b,s=0)=>edges.push([a,b,s]);
 const wire=(a,b,s)=>{let v=Array.from({length:5},()=>V("E",["wire",a,b]));for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)if(i||j!==1)E(P(v[i]),P(v[j]));E(a,P(v[0]),s);E(b,P(v[1]),0)};
 const occ=(id,s,p)=>{if(!groups.has(id))groups.set(id,[]);groups.get(id).push([p,s])};
 F.forEach(([a,b,c],i)=>{const L=x=>["x"+Math.abs(x),Number(x<0)],z="z"+i,T=[[L(a),L(b),[z,0]],[[z,1],L(c),["f",0]]];for(let j=0;j<2;j++)for(let k=0;k<2;k++){let v=V("B",["clause",parents[i],i,j,k]);for(let [id,s] of T[j])occ(id,s,P(v));occ("w"+i+"_"+j,0,P(v))}});
 for(let [id,O] of groups){reps[id]=O[0];if(O.length===2){wire(O[0][0],O[1][0],O[0][1]^O[1][1]);continue}let a=Array.from({length:(O.length-2)/2},()=>V("E",["carrier",id]));for(let i=1;i<a.length;i++)wire(P(a[i-1]),P(a[i]),0);let k=0;for(let v of a)while(used[v]<4){let [p,s]=O[k++];wire(P(v),p,s)}if(k!==O.length)throw Error("fanout")}
 return {network:{format:"STRICT-EB4-v1",types,edges},source_map:{original_n:x.nvars,ternary_clauses:F,original_clause_ids:parents,representative_ports:reps,vertex_provenance:owners}};
}

function native(G){
 let P=G.types.length*4,p=Array.from({length:P},(_,i)=>i),s=new Uint8Array(P),checks=0,seen=new Set(),ports=new Set();
 function find(i){let a=i,t=0;while(p[a]!==a){t^=s[a];a=p[a]}return [a,t]}
 function link(i,j,k){let [a,u]=find(i),[b,v]=find(j);if(a===b){if((u^v)!==k)throw Error("inconsistent equality");return}if(a>b)[a,b]=[b,a];p[b]=a;s[b]=u^v^k;checks++}
 for(let [a,b,t] of G.edges){let u=a>>2,v=b>>2,key=Math.min(u,v)+":"+Math.max(u,v);if(u===v||seen.has(key)||ports.has(a)||ports.has(b)||t!==0&&t!==1)throw Error("physical graph");seen.add(key);ports.add(a);ports.add(b);link(a,b,t)}
 if(ports.size!==P)throw Error("missing port");for(let v=0;v<G.types.length;v++)if(G.types[v]==="E")for(let j=1;j<4;j++)link(4*v,4*v+j,0);
 let roots=[...new Set(p.map((_,i)=>find(i)[0]))].sort((a,b)=>a-b),ix=new Map(roots.map((r,i)=>[r,i])),map=Array.from({length:P},(_,i)=>{let [r,t]=find(i);return [ix.get(r),t]});
 let B=[];for(let v=0;v<G.types.length;v++)if(G.types[v]==="B")B.push({owner:v,ports:map.slice(4*v,4*v+4)});
 return {roots,map,B,checks};
}

function xorInto(a,b){for(let t of b){if(a.has(t))a.delete(t);else a.add(t)}return a}

function mul(a,b,c){let q=new Set;for(let x of a)for(let y of b){c.products++;let t=x|y;if(q.has(t))q.delete(t);else q.add(t)}return q}

function bitcount(x){let n=0;while(x){x&=x-1n;n++}return n}

function highest(x){return BigInt(x.toString(2).length-1)}

function rankRows(rows){let b=new Map;for(let row of rows){let r=new Set(row);while(r.size){let k=0n;for(let x of r)if(x>k)k=x;if(!b.has(k)){b.set(k,r);break}xorInto(r,b.get(k))}}return b}

function chart(N,gauge=false){
 let m=N.roots.length,basis=new Map,c={products:0,ge:0};let v=Array.from({length:m},(_,i)=>1n<<BigInt(i+1));function reduce(r){while(r>1n){let k=highest(r);if(!basis.has(k))break;r^=basis.get(k);c.ge++}return r}
 for(let b of N.B){let r=0n;for(let [i,t] of b.ports)r^=v[i]^BigInt(t);r=reduce(r);if(r===1n)throw Error("parity contradiction");if(r)basis.set(highest(r),r)}
 if(gauge){let r=reduce(v[0]);if(r>1n)basis.set(highest(r),r);else if(r===1n)throw Error("gauge")}
 let free=[],forms=[];for(let i=0;i<m;i++){let k=BigInt(i+1);if(!basis.has(k)){free.push(i);forms[i]=1n<<BigInt(free.length)}else{let r=basis.get(k)^v[i],f=r&1n;for(let j=0;j<i;j++)if(r&v[j])f^=forms[j];forms[i]=f}}
 function poly(f){let t=new Set;if(f&1n)t.add(0n);for(let j=0;j<free.length;j++)if(f&(1n<<BigInt(j+1)))t.add(1n<<BigInt(j));return t}
 let Q=N.B.map(b=>{let [a,d,e]=b.ports.map(([i,t])=>forms[i]^BigInt(t));return mul(poly(1n^a^d),poly(1n^a^e),c)});
 // Verify every local chart identity at deterministic assignments; all signed edges already checked by DSU.
 let mismatch=0,checks=0;for(let t=0;t<8;t++){let x=0n;for(let j=0;j<free.length;j++)if(((j*37+t*19+j*t)%17)<8)x|=1n<<BigInt(j);for(let k=0;k<N.B.length;k++){let w=N.B[k].ports.map(([i,z])=>((bitcount(forms[i]&(1n|(x<<1n)))&1)^z));let p=0;for(let a of Q[k])p^=Number((a&x)===a);if((w.reduce((a,b)=>a+b,0)%2)!==0||p!==Number(w.every(a=>a===w[0])))mismatch++;checks++}}
 if(mismatch)throw Error("chart audit");
 return {Q,free,forms,rank:basis.size,quadRank:rankRows(Q).size,c,checks};
}

function scan(Q,n,cap=500000){
 const stats={variables:0,constantSpan:0,constantRow:0,spanOnly:0,affineDefinition:0,quadraticPreserving:0,spanOnlyPreserving:0,coefficientXors:0,products:0,rejectedCap:0,maxCoeffRank:0},good=[];
 for(let j=0;j<n;j++){
 let z=1n<<BigInt(j),inc=[];for(let i=0;i<Q.length;i++){let a=new Set,b=new Set;for(let t of Q[i]){if(t&z)a.add(t^z);else b.add(t)}if(a.size){let coeff=0n;for(let t of a)coeff^=t?t<<1n:1n;inc.push({i,a,b,coeff})}}
 if(!inc.length)continue;stats.variables++;let basis=new Map;
 for(let k=0;k<inc.length;k++){let r=inc[k].coeff,h=1n<<BigInt(k);while(r){let m=highest(r);if(!basis.has(m)){basis.set(m,[r,h]);break}let [a,b]=basis.get(m);r^=a;h^=b;stats.coefficientXors++}}
 stats.maxCoeffRank=Math.max(stats.maxCoeffRank,basis.size);
 if(!basis.has(0n))continue;stats.constantSpan++;let direct=inc.some(v=>v.coeff===1n);if(direct)stats.constantRow++;else stats.spanOnly++;
 let h=basis.get(0n)[1],def=new Set,parents=[],sum=0n;for(let k=0;k<inc.length;k++)if(h&(1n<<BigInt(k))){xorInto(def,inc[k].b);parents.push(inc[k].i);sum^=inc[k].coeff}
 if(sum!==1n)throw Error("coefficient proof");
 if([...def].every(t=>bitcount(t)<=1))stats.affineDefinition++;
 let out=[],degree=0,terms=0,local={products:0};for(let a of inc){if(local.products+a.a.size*def.size>cap){degree=Infinity;stats.rejectedCap++;break}let q=xorInto(mul(a.a,def,local),a.b);for(let t of q)degree=Math.max(degree,bitcount(t));terms+=q.size;out.push([a.i,q])}stats.products+=local.products;
 if(degree<=2){stats.quadraticPreserving++;if(!direct)stats.spanOnlyPreserving++;good.push({j,parents,definition:[...def].map(x=>x.toString(16)),degree,terms,oldTerms:inc.reduce((s,a)=>s+Q[a.i].size,0),out,direct})}
 }
 return {stats,good};
}

function runCase(x,entry){
 let G=compile(x),bytes=JSON.stringify(G.network)+"\n",mapbytes=JSON.stringify(G.source_map)+"\n",digest=sha(bytes),cnf=sha(x.dimacs),mh=sha(mapbytes);
 if(entry&&(digest!==entry.sha256||bytes.length*8!==entry.N_bits||cnf!==entry.source_cnf.sha256||mh!==entry.source_map_sha256))throw Error("authentication mismatch "+x.id);
 let N=native(G.network),C=chart(N),S=scan(C.Q,C.free.length),best=S.good.sort((a,b)=>Number(a.direct)-Number(b.direct)||(a.terms-a.oldTerms)-(b.terms-b.oldTerms)||a.j-b.j)[0];
 let post=null;if(best){let Q=C.Q.map(a=>new Set(a));for(let [i,q] of best.out)Q[i]=q;let chosen=C.free[best.j];post={freeCoordinate:best.j,representativePort:N.roots[chosen],parentOwners:best.parents.map(i=>N.B[i].owner),definition:best.definition,degree:best.degree,oldIncidentTerms:best.oldTerms,newIncidentTerms:best.terms,rankAfter:rankRows(Q).size,direct:best.direct,remainingDimension:C.free.length-1};}
 return {id:x.id,model:"STRICT-EB4-v1",sha256:digest,N_bits:bytes.length*8,cnf_sha256:cnf,source_map_sha256:mh,guard:"EMPTY",residual:"ROOT",native:{P:N.map.length,carriers:N.roots.length,owners:N.B.length,links:N.checks},chart:{parityRank:C.rank,dimension:C.free.length,quadraticRank:C.quadRank,terms:C.Q.reduce((s,p)=>s+p.size,0),localAudit:C.checks,products:C.c.products,ge:C.c.ge},scan:S.stats,selected:post};
}
const fs=require('node:fs');const corpus=JSON.parse(fs.readFileSync(process.argv[2],'utf8')),reg=JSON.parse(fs.readFileSync(process.argv[3],'utf8'));for(const id of ['JOINT-24','RANDOM-3CNF-40']) console.log(JSON.stringify(runCase(corpus.instances.find(x=>x.id===id),reg.instances.find(x=>x.alias==='EB-'+id)),null,2));
