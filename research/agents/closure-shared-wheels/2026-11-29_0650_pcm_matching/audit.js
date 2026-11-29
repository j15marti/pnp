
function sha(s){
 const k=[],h=[];for(let p=2;k.length<64;p++){let ok=true;for(let j=2;j*j<=p;j++)if(p%j===0){ok=false;break}if(ok){if(h.length<8)h.push((Math.sqrt(p)%1*4294967296)>>>0);k.push((Math.cbrt(p)%1*4294967296)>>>0)}}
 const len=s.length, n=Math.ceil((len+9)/64)*64, b=new Uint8Array(n);
 for(let i=0;i<len;i++){if(s.charCodeAt(i)>127)throw Error("nonascii");b[i]=s.charCodeAt(i)}b[len]=128;let bits=len*8;for(let j=0;j<8;j++){b[n-1-j]=bits%256;bits=Math.floor(bits/256)}
 const R=(x,n)=>(x>>>n)|(x<<(32-n)),w=new Int32Array(64);
 for(let p=0;p<n;p+=64){for(let j=0;j<16;j++)w[j]=(b[p+4*j]<<24)|(b[p+4*j+1]<<16)|(b[p+4*j+2]<<8)|b[p+4*j+3];for(let j=16;j<64;j++){let a=w[j-15],c=w[j-2];w[j]=w[j-16]+(R(a,7)^R(a,18)^(a>>>3))+w[j-7]+(R(c,17)^R(c,19)^(c>>>10))}
 let [a,c,d,e,f,g,i,j]=h;for(let t=0;t<64;t++){let u=(j+(R(f,6)^R(f,11)^R(f,25))+((f&g)^(~f&i))+k[t]+w[t])|0,v=((R(a,2)^R(a,13)^R(a,22))+((a&c)^(a&d)^(c&d)))|0;j=i;i=g;g=f;f=(e+u)|0;e=d;d=c;c=a;a=(u+v)|0}let ar=[a,c,d,e,f,g,i,j];for(let t=0;t<8;t++)h[t]=(h[t]+ar[t])>>>0
 }return h.map(x=>x.toString(16).padStart(8,"0")).join("")
}
function normal(net){
 const n=4*net.types.length,p=Int32Array.from({length:n},(_,i)=>i),s=new Uint8Array(n);
 let joins=0,checks=0;
 function find(x){let y=x,t=0;while(p[y]!==y){t^=s[y];y=p[y];checks++}let a=x,u=t;while(p[a]!==a){let z=p[a],old=s[a];p[a]=y;s[a]=u;u^=old;a=z}return [y,t]}
 function union(a,b,t){joins++;let [x,u]=find(a),[y,v]=find(b);if(x===y){if((u^v)!==t)throw Error("signed contradiction");return}if(x<y){p[y]=x;s[y]=u^v^t}else{p[x]=y;s[x]=u^v^t}}
 net.types.forEach((t,i)=>{if(t==="E")for(let j=1;j<4;j++)union(4*i,4*i+j,0)});
 for(const [a,b,t] of net.edges)union(a,b,t);
 const table=new Map(),owners=[];let physical=0;
 net.types.forEach((t,i)=>{if(t!=="B")return;physical++;let row=Array.from({length:4},(_,j)=>find(4*i+j)).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);let flip=row.map(([v,z])=>[v,z^1]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);let k=JSON.stringify(row),l=JSON.stringify(flip);if(l<k){row=flip;k=l}if(!table.has(k)){table.set(k,owners.length);owners.push({row,ids:[]})}owners[table.get(k)].ids.push(i)});
 return {owners,physical,joins,checks};
}
function blossom(adj,counts){
 let n=adj.length,m=new Int32Array(n).fill(-1),p=new Int32Array(n),base=new Int32Array(n),used=new Uint8Array(n),bl=new Uint8Array(n);
 function lca(a,b){let u=new Uint8Array(n);while(true){a=base[a];u[a]=1;if(m[a]<0)break;a=p[m[a]]}while(true){b=base[b];if(u[b])return b;b=p[m[b]]}}
 function mark(v,b,ch){while(base[v]!==b){bl[base[v]]=bl[base[m[v]]]=1;p[v]=ch;ch=m[v];v=p[m[v]]}}
 function path(root){used.fill(0);p.fill(-1);for(let i=0;i<n;i++)base[i]=i;let q=[root];used[root]=1;for(let k=0;k<q.length;k++){let v=q[k];for(const u of adj[v]){counts.edgeScans++;if(base[v]===base[u]||m[v]===u)continue;if(u===root||(m[u]>=0&&p[m[u]]>=0)){let c=lca(v,u);bl.fill(0);mark(v,c,u);mark(u,c,v);for(let j=0;j<n;j++)if(bl[base[j]]){base[j]=c;if(!used[j]){used[j]=1;q.push(j)}}counts.blossoms++}else if(p[u]<0){p[u]=v;if(m[u]<0)return u;used[m[u]]=1;q.push(m[u])}}}return -1}
 for(let i=0;i<n;i++)if(m[i]<0){let v=path(i);while(v>=0){let pv=p[v],nv=pv<0?-1:m[pv];m[v]=pv;if(pv>=0)m[pv]=v;v=nv}}
 for(let i=0;i<n;i++)if(m[i]>=0&&(m[m[i]]!==i||!adj[i].includes(m[i])))throw Error("invalid matching");return m;
}
function matching(rows,priv,bits,counts){
 let d=rows.map(r=>2-r.reduce((sum,[v,s])=>sum+(bits.has(v)?bits.get(v)^s:0),0)),edges=[],dummy=[];
 const V=()=>{d.push(1);return d.length-1};
 const E=(a,b)=>edges.push([a,b]);
 for(const v of priv){let occ=[];rows.forEach((r,i)=>r.forEach(([u,s])=>{if(u===v)occ.push([i,s])}));if(occ.length===1){let t=V();dummy.push(t);E(occ[0][0],t)}else if(occ.length===2){let [[a,s],[b,t]]=occ;if(s!==t){let c=V();E(a,c);E(b,c)}else if(a===b){let c=V(),e=V();E(a,c);E(c,e);E(e,a)}else E(a,b)}else throw Error("private multiplicity")}
 if(dummy.length){let n=d.length,old=edges.slice();d.push(...d.slice());for(const [a,b] of old)E(a+n,b+n);for(const a of dummy)E(a,a+n)}
 let deg=new Int32Array(d.length);for(const [a,b] of edges){deg[a]++;deg[b]++}if(d.some((x,i)=>x<0||x>deg[i]))return false;
 const adj=Array.from({length:2*edges.length},()=>[]),inc=Array.from({length:d.length},()=>[]);function link(a,b){adj[a].push(b);adj[b].push(a)}
 edges.forEach(([a,b],i)=>{link(2*i,2*i+1);inc[a].push(2*i);inc[b].push(2*i+1)});
 d.forEach((x,i)=>{for(let j=0;j<x;j++){let z=adj.length;adj.push([]);for(const v of inc[i])link(z,v)}});
 counts.matchCalls++;counts.matchNodes+=adj.length;counts.maxMatchNodes=Math.max(counts.maxMatchNodes,adj.length);
 if(adj.length%2)return false;let m=blossom(adj,counts);return m.every(x=>x>=0)
}
function bit(x,i){return (x>>i)&1}
function parity(x){let a=0;while(x){a^=1;x&=x-1}return a}
function basis(xs){let B=new Map();for(let x of xs){while(x){let j=x.toString(2).length-1;if(B.has(j))x^=B.get(j);else{B.set(j,x);break}}}return [...B.values()]}
function intersect(A,B){let m=new Map();for(let x of B){while(x){let j=x.toString(2).length-1;if(m.has(j))x^=m.get(j)[0];else{m.set(j,[x,0n]);break}}}let out=[];for(let a of A){let x=a,y=a;while(x){let j=x.toString(2).length-1;if(m.has(j)){let [u,v]=m.get(j);x^=u;y^=v}else{m.set(j,[x,y]);break}}if(!x&&y)out.push(y)}return basis(out)}
function audit(net,cap=12){
 const z=normal(net),F=z.owners.map(x=>x.row),inc=new Map();
 F.forEach((r,i)=>r.forEach(([v,s])=>{if(!inc.has(v))inc.set(v,[]);inc.get(v).push(i)}));
 const hub=[...inc].filter(([v,a])=>a.length>2).map(([v])=>v).sort((a,b)=>a-b),hs=new Set(hub),hi=new Map(hub.map((v,i)=>[v,i]));
 const p=F.map((_,i)=>i);function find(x){while(p[x]!==x)x=p[x];return x}for(const [v,a] of inc)if(!hs.has(v)&&a.length===2)p[find(a[0])]=find(a[1]);
 const G=new Map();F.forEach((r,i)=>{let j=find(i);if(!G.has(j))G.set(j,[]);G.get(j).push(i)});
 const count={matchCalls:0,matchNodes:0,maxMatchNodes:0,edgeScans:0,blossoms:0,bruteWords:0,literalVisits:0,periodTests:0};
 let maxArity=0,maxPrivate=0,words=0,obs=[],rowsOut=[],skipped=0,degreeHistogram={},supportHist={},empty=0,force=0;
 for(const ids of G.values()){let rows=ids.map(i=>F[i]),vs=[...new Set(rows.flat().map(x=>x[0]))],h=vs.filter(x=>hs.has(x)).sort((a,b)=>a-b),v=vs.filter(x=>!hs.has(x)).sort((a,b)=>a-b);maxArity=Math.max(maxArity,h.length);maxPrivate=Math.max(maxPrivate,v.length);
 if(h.length>cap||v.length>cap){skipped++;continue}
 let allowed=[];for(let a=0;a<2**h.length;a++){let bits=new Map(h.map((x,i)=>[x,bit(a,i)])),m=matching(rows,v,bits,count),ok=false,word=-1;
 for(let b=0;b<2**v.length;b++){count.bruteWords++;let vals=new Map(bits);v.forEach((x,i)=>vals.set(x,bit(b,i)));let good=true;for(const r of rows){let k=0;for(const [x,s] of r){count.literalVisits++;k+=vals.get(x)^s}if(k!==2)good=false}if(good){ok=true;word=b;break}}
 if(m!==ok)throw Error("matching disagreement");if(ok)allowed.push([a,word])}
 if(!allowed.length)empty++;words+=allowed.length;let maskset=new Set(allowed.map(x=>x[0])),periods=[];for(let a=0;a<2**h.length;a++){let good=true;for(const x of maskset){count.periodTests++;if(!maskset.has(x^a)){good=false;break}}if(good)periods.push(a)}
 let local=[];for(let a=1;a<2**h.length;a++)if(periods.every(p=>parity(a&p)===0)){let m=0n;h.forEach((x,i)=>{if(bit(a,i))m|=1n<<BigInt(hi.get(x))});local.push(m)}
 let B=basis(local);obs.push(B);degreeHistogram[h.length]=(degreeHistogram[h.length]||0)+1;let key=h.length+":"+allowed.length;supportHist[key]=(supportHist[key]||0)+1;
 for(let i=0;i<h.length;i++)if(allowed.length&&allowed.every(r=>bit(r[0],i)===bit(allowed[0][0],i)))force++;
 rowsOut.push({ids:ids.flatMap(i=>z.owners[i].ids),hub:h,private:v,allowed,observations:B.map(String)})
 }
 let global=basis(obs.flat()),W=basis(obs.flatMap((A,i)=>intersect(A,basis(obs.filter((_,j)=>i!==j).flat()))));
 return {physical:z.physical,normalized:F.length,carriers:inc.size,hubs:hub.length,groups:G.size,skipped,maxArity,maxPrivate,words,empty,forcedRegionalBits:force,degreeHistogram,supportHist,observationRank:global.length,sharedRank:W.length,privateRankSum:obs.reduce((s,A)=>s+A.length-intersect(A,W).length,0),normalizationJoins:z.joins,normalizationTraversal:z.checks,count,rowsHash:sha(JSON.stringify(rowsOut)+"\n"),rowsOut}
}
function run(compile,corpus,registry){if(sha("")!=="e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"||sha("abc")!=="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad")throw Error("sha self test");
 let output=[];for(const id of ["JOINT-24","RANDOM-3CNF-40"]){let c=corpus.instances.find(x=>x.id===id),r=registry.instances.find(x=>x.alias==="EB-"+id),g=compile(c),native=JSON.stringify(g.network)+"\n",map=JSON.stringify(g.source_map)+"\n";if(sha(native)!==r.sha256||native.length*8!==r.N_bits||sha(c.dimacs)!==r.source_cnf.sha256||sha(map)!==r.source_map_sha256)throw Error("auth mismatch "+id);let a=audit(g.network);output.push({id,hash:r.sha256,N:r.N_bits,cnfHash:sha(c.dimacs),mapHash:sha(map),...a})}
 return output
}

// Node CLI: node audit.js compile.js benchmarks.json registry.json
if(typeof require!=="undefined"&&require.main===module){const fs=require("fs"),c=fs.readFileSync(process.argv[2],"utf8"),f=new Function(c.slice(c.indexOf("function compile("),c.indexOf("function auditLocal("))+"\nreturn compile;")();console.log(JSON.stringify(run(f,JSON.parse(fs.readFileSync(process.argv[3],"utf8")),JSON.parse(fs.readFileSync(process.argv[4],"utf8"))),null,2))}
