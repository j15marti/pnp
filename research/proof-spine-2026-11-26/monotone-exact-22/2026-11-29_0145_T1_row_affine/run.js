// Reproduce: node run.js <pinned compile.js> <pinned benchmarks.json>
const fs=require('node:fs');
const cp=fs.readFileSync(process.argv[2],'utf8');
const compiler=new Function(cp.slice(cp.indexOf('function compile('),cp.indexOf('function auditLocal('))+';return compile;')();
function sha256(s){
 const K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
 let H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];const n=s.length,sz=Math.ceil((n+9)/64)*64;const w=new Int32Array(64);const R=(x,k)=>(x>>>k)|(x<<(32-k));
 const byte=i=>i<n?s.charCodeAt(i):i===n?128:i>=sz-8?Number((BigInt(n)*8n>>BigInt(8*(sz-1-i)))&255n):0;
 for(let off=0;off<sz;off+=64){for(let i=0;i<16;i++){let j=off+4*i;w[i]=(byte(j)<<24)|(byte(j+1)<<16)|(byte(j+2)<<8)|byte(j+3)}for(let i=16;i<64;i++){let a=w[i-15],b=w[i-2];w[i]=(w[i-16]+(R(a,7)^R(a,18)^(a>>>3))+w[i-7]+(R(b,17)^R(b,19)^(b>>>10)))|0}let [a,b,c,d,e,f,g,h]=H;for(let i=0;i<64;i++){let t=(h+(R(e,6)^R(e,11)^R(e,25))+((e&f)^(~e&g))+K[i]+w[i])|0,u=((R(a,2)^R(a,13)^R(a,22))+((a&b)^(a&c)^(b&c)))|0;[a,b,c,d,e,f,g,h]=[(t+u)|0,a,b,c,(d+t)|0,e,f,g]}H=H.map((v,i)=>(v+[a,b,c,d,e,f,g,h][i])|0)}return H.map(x=>(x>>>0).toString(16).padStart(8,"0")).join("");
}
function chart(G){
 const n=G.types.length*4,p=Array.from({length:n},(_,i)=>i),s=new Uint8Array(n),rank=new Uint8Array(n);
 function find(x){if(p[x]===x)return [x,0];let [r,b]=find(p[x]);s[x]^=b;p[x]=r;return [r,s[x]]}
 function join(x,y,b){let [a,u]=find(x),[c,v]=find(y);if(a===c){if((u^v)!==b)throw Error("inconsistent E");return}if(rank[a]<rank[c])[a,c]=[c,a];p[c]=a;s[c]=u^v^b;if(rank[a]===rank[c])rank[a]++}
 for(const [a,b,t] of G.edges)join(a,b,t);G.types.forEach((t,v)=>{if(t==="E")for(let j=1;j<4;j++)join(4*v,4*v+j,0)});
 const map=new Map(),T=[],dedup=new Map();let cnt=0;
 G.types.forEach((t,v)=>{if(t!=="B")return;const q=[0,1,2,3].map(j=>find(4*v+j));for(const [r] of q)if(!map.has(r))map.set(r,cnt++);const V=[...new Set(q.map(([r])=>map.get(r)))].sort((a,b)=>a-b),R=[];for(let z=0;z<(1<<V.length);z++)if(q.reduce((a,[r,b])=>a+(((z>>V.indexOf(map.get(r)))&1)^b),0)===2)R.push(z);const k=V.join(",")+":"+R.join(",");if(dedup.has(k))dedup.get(k).owners.push(v);else{const row={V,R,owners:[v]};T.push(row);dedup.set(k,row)}});
 let joins=0,joinTests=0;const log=[];
 while(true){let occ=Array.from({length:cnt},()=>[]);T.forEach((t,i)=>t.V.forEach(v=>occ[v].push(i)));let found=false;for(let v=0;v<cnt;v++){let I=occ[v];if(!I.length||I.length>2)continue;let A=T[I[0]],B=I.length===2?T[I[1]]:null,V=[...new Set([...A.V,...(B?B.V:[])])].filter(x=>x!==v).sort((a,b)=>a-b);if(V.length>4)continue;const R=new Set(),lifts={};for(const a of A.R)for(const b of B?B.R:[0]){joinTests++;if(B&&A.V.some((x,i)=>B.V.includes(x)&&((a>>i)&1)!==((b>>B.V.indexOf(x))&1)))continue;let z=0;V.forEach((x,i)=>{let q=A.V.indexOf(x);z|=(((q>=0?a>>q:b>>B.V.indexOf(x))&1)<<i)});R.add(z);if(!(z in lifts))lifts[z]=[a,b]}log.push({v,parents:I.map(i=>T[i]),V,R:[...R].sort((a,b)=>a-b),lifts});let D={V,R:[...R].sort((a,b)=>a-b),owners:[...A.owners,...(B?B.owners:[])]};T.splice(I[0],1);if(B)T.splice(I[1]-1,1);if(D.R.length!==(1<<V.length))T.push(D);joins++;found=true;break}if(!found)break}
 const ids=[...new Set(T.flatMap(t=>t.V))].sort((a,b)=>a-b);return {T:T.map(t=>({...t,V:t.V.map(v=>ids.indexOf(v))})),n:ids.length,ids,rootPorts:[...map.keys()],joins,joinTests,log,initial:dedup.size};
}
function parity(a){let r=0;while(a){r^=1;a&=a-1}return r}
function closure(T,n,guard=null,seed=[],affine=true){
 const rhs=1n<<BigInt(n),bits=Array.from({length:n},(_,i)=>1n<<BigInt(i)),basis=new Map(),D=T.map(t=>t.R.slice());let cost={tupleChecks:0,maskTests:0,xors:0,rounds:0};
 function reduce(x){while(x){let b=x&-x;if(!basis.has(b))break;x^=basis.get(b);cost.xors++}return x}
 // Reduction for projection must remove every pivot, not just the first free column.
 function normal(x){for(const b of bits)if((x&b)&&basis.has(b)){x^=basis.get(b);cost.xors++}return x}
 function add(x){x=reduce(x);if(x===rhs)return false;if(x)basis.set(x&-x,x);return true}
 for(const x of seed)if(!add(x))return {dead:true,cost};
 if(guard)D[guard[0]]=D[guard[0]].filter(r=>r===guard[1]);
 while(true){cost.rounds++;let changed=false,dom=new Uint8Array(n).fill(3);for(let i=0;i<T.length;i++){if(!D[i].length)return {dead:true,cost};const V=T[i].V;V.forEach((v,j)=>{let m=0;for(const a of D[i]){cost.tupleChecks++;m|=1<<((a>>j)&1)}dom[v]&=m});if(affine){for(let m=1;m<(1<<V.length);m++){let z=parity(m&D[i][0]),ok=true;for(const a of D[i]){cost.maskTests++;if(parity(m&a)!==z){ok=false;break}}if(ok){let row=z?rhs:0n;V.forEach((v,j)=>{if(m&(1<<j))row^=bits[v]});if(!add(row))return {dead:true,cost}}}}}
 if(dom.includes(0))return {dead:true,cost};const norms=affine?bits.map(normal):[];
 for(let i=0;i<T.length;i++){const V=T[i].V,checks=[];if(affine)for(let m=1;m<(1<<V.length);m++){let z=0n;V.forEach((v,j)=>{if(m&(1<<j))z^=norms[v]});cost.maskTests++;if(z===0n||z===rhs)checks.push([m,Number(z===rhs)])}const old=D[i];D[i]=old.filter(a=>{cost.tupleChecks++;return V.every((v,j)=>dom[v]&(1<<((a>>j)&1)))&&checks.every(([m,z])=>parity(m&a)===z)});if(D[i].length!==old.length)changed=true}
 if(!changed)return {dead:false,D,basis:[...basis.values()],cost}
 }
}
function intersect(A,B){
 const base=new Map(),pre=new Map(),out=[];let xors=0;
 function red(x,M){while(x){let k=x&-x;if(!M.has(k))break;x^=M.get(k);xors++}return x}
 for(let b of B){b=red(b,base);if(b)base.set(b&-b,b)}
 // Canonical residual by scanning B pivots, including after free coordinates.
 const piv=[...base.keys()].sort((a,b)=>a<b?-1:1);
 for(const a of A){let r=a,w=a;for(const p of piv)if(r&p){r^=base.get(p);xors++}while(r&&pre.has(r&-r)){let [rr,ww]=pre.get(r&-r);r^=rr;w^=ww;xors+=2}if(r)pre.set(r&-r,[r,w]);else if(w)out.push(w)}return {rows:out,xors};
}
function trial(T,n,limit,mode){
 let state=closure(T,n,null,[],mode!=="gac"),cost={...state.cost},extra=0,events=[],seed=state.basis||[],W=T.map(t=>({...t,R:t.R.slice()}));if(state.dead)return {decision:"UNSAT relaxation",cost,events};W=W.map((t,i)=>({...t,R:state.D[i]}));let degree=Array(n).fill(0);W.forEach(t=>t.V.forEach(v=>degree[v]++));let order=W.map((t,i)=>i).sort((i,j)=>W[j].V.reduce((s,v)=>s+degree[v],0)-W[i].V.reduce((s,v)=>s+degree[v],0)||i-j).slice(0,limit);
 const merge=c=>Object.keys(c).forEach(k=>cost[k]=(cost[k]||0)+c[k]);
 for(const i of order){let live=[],dead=[],common=null;for(const a of W[i].R){let z=closure(W,n,[i,a],seed,mode!=="gac");merge(z.cost);if(z.dead)dead.push(a);else{live.push(a);if(mode==="consensus"){if(common===null)common=z.basis;else{let s=intersect(common,z.basis);common=s.rows;extra+=s.xors}}}}if(!live.length){events.push({i,owners:W[i].owners,dead,live});return {decision:"UNSAT relaxation",cost,extra,events}}let before=seed.length;W[i]={...W[i],R:live};let z=closure(W,n,null,mode==="consensus"?[...seed,...(common||[])]:seed,mode!=="gac");merge(z.cost);events.push({i,owners:W[i].owners,dead,live,common:(common||[]).map(String),rankBefore:before,rankAfter:z.basis?.length??null});if(z.dead)return {decision:"UNSAT relaxation",cost,extra,events};W=W.map((t,i)=>({...t,R:z.D[i]}));seed=z.basis||[]}
 return {decision:"UNKNOWN",cost,extra,events,rank:seed.length,remaining:W.reduce((a,t)=>a+t.R.length,0),seed:seed.map(String)};
}
const expected={"JOINT-24":["e84a0ab6dc6f74deb8daeea2ccd41cca90e3d1294411877a813471760897c209",5363624,"68d21d234f32956200617b3a714d9f81f992cf2fa373f1285d639d6a703fa22b","dd44a7eee2ade0cb42bf9e29c08bd1bc96dad43dfe2a5e06b02f1d09fd97c998"],"RANDOM-3CNF-40":["8a18e86479df916ea5c7fdd760ccd561e4fea3737a94517ab8dc2d28cc7e6bdb",5027816,"cfaccaa692ef736e2b5eaadde2eda83ca7351e30cf066237fbe5c63eedb55e67","3a3dc143d60bd7b6b2f2d17b1eaa32ccdb2d3613d23d68489c48abd40ca219c3"]};
const inputs=JSON.parse(fs.readFileSync(process.argv[3],'utf8')).instances;
for(const id of Object.keys(expected)){const x=inputs.find(z=>z.id===id),g=compiler({nvars:x.nvars,dimacs:x.dimacs}),bytes=JSON.stringify(g.network)+'\n',hash=sha256(bytes),ch=sha256(x.dimacs),mh=sha256(JSON.stringify(g.source_map)+'\n');if(JSON.stringify([hash,bytes.length*8,ch,mh])!==JSON.stringify(expected[id]))throw Error('auth');const c=chart(g.network);const modes={};for(const mode of ['gac','affine','consensus'])modes[mode]=trial(c.T,c.n,12,mode);console.log(JSON.stringify({id,hash,N:bytes.length*8,ch,mh,chart:c,modes}));}
