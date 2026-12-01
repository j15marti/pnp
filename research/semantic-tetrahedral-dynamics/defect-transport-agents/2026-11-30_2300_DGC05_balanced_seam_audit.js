// DGC05 independent seam-tree audit. Node.js or standard JS. No SAT oracle.
const assert=(x,m)=>{if(!x)throw Error(m||"assertion")};
const prism=n=>Array.from({length:n},(_,i)=>[(i+n-1)%n,i,(i+1)%n].sort((a,b)=>a-b));
const B=[[0,1,11],[0,1,7],[3,4,10],[2,3,4],[2,3,10],[7,8,9],[5,6,7],[2,6,8],[4,6,10],[5,8,9],[1,9,11],[0,5,11]];
const H=[[0,5,12],[1,2,6],[4,7,12],[3,11,14],[2,4,14],[1,7,13],[3,10,15],[4,6,9],[0,3,14],[6,8,9],[11,12,15],[8,9,13],[2,7,11],[5,10,15],[1,8,13],[0,5,10]];
function solve(V,cap=4){
 const n=V.length, edges=[]; let pieces=new Map(),next=2*n,serial=1,probes=0,splits=0,calls=0,searchNodes=0;
 const vs=Array.from({length:2*n},(_,i)=>({id:i,orig:i,neighbor:null,ports:[]}));
 for(let i=0;i<n;i++)for(const c of V[i]){let id=edges.length;edges.push([i,n+c]);vs[i].ports.push(id);vs[n+c].ports.push(id)}
 assert(vs.every(v=>v.ports.length===3)); pieces.set(0,vs);
 const mkGraph=nodes=>{let idx=new Map();nodes.forEach((v,i)=>v.ports.forEach(e=>{if(!idx.has(e))idx.set(e,[]);idx.get(e).push(i)}));assert([...idx.values()].every(x=>x.length===2));return [...idx].map(([id,[a,b]])=>({id,a,b}));};
 function mincut(nodes,g,a,b){ // pin endpoints of two disjoint internal edges
  let m=nodes.length,s=m,t=m+1,k=m+2,C=Array.from({length:k},()=>new Int16Array(k));
  for(let {a,b} of g){C[a][b]++;C[b][a]++}
  C[s][a.a]=C[s][a.b]=cap+1; C[b.a][t]=C[b.b][t]=cap+1;
  let flow=0,reach;
  while(flow<=cap){let p=new Int32Array(k).fill(-1),q=[s];p[s]=s;
   for(let i=0;i<q.length&&p[t]<0;i++)for(let j=0;j<k;j++)if(p[j]<0&&C[q[i]][j]>0){p[j]=q[i];q.push(j)}
   if(p[t]<0){reach=new Set(q.filter(i=>i<m));break}
   let f=cap+1;for(let j=t;j!==s;j=p[j])f=Math.min(f,C[p[j]][j]);
   for(let j=t;j!==s;j=p[j]){C[p[j]][j]-=f;C[j][p[j]]+=f}flow+=f;
  }
  return reach||null;
 }
 function find(nodes){let g=mkGraph(nodes),m=nodes.length,adj=Array.from({length:m},()=>[]);
  for(let i=0;i<g.length;i++){let {a,b}=g[i];adj[a].push(b);adj[b].push(a)}
  let par=new Int32Array(m).fill(-1),order=[0];par[0]=0;
  for(let i=0;i<order.length;i++)for(let j of adj[order[i]])if(par[j]<0){par[j]=order[i];order.push(j)}
  assert(order.length===m);
  let sub=Array.from({length:m},(_,i)=>1n<<BigInt(i));
  for(let j=m-1;j>0;j--){let i=order[j];sub[par[i]]|=sub[i]}
  let fundamental=order.slice(1).map(i=>{let mask=sub[i],cut=0n;g.forEach(({a,b},j)=>{if(((mask>>BigInt(a))^(mask>>BigInt(b)))&1n)cut|=1n<<BigInt(j)});return [mask,cut]});
  function count(x,stop=Infinity){let k=0;while(x&&k<stop){x&=x-1n;k++}return k}
  function connected(A,inside){let start=-1;for(let i=0;i<m;i++)if(Boolean((A>>BigInt(i))&1n)===inside){start=i;break}if(start<0)return false;
   let seen=new Set([start]),q=[start];for(let i=0;i<q.length;i++)for(let j of adj[q[i]])if(!seen.has(j)&&Boolean((A>>BigInt(j))&1n)===inside){seen.add(j);q.push(j)}
   return q.length===(inside?count(A):m-count(A));
  }
  let best=null,bal=1,upper=Math.floor(m/2);
  function enumerate(start,left,A,C){if(left===0){probes++;let w=count(C,cap+1);if(w===0||w>cap)return false;let size=count(A),b=Math.min(size,m-size);if(b<=bal)return false;if(!connected(A,true)||!connected(A,false))return false;
   let cut=g.filter((_,i)=>Boolean((C>>BigInt(i))&1n)).map(e=>e.id).sort((a,b)=>a-b);best=[new Set(Array.from({length:m},(_,i)=>i).filter(i=>Boolean((A>>BigInt(i))&1n))),cut];bal=b;return bal===upper;
  }for(let i=start;i<=fundamental.length-left;i++){let [u,v]=fundamental[i];if(enumerate(i+1,left-1,A^u,C^v))return true}return false}
  for(let k=1;k<=cap&&k<=fundamental.length;k++)if(enumerate(0,k,0n,0n))break;return best;
 }
 let stack=[0];
 while(stack.length){let id=stack.pop(),nodes=pieces.get(id),ans=find(nodes);if(!ans)continue;
  let [A,ports]=ans,bid=serial++,left=[],right=[];
  nodes.forEach((v,i)=>(A.has(i)?left:right).push(v));
  for(const v of right)if(v.neighbor!==null){let counterpart=pieces.get(v.neighbor).find(w=>w.neighbor===id);assert(counterpart);counterpart.neighbor=bid}
  left.push({id:next++,orig:null,neighbor:bid,ports:[...ports]});
  right.push({id:next++,orig:null,neighbor:id,ports:[...ports]});
  pieces.set(id,left);pieces.set(bid,right);stack.push(id,bid);splits++;
 }
 assert(pieces.size===splits+1&&[...pieces.values()].reduce((s,v)=>s+v.length-2,0)===2*n-2);
 // rooted piece tree and exact original shore sets.
 function build(id,parent){let nodes=pieces.get(id),children=nodes.filter(v=>v.neighbor!==null&&v.neighbor!==parent).map(v=>build(v.neighbor,id));
  let orig=new Set(nodes.filter(v=>v.orig!==null).map(v=>v.orig));
  for(let c of children)for(let i of c.orig){assert(!orig.has(i));orig.add(i)}
  let seam=nodes.find(v=>v.neighbor===parent&&parent!==null);
  if(seam){let expected=edges.flatMap(([a,b],i)=>orig.has(a)!==orig.has(b)?[i]:[]);assert(JSON.stringify(expected)===JSON.stringify(seam.ports));}
  return {id,nodes,children,orig,seam,table:new Map()};
 }
 let root=build(0,null);assert(root.orig.size===2*n);
 function words(v){if(v.orig===null)throw Error("virtual");return v.orig<n?[0,7]:[1,2,4]}
 function allowed(t,w){if(!t.seam)return w===0;let d=0,c=0,s=0;for(let i of t.orig)if(i>=n)c++;
  t.seam.ports.forEach((e,j)=>{let outgoing=t.orig.has(edges[e][0]);d+=outgoing?1:0;s+=((w>>j)&1)^(outgoing?1:0)});
  return ((s-d-c)%3+3)%3===0;
 }
 function local(t,w){
  calls++;let factors=t.nodes.map(v=>({ports:v.ports,mask:v.orig!==null?words(v):v.neighbor===t.seam?.neighbor?[w]:[...t.children.find(c=>c.id===v.neighbor).table.keys()]}));
  function rec(F,bits){searchNodes++;if(F.some(f=>!f.mask.length))return null;if(!F.length)return bits;
   let best=0;for(let i=1;i<F.length;i++)if(F[i].mask.length<F[best].mask.length)best=i;
   let f=F[best],rest=F.filter((_,i)=>i!==best);
   for(let z of f.mask){let b=new Map(bits),ok=true;f.ports.forEach((e,j)=>{let x=(z>>j)&1;if(b.has(e)&&b.get(e)!==x)ok=false;b.set(e,x)});if(!ok)continue;
    let G=rest.map(g=>({ports:g.ports,mask:g.mask.filter(y=>g.ports.every((e,j)=>!b.has(e)||b.get(e)===((y>>j)&1)))}));
    let ans=rec(G,b);if(ans)return ans;
   }return null;
  }return rec(factors,new Map());
 }
 function dp(t){for(let c of t.children)dp(c);for(let w=0;w<(t.seam?1<<t.seam.ports.length:1);w++)if(allowed(t,w)){let a=local(t,w);if(a)t.table.set(w,a)}assert(t.table.size<=6)}
 dp(root);
 let witness=null;
 if(root.table.has(0)){let all=new Map();
  function lift(t,w){let a=t.table.get(w);assert(a);for(let [e,x] of a){assert(!all.has(e)||all.get(e)===x);all.set(e,x)}for(let c of t.children){let z=c.seam.ports.reduce((s,e,j)=>s+(a.get(e)<<j),0);lift(c,z)}}
  lift(root,0);assert(all.size===edges.length);
  witness=vs.slice(0,n).flatMap(v=>all.get(v.ports[0])?[v.id]:[]);
  assert(vs.every(v=>{let b=v.ports.map(e=>all.get(e));return v.orig<n?b.every(x=>x===b[0]):b.reduce((a,b)=>a+b,0)===1}));
 }
 return {n,cap,splits,pieces:pieces.size,largest:Math.max(...[...pieces.values()].map(x=>x.length)),probes,calls,searchNodes,sat:witness!==null,witness};
}
function ref(V){let n=V.length;if(n%3)return false;let a=new Uint8Array(n);function go(i,k){if(k===n/3)return a.every(x=>x===1);if(i===n||n-i<n/3-k)return false;if(V[i].every(c=>!a[c])){V[i].forEach(c=>a[c]++);if(go(i+1,k+1))return true;V[i].forEach(c=>a[c]--)}return go(i+1,k)}return go(0,0)}
const results=[];
for(let n of [6,8,10,12,14,16,18,24,36,60]){let V=prism(n),truth=n%3===0;if(n<=18)assert(ref(V)===truth);for(let cap of [3,4]){if(cap===3&&n>12)continue;let r=solve(V,cap);assert(r.sat===truth);results.push({id:"cyclic-prism-"+n,...r})}}
for(let [id,V] of [["DGC04-B",B],["ERT05-H",H]]){let truth=ref(V);for(let cap of [3,4]){let r=solve(V,cap);assert(r.sat===truth);results.push({id,...r})}}
// explicit crossing four-cuts on 12-column prism, four nontrivial corners
const E=[];for(let i=0;i<12;i++)for(let c of prism(12)[i])E.push([i,12+c]);
const A=new Set(),D=new Set();for(let i=0;i<12;i++){if(i<6){A.add(i);A.add(i+12)}if(i>=3&&i<9){D.add(i);D.add(i+12)}}
const lab=i=>A.has(i)?D.has(i)?0:1:D.has(i)?2:3;let cross=Array.from({length:4},()=>Array(4).fill(0));
for(let [a,b] of E)if(lab(a)!==lab(b)){cross[lab(a)][lab(b)]++;cross[lab(b)][lab(a)]++}
assert(cross.every((row,i)=>row.reduce((a,b)=>a+b,0)===4)&&cross[0][3]===0&&cross[1][2]===0&&cross[0][1]===2&&cross[0][2]===2&&cross[1][3]===2&&cross[2][3]===2);
const output={results,crossing:cross,totalCalls:results.reduce((s,r)=>s+r.calls,0),totalProbes:results.reduce((s,r)=>s+r.probes,0)};



console.log(JSON.stringify(output,null,2));
