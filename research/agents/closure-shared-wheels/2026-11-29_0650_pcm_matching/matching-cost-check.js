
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


function rowReplay(rows,priv,bits,counts){
 const idx=new Map(priv.map((v,i)=>[v,i])),remaining=new Int32Array(priv.length);
 const local=rows.map(r=>{let mask=0n;for(const [v,s] of r)if(idx.has(v))mask|=1n<<BigInt(idx.get(v));for(let i=0;i<priv.length;i++)if((mask>>BigInt(i))&1n)remaining[i]++;return {r,mask}});
 let order=[],todo=local.slice(),seen=0n,live=0n;
 const pop=x=>{let k=0;while(x){k++;x&=x-1n}return k};
 while(todo.length){let best=0,score=Infinity;for(let j=0;j<todo.length;j++){let m=todo[j].mask,after=seen|m;for(let i=0;i<priv.length;i++)if(remaining[i]===0||(remaining[i]===1&&((m>>BigInt(i))&1n)))after&=~(1n<<BigInt(i));let c=pop(after);if(c<score){score=c;best=j}}
 let o=todo.splice(best,1)[0];for(let i=0;i<priv.length;i++)if((o.mask>>BigInt(i))&1n)remaining[i]--;let after=seen|o.mask;for(let i=0;i<priv.length;i++)if(!remaining[i])after&=~(1n<<BigInt(i));order.push({...o,shared:live&o.mask,after});seen|=o.mask;live=after}
 let states=new Map([[0n,0n]]);
 for(const o of order){let ids=[...new Set(o.r.map(x=>x[0]).filter(v=>idx.has(v)))],choices=[];for(let a=0;a<2**ids.length;a++){let m=0n,vals=new Map(bits);ids.forEach((v,i)=>{vals.set(v,bit(a,i));if(bit(a,i))m|=1n<<BigInt(idx.get(v))});let k=0;for(const [v,s] of o.r){counts.replayLiteralVisits++;k+=vals.get(v)^s}if(k===o.r.length/2)choices.push(m)}
 let next=new Map();for(const [key,w] of states)for(const c of choices){counts.replayTransitions++;if(((key^c)&o.shared)!==0n)continue;let full=w|c,nkey=full&o.after;if(!next.has(nkey))next.set(nkey,full)}
 counts.replayPeak=Math.max(counts.replayPeak,next.size);if(next.size>65536)throw Error("row replay state cap");states=next;if(!states.size)return null;
 }
 return states.values().next().value??null
}
function getGroups(net){let z=normal(net),F=z.owners.map(x=>x.row),inc=new Map();F.forEach((r,i)=>r.forEach(([v,s])=>{if(!inc.has(v))inc.set(v,[]);inc.get(v).push(i)}));let hub=[...inc].filter(([v,a])=>a.length>2).map(([v])=>v).sort((a,b)=>a-b),hs=new Set(hub),hi=new Map(hub.map((v,i)=>[v,i]));let p=F.map((_,i)=>i);function find(x){while(p[x]!==x)x=p[x];return x}for(const [v,a] of inc)if(!hs.has(v)&&a.length===2)p[find(a[0])]=find(a[1]);let G=new Map();F.forEach((r,i)=>{let j=find(i);if(!G.has(j))G.set(j,[]);G.get(j).push(i)});return {z,F,inc,hub,hs,hi,G}}
function fullAudit(net){let {z,F,inc,hub,hs,hi,G}=getGroups(net);
 let count={matchCalls:0,matchNodes:0,maxMatchNodes:0,edgeScans:0,blossoms:0,replayTransitions:0,replayPeak:0,replayLiteralVisits:0,periodTests:0},obs=[],out=[],hist={},words=0,maxH=0,maxP=0,skipped=0;
 for(const ids of G.values()){let rows=ids.map(i=>F[i]),vs=[...new Set(rows.flat().map(x=>x[0]))],h=vs.filter(x=>hs.has(x)).sort((a,b)=>a-b),v=vs.filter(x=>!hs.has(x)).sort((a,b)=>a-b);maxH=Math.max(maxH,h.length);maxP=Math.max(maxP,v.length);if(h.length>12){skipped++;continue}
 let allowed=[];for(let a=0;a<2**h.length;a++){let bits=new Map(h.map((x,i)=>[x,bit(a,i)])),m=matching(rows,v,bits,count),w=rowReplay(rows,v,bits,count);if(m!==(w!==null))throw Error("matching vs independent row DP");if(w!==null){let vals=new Map(bits);v.forEach((x,i)=>vals.set(x,Number((w>>BigInt(i))&1n)));for(const r of rows)if(r.reduce((k,[x,s])=>k+(vals.get(x)^s),0)!==2)throw Error("replay lift");allowed.push([a,String(w)])}}
 let S=new Set(allowed.map(x=>x[0])),period=[];for(let a=0;a<2**h.length;a++){let good=true;for(const x of S){count.periodTests++;if(!S.has(x^a)){good=false;break}}if(good)period.push(a)}
 let local=[];for(let a=1;a<2**h.length;a++)if(period.every(p=>parity(a&p)===0)){let m=0n;h.forEach((x,i)=>{if(bit(a,i))m|=1n<<BigInt(hi.get(x))});local.push(m)}
 let B=basis(local);obs.push(B);let k=h.length+":"+allowed.length;hist[k]=(hist[k]||0)+1;words+=allowed.length;out.push({ids:ids.flatMap(i=>z.owners[i].ids),hubs:h,private:v,allowed,observation:B.map(String)})
 }
 let global=basis(obs.flat()),W=basis(obs.flatMap((A,i)=>intersect(A,basis(obs.filter((_,j)=>i!==j).flat()))));
 return {groups:G.size,hubs:hub.length,maxHubArity:maxH,maxPrivate:maxP,skipped,words,empty:out.filter(g=>!g.allowed.length).length,hist,rank:global.length,sharedRank:W.length,privateRankSum:obs.reduce((s,A)=>s+A.length-intersect(A,W).length,0),count,rowsHash:sha(JSON.stringify(out)+"\n"),out}
}
function blocksOf(net){
 let z=normal(net),F=[],zero=0;
 for(let owner of z.owners){let m=new Map();for(let [v,s] of owner.row){if(!m.has(v))m.set(v,[0,0]);m.get(v)[s]++}let r=[];for(let [v,[a,b]] of m){let s=Number(b>a);for(let j=0;j<Math.abs(a-b);j++)r.push([v,s])}if(!r.length){zero++;continue}F.push({r,ids:owner.ids})}
 let vs=[...new Set(F.flatMap(o=>o.r.map(x=>x[0])))].sort((a,b)=>a-b),idx=new Map(vs.map((v,i)=>[v,i])),adj=vs.map(()=>new Set()),edgeOwners=new Map();
 for(const o of F){let a=[...new Set(o.r.map(([v])=>idx.get(v)))];for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++){let u=Math.min(a[i],a[j]),v=Math.max(a[i],a[j]);adj[u].add(v);adj[v].add(u)}}
 let D=new Int32Array(vs.length),L=new Int32Array(vs.length),st=[],blocks=[],clock=0;
 function dfs(u,pa){D[u]=L[u]=++clock;for(const v of adj[u]){if(!D[v]){st.push([u,v]);dfs(v,u);L[u]=Math.min(L[u],L[v]);if(L[v]>=D[u]){let set=new Set();while(st.length){let [a,b]=st.pop();set.add(a);set.add(b);if(a===u&&b===v)break}blocks.push(set)}}else if(v!==pa&&D[v]<D[u]){st.push([u,v]);L[u]=Math.min(L[u],D[v])}}}
 for(let i=0;i<vs.length;i++)if(!D[i]){if(!adj[i].size)blocks.push(new Set([i]));else dfs(i,-1)}
 let membership=vs.map(()=>[]);blocks.forEach((s,i)=>{for(const v of s)membership[v].push(i)});let B=blocks.map((s,i)=>({vs:[...s].map(j=>vs[j]).sort((a,b)=>a-b),rows:[],ids:[]}));
 for(const o of F){let a=[...new Set(o.r.map(([v])=>idx.get(v)))];let c=membership[a[0]].filter(j=>a.every(v=>blocks[j].has(v)));if(c.length!==1&&a.length!==1)throw Error("owner block");if(!c.length)throw Error("owner absent");B[c[0]].rows.push(o.r);B[c[0]].ids.push(...o.ids)}
 for(let b of B){let d=new Map();for(let r of b.rows)for(const [v,s] of r)d.set(v,(d.get(v)||0)+1);b.high=[...d].filter(([v,k])=>k>2).map(([v])=>v).sort((a,b)=>a-b);b.private=[...d].filter(([v,k])=>k<=2).map(([v])=>v).sort((a,b)=>a-b)}
 return {B,zero,articulations:membership.filter(x=>x.length>1).length,allRows:F}
}
function matchLift(rows,priv,bits,counts){
 let d=rows.map(r=>r.length/2-r.reduce((sum,[v,s])=>sum+(bits.has(v)?bits.get(v)^s:0),0)),edges=[],dummy=[],map=[];
 const V=()=>{d.push(1);return d.length-1};const E=(a,b)=>{let i=edges.length;edges.push([a,b]);return i};
 for(const v of priv){let occ=[];rows.forEach((r,i)=>r.forEach(([u,s])=>{if(u===v)occ.push([i,s])}));let edge;if(occ.length===1){let t=V();dummy.push(t);edge=E(occ[0][0],t)}else if(occ.length===2){let [[a,s],[b,t]]=occ;if(s!==t){let c=V();edge=E(a,c);E(b,c)}else if(a===b){let c=V(),e=V();edge=E(a,c);E(c,e);E(e,a)}else edge=E(a,b)}else throw Error("multiplicity");map.push([v,edge,occ[0][1]])}
 if(dummy.length){let n=d.length,old=edges.slice();d.push(...d.slice());for(const [a,b] of old)E(a+n,b+n);for(const a of dummy)E(a,a+n)}
 let deg=new Int32Array(d.length);for(const [a,b] of edges){deg[a]++;deg[b]++}if(d.some((x,i)=>x<0||x>deg[i]))return null;
 let adj=Array.from({length:2*edges.length},()=>[]),inc=Array.from({length:d.length},()=>[]);function link(a,b){adj[a].push(b);adj[b].push(a)}edges.forEach(([a,b],i)=>{link(2*i,2*i+1);inc[a].push(2*i);inc[b].push(2*i+1)});d.forEach((x,i)=>{for(let j=0;j<x;j++){let z=adj.length;adj.push([]);for(let v of inc[i])link(z,v)}});
 counts.matchCalls++;counts.matchNodes+=adj.length;counts.maxMatchNodes=Math.max(counts.maxMatchNodes,adj.length);
 if(adj.length%2)return null;let m=blossom(adj,counts);if(m.some(x=>x<0))return null;
 let vals=new Map(bits);for(const [v,e,s] of map)vals.set(v,Number(m[2*e]!==2*e+1)^s);for(const r of rows)if(r.reduce((k,[v,s])=>k+(vals.get(v)^s),0)!==r.length/2)throw Error("bad matching lift");return vals
}
function physicalCheck(net,vals){
 let n=4*net.types.length,adj=Array.from({length:n},()=>[]);function E(a,b,s){adj[a].push([b,s]);adj[b].push([a,s])}
 net.types.forEach((t,i)=>{if(t==="E")for(let j=1;j<4;j++)E(4*i,4*i+j,0)});for(const [a,b,s] of net.edges)E(a,b,s);
 let w=new Int8Array(n).fill(-1);
 for(let i=0;i<n;i++)if(w[i]<0){w[i]=vals.get(i)??0;let q=[i];for(let j=0;j<q.length;j++)for(const [v,s] of adj[q[j]]){let x=w[q[j]]^s;if(w[v]<0){w[v]=x;q.push(v)}else if(w[v]!==x)throw Error("physical sign")}}
 net.types.forEach((t,i)=>{if(t==="B"&&w[4*i]+w[4*i+1]+w[4*i+2]+w[4*i+3]!==2)throw Error("physical occupancy");if(t==="E"&&![1,2,3].every(j=>w[4*i]===w[4*i+j]))throw Error("physical equality")});for(const [a,b,s] of net.edges)if((w[a]^w[b])!==s)throw Error("physical edge");
 return {bits:n,witnessHash:sha(Array.from(w).join(""))}
}
function blockTerminal(net,cap=12){
 let {B,zero,articulations,allRows}=blocksOf(net),count={matchCalls:0,matchNodes:0,maxMatchNodes:0,edgeScans:0,blossoms:0},local=[],skipped=0,failures=[],maxHigh=0,arms=0,degreeHistogram={};
 for(let i=0;i<B.length;i++){let b=B[i];maxHigh=Math.max(maxHigh,b.high.length);degreeHistogram[b.high.length]=(degreeHistogram[b.high.length]||0)+1;if(b.high.length>cap){skipped++;local.push(null);continue}
 let w=null;for(let a=0;a<2**Math.max(0,b.high.length-1);a++){let fixed=new Map(b.high.map((v,j)=>[v,j===0?0:bit(a,j-1)]));arms++;w=matchLift(b.rows,b.private,fixed,count);if(w)break}
 if(!w)failures.push(i);local.push(w)
 }
 let info={blocks:B.length,articulations,maxHigh,degreeHistogram,skipped,arms,failures:failures.map(i=>({block:i,originalOwners:B[i].ids,high:B[i].high})),zero,largestBlock:Math.max(0,...B.map(b=>b.vs.length)),count};
 if(failures.length)return {...info,status:"UNSAT_SCOPED_MATCHING"};if(skipped)return {...info,status:"UNKNOWN"};
 let at=new Map();B.forEach((b,i)=>{for(let v of b.vs){if(!at.has(v))at.set(v,[]);at.get(v).push(i)}});
 let seen=new Set(),usedVar=new Set(),vals=new Map();for(let i=0;i<B.length;i++)if(!seen.has(i)){let q=[i];seen.add(i);for(let j=0;j<q.length;j++){let k=q[j],w=local[k],overlap=[...w].filter(([v])=>vals.has(v));let flip=overlap.length?(overlap[0][1]^vals.get(overlap[0][0])):0;if(overlap.some(([v,a])=>(a^flip)!==vals.get(v)))throw Error("block orientation");for(let [v,a] of w)vals.set(v,a^flip);for(let v of B[k].vs)if(!usedVar.has(v)){usedVar.add(v);for(let l of at.get(v))if(!seen.has(l)){seen.add(l);q.push(l)}}}}
 for(let {r} of allRows)if(r.reduce((s,[v,t])=>s+(vals.get(v)^t),0)!==r.length/2)throw Error("global block gluing");return {...info,status:"SAT",witness:physicalCheck(net,vals)}
}
function fromRows(rows){let types=[],used=[],edges=[],groups=new Map();const V=t=>{types.push(t);used.push(0);return types.length-1},P=v=>4*v+used[v]++,E=(a,b,s=0)=>edges.push([a,b,s]);function wire(a,b,s){let v=Array.from({length:5},()=>V("E"));for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)if(i!==0||j!==1)E(P(v[i]),P(v[j]));E(a,P(v[0]),s);E(b,P(v[1]),0)}
 for(let r of rows)for(let t=0;t<2;t++){let b=V("B");for(let [id,s] of r){if(!groups.has(id))groups.set(id,[]);groups.get(id).push([P(b),s])}}
 for(let O of groups.values()){if(O.length===2){wire(O[0][0],O[1][0],O[0][1]^O[1][1]);continue}let a=Array.from({length:(O.length-2)/2},()=>V("E"));for(let i=1;i<a.length;i++)wire(P(a[i-1]),P(a[i]),0);let k=0;for(let v of a)while(used[v]<4){let [p,s]=O[k++];wire(P(v),p,s)}if(k!==O.length)throw Error("fanout")}
 let ports=new Set(),pairs=new Set();for(let [a,b,s] of edges){let u=Math.floor(a/4),v=Math.floor(b/4),k=Math.min(u,v)+":"+Math.max(u,v);if(u===v||ports.has(a)||ports.has(b)||pairs.has(k))throw Error("strict graph");ports.add(a);ports.add(b);pairs.add(k)}if(used.some(x=>x!==4)||ports.size!==4*types.length)throw Error("degree");return {format:"STRICT-EB4-v1",types,edges}
}
function controls(){let out=[];for(let m of [4,8,16,32])for(let bad of [false,true]){let rows=[];for(let i=0;i<m;i++)rows.push([["h",0],["a"+i,0],["b"+i,0],["c"+i,0]]);
 // append a single complement-invariant cycle of exact-one equations; cancel each private opposite pair.
 let cyc=["h","u","v","w"];if(bad)cyc.pop();for(let i=0;i<cyc.length;i++)rows.push([[cyc[i],0],[cyc[(i+1)%cyc.length],0],["p"+i,0],["p"+i,1]]);
 let net=fromRows(rows),s=JSON.stringify(net)+"\n",a=blockTerminal(net);if((a.status==="SAT")===bad)throw Error("paired control");out.push({petals:m,bad,N:s.length*8,hash:sha(s),...a})}return out
}
function extendedRun(compile,corpus,registry){let out=[];for(let id of ["JOINT-24","RANDOM-3CNF-40"]){let c=corpus.instances.find(x=>x.id===id),r=registry.instances.find(x=>x.alias==="EB-"+id),g=compile(c),s=JSON.stringify(g.network)+"\n";if(sha(s)!==r.sha256||s.length*8!==r.N_bits||sha(c.dimacs)!==r.source_cnf.sha256||sha(JSON.stringify(g.source_map)+"\n")!==r.source_map_sha256)throw Error("auth");out.push({id,hash:r.sha256,N:r.N_bits,regional:fullAudit(g.network),blocks:blockTerminal(g.network)})}return {native:out,controls:controls()}}


function naeAdapter(reg){
 let hub=[...new Set(reg.out.flatMap(x=>x.hubs))].sort((a,b)=>a-b),idx=new Map(hub.map((v,i)=>[v,i+1])),clauses=[],owners=[],common=hub.filter(v=>reg.out.every(g=>g.hubs.includes(v)));
 for(let g of reg.out){let S=new Set(g.allowed.map(x=>x[0])),m=2**g.hubs.length-1,forbid=[];for(let x=0;x<=m;x++)if(!S.has(x))forbid.push(x);if(forbid.length!==2||(forbid[0]^forbid[1])!==m)throw Error("not exact NAE");
 let c=g.hubs.map((v,i)=>bit(forbid[0],i)?-idx.get(v):idx.get(v));clauses.push(c,c.map(x=>-x));owners.push({originalOwners:g.ids,hubPorts:g.hubs,forbidden:forbid,clauses:[clauses.length-1,clauses.length]})
 }return {hub,common,clauses,owners,gauge:idx.get(common[0]??hub[0])}
}
function solveCNF(C,n,gauge=0,cap=100000,clock=50000000){
 let cost={nodes:0,scans:0,units:0,conflicts:0,branches:0};
 function dfs(A){if(++cost.nodes>cap||cost.scans>clock)throw Error("cap");let unit=[];
 for(;;){let found=false;for(let i=0;i<C.length;i++){let free=[],sat=false;for(let l of C[i]){cost.scans++;let x=A[Math.abs(l)];if(x<0)free.push(l);else if(x===Number(l>0)){sat=true;break}}if(sat)continue;if(!free.length){cost.conflicts++;return {unit,conflict:i+1}}if(free.length===1){let l=free[0];A[Math.abs(l)]=Number(l>0);unit.push([l,i+1]);cost.units++;found=true;break}}if(!found)break;if(cost.scans>clock)throw Error("cap")}
 let score=new Int32Array(n+1),unresolved=0;for(let c of C){let sat=c.some(l=>A[Math.abs(l)]===Number(l>0));if(sat)continue;unresolved++;for(let l of c)if(A[Math.abs(l)]<0)score[Math.abs(l)]++}
 if(!unresolved)return {unit,sat:Array.from(A).map(x=>Math.max(0,x))};
 let v=0;for(let j=1;j<=n;j++)if(A[j]<0&&(!v||score[j]>score[v]))v=j;if(!v)throw Error("branch");
 cost.branches++;let left=A.slice();left[v]=0;let a=dfs(left);if(a.sat)return {unit,branch:v,children:[a],sat:a.sat};let right=A.slice();right[v]=1;let b=dfs(right);if(b.sat)return {unit,branch:v,children:[a,b],sat:b.sat};return {unit,branch:v,children:[a,b]}
 }
 let A=new Int8Array(n+1).fill(-1);if(gauge)A[gauge]=0;try{let tree=dfs(A);return {status:tree.sat?"SAT":"UNSAT",cost,tree}}catch(e){if(String(e).includes("cap"))return {status:"UNKNOWN",cost};throw e}
}
function checkTree(C,n,gauge,tree){let cost={nodes:0,literalVisits:0,units:0,leaves:0};let A=new Int8Array(n+1).fill(-1);if(gauge)A[gauge]=0;
 function visit(t,a){cost.nodes++;for(let [l,id] of t.unit){let c=C[id-1];if(!c||!c.includes(l)||a[Math.abs(l)]!==-1)throw Error("unit shape");let count=0;for(let k of c){cost.literalVisits++;if(a[Math.abs(k)]===-1){count++;if(k!==l)throw Error("not unit")}else if(a[Math.abs(k)]===Number(k>0))throw Error("satisfied reason")}if(count!==1)throw Error("unit count");a[Math.abs(l)]=Number(l>0);cost.units++}
 if(t.conflict){let c=C[t.conflict-1];if(!c)throw Error("bad clause");for(let l of c){cost.literalVisits++;if(a[Math.abs(l)]!==Number(l<0))throw Error("not conflict")}cost.leaves++;return}
 if(!t.branch||a[t.branch]!==-1||t.children?.length!==2)throw Error("bad branches");for(let b=0;b<2;b++){let z=a.slice();z[t.branch]=b;visit(t.children[b],z)}
 }visit(tree,A);return cost
}
function feedback(C,n){let out=[];function score(a){let violated=0,residue0=0,signed=0;for(const c of C){let k=0,s=0;for(const l of c){let ok=a[Math.abs(l)]===Number(l>0);if(ok){k++;s+=l>0?1:-1}}if(!k)violated++;else if(s%3===0)residue0++;signed+=k%3}return {violated,residue0,signed}}
 for(const initial of [0,1])for(const residue of [false,true]){let a=new Uint8Array(n+1).fill(initial),start=score(a),cur=start,flips=[],changed=0,evaluations=1;for(let t=0;t<n*20;t++){let candidates=[];for(let i=1;i<=n;i++){a[i]^=1;let s=score(a);evaluations++;a[i]^=1;if(s.violated<cur.violated)candidates.push([i,s])}if(!candidates.length)break;candidates.sort((a,b)=>a[1].violated-b[1].violated||(residue?a[1].residue0-b[1].residue0:0)||a[0]-b[0]);let [i,s]=candidates[0];let lex=candidates.filter(x=>x[1].violated===s.violated).sort((a,b)=>a[0]-b[0])[0][0];if(i!==lex)changed++;a[i]^=1;flips.push(i);cur=s}out.push({initial,residue,start,final:cur,flips,changed,evaluations,literalVisits:evaluations*C.reduce((s,c)=>s+c.length,0)})}return out
}
function makeProofs(data,corpus){let out=[];for(let d of data.native){let a=naeAdapter(d.regional),p=solveCNF(a.clauses,a.hub.length,a.gauge);let replay=p.status==="UNSAT"?checkTree(a.clauses,a.hub.length,a.gauge,p.tree):null;
 let c=corpus.instances.find(x=>x.id===d.id),C=c.dimacs.trim().split("\n").slice(1).map(l=>l.trim().split(/\s+/).map(Number).slice(0,-1)),q=solveCNF(C,c.nvars),qr=q.status==="UNSAT"?checkTree(C,c.nvars,0,q.tree):null;
 let proof={id:d.id,originalHash:d.hash,N:d.N,guard:"EMPTY",residual:"ROOT",projectionRowsHash:d.regional.rowsHash,adapter:a,nativeProjected:p,replay,companion:{hash:sha(c.dimacs),N:c.dimacs.length*8,proof:q,replay:qr,feedback:feedback(C,c.nvars)}};proof.proofHash=sha(JSON.stringify(proof)+"\n");out.push(proof)}return out}


function auditPhysical(net,regions,proof){
 let n=4*net.types.length,adj=Array.from({length:n},()=>[]),edgeCount=0;
 function edge(a,b,s){adj[a].push([b,s]);adj[b].push([a,s]);edgeCount++}
 net.types.forEach((t,i)=>{if(t==="E")for(let j=1;j<4;j++)edge(4*i,4*i+j,0)});
 let portSet=new Set(),simple=new Set();for(const [a,b,s] of net.edges){let u=Math.floor(a/4),v=Math.floor(b/4),k=Math.min(u,v)+":"+Math.max(u,v);if(u===v||simple.has(k)||portSet.has(a)||portSet.has(b)||!(s===0||s===1))throw Error("invalid strict source");simple.add(k);portSet.add(a);portSet.add(b);edge(a,b,s)}
 if(portSet.size!==n)throw Error("port coverage");
 let root=new Int32Array(n).fill(-1),sign=new Uint8Array(n),traversals=0;for(let i=0;i<n;i++)if(root[i]<0){root[i]=i;let q=[i];for(let j=0;j<q.length;j++)for(const [v,s] of adj[q[j]]){traversals++;let x=sign[q[j]]^s;if(root[v]<0){root[v]=i;sign[v]=x;q.push(v)}else if(root[v]!==i||sign[v]!==x)throw Error("inconsistent parity component")}}
 let cover=new Set(),privOwn=new Map(),hubSet=new Set(),rowMap=new Map();
 for(let i=0;i<regions.length;i++){let r=regions[i];for(let v of r.private){if(privOwn.has(v))throw Error("nonprivate");privOwn.set(v,i)}for(let v of r.hubs)hubSet.add(v);for(let id of r.ids){if(net.types[id]!=="B"||cover.has(id))throw Error("owner overlap");cover.add(id);rowMap.set(id,Array.from({length:4},(_,j)=>[root[4*id+j],sign[4*id+j]]))}}
 if(cover.size!==net.types.filter(t=>t==="B").length||[...hubSet].some(v=>privOwn.has(v)))throw Error("coverage/overlap");
 let cost={replayLiteralVisits:0,replayTransitions:0,replayPeak:0},words=0,positive=0;
 for(let i=0;i<regions.length;i++){let r=regions[i],rows=r.ids.map(id=>rowMap.get(id)),V=new Set(rows.flat().map(x=>x[0]));if(V.size!==r.hubs.length+r.private.length||r.hubs.concat(r.private).some(v=>!V.has(v)))throw Error("scope mismatch");
 let S=new Map(r.allowed.map(([a,w])=>[a,BigInt(w)]));for(let a=0;a<2**r.hubs.length;a++){words++;let bits=new Map(r.hubs.map((v,j)=>[v,bit(a,j)])),w=rowReplay(rows,r.private,bits,cost);if((w!==null)!==S.has(a))throw Error("physical support mismatch");
 if(S.has(a)){positive++;let vals=new Map(bits);r.private.forEach((v,j)=>vals.set(v,Number((S.get(a)>>BigInt(j))&1n)));for(let row of rows)if(row.reduce((k,[v,s])=>k+(vals.get(v)^s),0)!==2)throw Error("physical reconstruction")}
 }}
 let adapter=naeAdapter({out:regions});if(JSON.stringify(adapter)!==JSON.stringify(proof.adapter))throw Error("adapter mismatch");
 let check=checkTree(adapter.clauses,adapter.hub.length,adapter.gauge,proof.nativeProjected.tree);
 if(proof.nativeProjected.status!=="UNSAT")throw Error("not refutation");
 let copy={...proof};delete copy.proofHash;if(sha(JSON.stringify(copy)+"\n")!==proof.proofHash)throw Error("certificate hash mismatch");
 return {portCount:n,edgeCount,parityTraversal:traversals,ownerCount:cover.size,ownerRange:[Math.min(...cover),Math.max(...cover)],hubCount:hubSet.size,privateCount:privOwn.size,words,positive,cost,check,guardHash:sha(JSON.stringify({port:adapter.common[0]??adapter.hub[0],value:0})+"\n"),residualHash:sha(JSON.stringify({hub:adapter.hub,clauses:adapter.clauses,owners:adapter.owners})+"\n")}
}
function physicalRun(compile,corpus,registry,data,proof){let results=[];for(const d of data.native){let p=proof.find(x=>x.id===d.id),c=corpus.instances.find(x=>x.id===d.id),r=registry.instances.find(x=>x.alias==="EB-"+d.id),g=compile(c),s=JSON.stringify(g.network)+"\n";
 if(sha(s)!==r.sha256||s.length*8!==r.N_bits||sha(c.dimacs)!==r.source_cnf.sha256||sha(JSON.stringify(g.source_map)+"\n")!==r.source_map_sha256||sha(JSON.stringify(d.regional.out)+"\n")!==d.regional.rowsHash)throw Error("auth");
 results.push({id:d.id,N:r.N_bits,instanceId:r.instance_id,proofHash:p.proofHash,projectionHash:d.regional.rowsHash,...auditPhysical(g.network,d.regional.out,p)})}return results}


function tagChart(net){
 const n=4*net.types.length,adj=Array.from({length:n},()=>[]);
 function add(a,b,s){adj[a].push([b,s]);adj[b].push([a,s])}
 net.types.forEach((t,i)=>{if(t==="E")for(let j=1;j<4;j++)add(4*i,4*i+j,0)});
 for(const [a,b,s] of net.edges)add(a,b,s);
 const root=new Int32Array(n).fill(-1),sign=new Uint8Array(n);let visits=0;
 for(let i=0;i<n;i++)if(root[i]<0){
 root[i]=i;let q=[i];
 for(let j=0;j<q.length;j++)for(const [v,s] of adj[q[j]]){
 visits++;let t=sign[q[j]]^s;
 if(root[v]<0){root[v]=i;sign[v]=t;q.push(v)}
 else if(root[v]!==i||sign[v]!==t)throw Error("parity");
 }}
 return {root,sign,visits,rows:id=>Array.from({length:4},(_,j)=>[root[4*id+j],sign[4*id+j]])}
}
function signature(r){
 const f=x=>JSON.stringify(x.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]));
 const a=f(r),b=f(r.map(([v,s])=>[v,s^1]));return a<b?a:b
}
function tagOne(net,d,p,parent){
 const chart=tagChart(net),counts={replayLiteralVisits:0,replayTransitions:0,replayPeak:0,dropProbes:0,witnessChecks:0};
 let tags=[],failures=[];
 for(let i=0;i<d.regional.out.length;i++){
 const g=d.regional.out[i],rows=g.ids.map(chart.rows),groups=new Map();
 rows.forEach((r,j)=>{let k=signature(r);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(j)});
 if([...groups.values()].some(a=>a.length!==2))throw Error("owner multiplicity");
 let f=p.adapter.owners[i].forbidden,results=[];
 for(let a of f){
 const bits=new Map(g.hubs.map((v,j)=>[v,bit(a,j)]));let found=null;
 for(let drop of groups.values()){
 counts.dropProbes++;
 const w=rowReplay(rows.filter((_,j)=>!drop.includes(j)),g.private,bits,counts);
 if(w===null)continue;
 const vals=new Map(bits);g.private.forEach((v,j)=>vals.set(v,Number((w>>BigInt(j))&1n)));
 const violated=[];
 rows.forEach((r,j)=>{counts.witnessChecks+=4;if(r.reduce((z,[v,s])=>z+(vals.get(v)^s),0)!==2)violated.push(g.ids[j])});
 if(violated.length!==2)throw Error("expected two physical violations");
 found={word:a,cost:2,privateWitness:String(w),violatedOwners:violated};break
 }
 if(!found)failures.push({group:i,word:a});else results.push(found)
 }
 tags.push({group:i,originalOwners:g.ids,hubs:g.hubs,private:g.private,forbidden:results})
 }
 let out={id:d.id,N:d.N,instanceId:parent.instanceId,sourceParent:parent.projectionHash,proofParent:parent.proofHash,physicalParityTraversals:chart.visits,tags,failures,counts};
 out.tagHash=sha(JSON.stringify(out)+"\n");return out
}
function tagRun(compile,corpus,registry,regions,proofs,parents){
 const out=[];for(let d of regions.native){
 const c=corpus.instances.find(x=>x.id===d.id),r=registry.instances.find(x=>x.alias==="EB-"+d.id),net=compile(c).network,s=JSON.stringify(net)+"\n";
 if(sha(s)!==r.sha256||s.length*8!==r.N_bits)throw Error("authentication");
 out.push(tagOne(net,d,proofs.find(x=>x.id===d.id),parents.find(x=>x.id===d.id)))
 }return out
}


function replayTagsMatching(compile,corpus,regions,tags){
 let out=[];
 for(let d of regions.native){
 const t=tags.find(x=>x.id===d.id),copy={...t};delete copy.tagHash;if(sha(JSON.stringify(copy)+"\n")!==t.tagHash)throw Error("tag hash");
 const net=compile(corpus.instances.find(x=>x.id===d.id)).network,s=JSON.stringify(net)+"\n";if(sha(s)!==d.hash||s.length*8!==d.N)throw Error("native");
 const chart=tagChart(net),counts={matchCalls:0,matchNodes:0,maxMatchNodes:0,edgeScans:0,blossoms:0,dropProbes:0,witnessChecks:0},proofs=[];
 for(let i=0;i<d.regional.out.length;i++){
 const g=d.regional.out[i],T=t.tags[i],raw=g.ids.map(chart.rows),map=new Map();raw.forEach((r,j)=>{let k=signature(r);if(!map.has(k))map.set(k,{row:r,ids:[]});map.get(k).ids.push(j)});
 if([...map.values()].some(x=>x.ids.length!==2))throw Error("multiplicity");
 const uniques=[...map.values()],S=new Set(g.allowed.map(r=>r[0]));
 let seen=new Set();
 for(let x of T.forbidden){
 if(S.has(x.word)||seen.has(x.word))throw Error("incorrect excluded word");seen.add(x.word);
 let bits=new Map(g.hubs.map((v,j)=>[v,bit(x.word,j)])),saved=new Map(bits);g.private.forEach((v,j)=>saved.set(v,Number((BigInt(x.privateWitness)>>BigInt(j))&1n)));
 let bad=raw.map((r,j)=>r.reduce((a,[v,s])=>a+(saved.get(v)^s),0)!==2?g.ids[j]:-1).filter(x=>x>=0);counts.witnessChecks+=4*raw.length;
 if(JSON.stringify(bad)!==JSON.stringify(x.violatedOwners)||bad.length!==2)throw Error("bad saved lift");
 let found=null;
 for(let drop=0;drop<uniques.length;drop++){
 counts.dropProbes++;let rows=uniques.filter((_,j)=>j!==drop).map(x=>x.row),V=new Set(rows.flat().map(x=>x[0])),priv=g.private.filter(v=>V.has(v));
 let a=matchLift(rows,priv,bits,counts);if(!a)continue;
 for(let v of g.private)if(!a.has(v))a.set(v,0);
 let b=raw.map((r,j)=>r.reduce((a0,[v,s])=>a0+(a.get(v)^s),0)!==2?g.ids[j]:-1).filter(x=>x>=0);counts.witnessChecks+=4*raw.length;
 if(b.length!==2)throw Error("bad matching lift");
 let word=0n;g.private.forEach((v,j)=>{if(a.get(v))word|=1n<<BigInt(j)});
 found={word:x.word,privateWitness:String(word),violatedOwners:b};break
 }
 if(!found)throw Error("matching acquisition failed");proofs.push({group:i,...found})
 }
 if(seen.size+S.size!==2**g.hubs.length)throw Error("coverage");
 }
 out.push({id:d.id,N:d.N,tagHash:t.tagHash,checkedTags:proofs.length,counts,proofHash:sha(JSON.stringify(proofs)+"\n"),proofs})
 }return out
}

if(typeof require!=="undefined"&&require.main===module){const fs=require("fs"),c=fs.readFileSync(process.argv[2],"utf8"),f=new Function(c.slice(c.indexOf("function compile("),c.indexOf("function auditLocal("))+"\nreturn compile;")();console.log(JSON.stringify(replayTagsMatching(f,...process.argv.slice(3,6).map(x=>JSON.parse(fs.readFileSync(x,"utf8")))),null,2))}
