// node independent.js results.json benchmarks.json compile.js
const fs=require('node:fs');
function sha256(str){const k=[],h=[];for(let p=2;k.length<64;p++){let prime=true;for(let d=2;d*d<=p;d++)if(p%d===0){prime=false;break}if(prime){if(h.length<8)h.push((Math.sqrt(p)*4294967296)|0);k.push((Math.cbrt(p)*4294967296)|0)}}const b=Array.from(str,c=>c.charCodeAt(0));if(b.some(x=>x>127))throw Error("nonascii");const len=b.length*8;b.push(128);while(b.length%64!==56)b.push(0);for(let i=7;i>=0;i--)b.push(Math.floor(len/2**(i*8))&255);const rr=(x,n)=>(x>>>n)|(x<<(32-n));for(let i=0;i<b.length;i+=64){let w=[];for(let j=0;j<16;j++)w.push((b[i+j*4]<<24)|(b[i+j*4+1]<<16)|(b[i+j*4+2]<<8)|b[i+j*4+3]);for(let j=16;j<64;j++){const a=w[j-15],z=w[j-2];w[j]=(w[j-16]+(rr(a,7)^rr(a,18)^(a>>>3))+w[j-7]+(rr(z,17)^rr(z,19)^(z>>>10)))|0}let [a,c,d,e,f,g,l,m]=h;for(let j=0;j<64;j++){const t1=(m+(rr(f,6)^rr(f,11)^rr(f,25))+((f&g)^(~f&l))+k[j]+w[j])|0,t2=((rr(a,2)^rr(a,13)^rr(a,22))+((a&c)^(a&d)^(c&d)))|0;m=l;l=g;g=f;f=(e+t1)|0;e=d;d=c;c=a;a=(t1+t2)|0}const q=[a,c,d,e,f,g,l,m];for(let j=0;j<8;j++)h[j]=(h[j]+q[j])|0}return h.map(v=>(v>>>0).toString(16).padStart(8,"0")).join("")}
function independent(raw,ctext,compiler,sha256){
 const assert=(b,m)=>{if(!b)throw Error(m||"assert")};
 const compile=new Function(compiler.slice(compiler.indexOf("function compile("),compiler.indexOf("function auditLocal("))+"\nreturn compile;")();
 const data=JSON.parse(raw),corpus=JSON.parse(ctext),out=[];
 function checkNative(net,proof){const n=4*net.types.length,p=Array.from({length:n},(_,i)=>i),sz=Array(n).fill(1),adj=Array.from({length:n},()=>[]);let edges=0;
 const root=x=>{while(x!==p[x])x=p[x];return x};
 function edge(a,b,s){adj[a].push([b,s]);adj[b].push([a,s]);let x=root(a),y=root(b);if(x!==y){if(sz[x]<sz[y])[x,y]=[y,x];p[y]=x;sz[x]+=sz[y]}edges++}
 for(const [a,b,s] of net.edges)edge(a,b,s);
 net.types.forEach((t,i)=>{if(t==="E")for(let j=1;j<4;j++)edge(4*i,4*i+j,0)});
 // Independent sign normalization by BFS from the solver's deterministic unsigned roots.
 const seen=new Map();for(let r=0;r<n;r++)if(root(r)===r){let q=[r];seen.set(r,[r,0]);while(q.length){let a=q.pop(),[x,s]=seen.get(a);for(const [b,t] of adj[a]){if(!seen.has(b)){seen.set(b,[r,s^t]);q.push(b)}else{const v=seen.get(b);assert(v[0]===r&&v[1]===(s^t))}}}}
 assert(seen.size===n);
 let fs=new Map(),keys=new Set(),id=0,joins=0,rawWords=0,incScans=0;function words(vs,rs){let out=[];for(let i=0;i<2**vs.length;i++){rawWords++;let a=new Map(vs.map((v,j)=>[v,(i>>j)&1]));if(rs.reduce((acc,[v,s])=>acc+(a.get(v)^s),0)===2)out.push(a)}return out}
 for(let i=0;i<net.types.length;i++)if(net.types[i]==="B"){let rs=[0,1,2,3].map(j=>seen.get(4*i+j)).sort((a,b)=>a[0]-b[0]||a[1]-b[1]),rev=rs.map(([v,s])=>[v,1-s]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]),key=[JSON.stringify(rs),JSON.stringify(rev)].sort()[0];if(keys.has(key))continue;keys.add(key);let vs=[...new Set(rs.map(x=>x[0]))];fs.set(id++,{vs,ws:words(vs,rs)})}
 const rawRows=fs.size;let elim=0;
 while(true){const inc=new Map();for(const [i,{vs}] of fs)for(const v of vs){incScans++;if(!inc.has(v))inc.set(v,[]);inc.get(v).push(i)}
 const opts=[];for(const [v,is] of inc){if(is.length>2)continue;let scope=[...new Set(is.flatMap(i=>fs.get(i).vs))].sort((a,b)=>a-b);if(scope.length<=8)opts.push({v,is,scope})}
 opts.sort((a,b)=>a.scope.length-b.scope.length||a.is.length-b.is.length||a.v-b.v);if(!opts.length)break;let {v,is,scope}=opts[0],vs=scope.filter(x=>x!==v),ps=is.map(i=>fs.get(i)),unique=new Map();
 const rec=(j,a)=>{if(j===ps.length){let word=vs.map(x=>a.get(x)).join("");if(!unique.has(word))unique.set(word,new Map(vs.map(x=>[x,a.get(x)])));return}for(const row of ps[j].ws){joins++;let q=new Map(a),ok=true;for(const [x,b] of row){if(q.has(x)&&q.get(x)!==b){ok=false;break}q.set(x,b)}if(ok)rec(j+1,q)}};
 rec(0,new Map());for(const i of is)fs.delete(i);fs.set(id++,{vs,ws:[...unique.values()]});elim++;if(!unique.size)break}
 let visits=0,nodes=0;let active=[...new Set([...fs.values()].flatMap(x=>x.vs))];
 function close(d){let ch=true;while(ch){ch=false;for(const {vs,ws} of [...fs.values()].reverse()){let live=[];for(const a of ws){visits++;if(vs.every(x=>!d.has(x)||d.get(x)===a.get(x)))live.push(a)}if(!live.length)return false;for(const x of vs){const first=live[0].get(x);if(!d.has(x)&&live.every(a=>a.get(x)===first)){d.set(x,first);ch=true}}}}return true}
 function replay(d,p){nodes++;if(!close(d))return true;if(p[0]!=="B"||!active.includes(p[1]))return false;for(let b=0;b<2;b++)if(!d.has(p[1])||d.get(p[1])===b){const q=new Map(d);q.set(p[1],b);if(!replay(q,p[2+b]))return false}return true}
 assert(replay(new Map(),proof),"native refutation");
 return {verified:true,rawRows,eliminated:elim,active:active.length,edges,rawWords,joins,incScans,visits,nodes}}
 function checkCNF(cs,n,groups,proof,pins=[]){let visits=0,nodes=0,cutVisits=0;const used=new Set(),cuts=[];for(const g of groups){let a=Array(n).fill(0),neg=0;for(const j of g){assert(!used.has(j));used.add(j);for(const l of cs[j-1]){a[Math.abs(l)-1]+=l>0?1:-1;neg+=Number(l<0)}}assert(a.every(v=>v%2===0)&&((g.length+neg)&1)===1);const gcd=(x,y)=>y?gcd(y,x%y):x;let h=a.reduce((z,v)=>gcd(z,Math.abs(v)),0);if(!h)h=1;cuts.push({a:a.map(v=>v/h),rhs:Math.ceil((g.length-neg)/h),h})}
 function close(d){let changed=true;while(changed){changed=false;for(const c of cs.slice().reverse()){visits+=c.length;if(c.some(l=>d.has(Math.abs(l)-1)&&d.get(Math.abs(l)-1)===Number(l>0)))continue;const f=c.filter(l=>!d.has(Math.abs(l)-1));if(!f.length)return false;if(f.length===1){d.set(Math.abs(f[0])-1,Number(f[0]>0));changed=true}}
 for(const {a,rhs} of cuts){let max=0;for(let i=0;i<n;i++){cutVisits++;max+=d.has(i)?a[i]*d.get(i):Math.max(a[i],0)}if(max<rhs)return false;for(let i=0;i<n;i++)if(!d.has(i)&&max-Math.abs(a[i])<rhs){d.set(i,Number(a[i]>0));changed=true}}}return true}
 function replay(d,p){nodes++;if(!close(d))return true;if(p[0]!=="B"||p[1]<0||p[1]>=n)return false;for(let b=0;b<2;b++)if(!d.has(p[1])||d.get(p[1])===b){let q=new Map(d);q.set(p[1],b);if(!replay(q,p[2+b]))return false}return true}
 assert(replay(new Map(pins),proof),"cnf refutation");return {verified:true,visits,nodes,cutVisits,gcdHistogram:cuts.reduce((a,c)=>(a[c.h]=(a[c.h]||0)+1,a),{})}}
 for(const r of data.cases){const c=corpus.instances.find(x=>x.id===r.name),g=compile(c);assert(sha256(JSON.stringify(g.network)+"\n")===r.registry.sha256&&sha256(c.dimacs)===r.registry.source_cnf.sha256);const cs=c.dimacs.trimEnd().split("\n").slice(1).map(s=>s.trim().split(/\s+/).map(Number).slice(0,-1));
 const native=checkNative(g.network,r.native.proof);assert(native.eliminated===r.native.eliminations);
 const baseline=checkCNF(cs,c.nvars,[],r.baseline.proof),hybrid=checkCNF(cs,c.nvars,r.source.groups,r.source.hybrid.proof),peer=r.peer.groups.length?checkCNF(cs,c.nvars,r.peer.groups,r.peer.hybrid.proof):null;
 let guard=[];for(const a of r.guards)guard.push({pins:a.pins,baseline:checkCNF(cs,c.nvars,[],a.baseline.proof,a.pins),hybrid:checkCNF(cs,c.nvars,r.source.groups,a.hybrid.proof,a.pins)});
 assert(new Set(guard.map(a=>a.pins.map(x=>x[1]).join(""))).size===8);out.push({name:r.name,native,baseline,hybrid,peer,guard})}
 return out;
}
console.log(JSON.stringify(independent(...process.argv.slice(2).map(p=>fs.readFileSync(p,'utf8')),sha256),null,2));
