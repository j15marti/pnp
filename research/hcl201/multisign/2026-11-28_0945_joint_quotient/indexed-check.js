function indexed(D,trace){
 let work=0, masks=[],periods=[],R=D.map(A=>A.map(x=>x^A[0]));
 // Independent quotient replay by explicit elimination in recorded pivot order.
 function red(x){for(let i=0;i<masks.length;i++){work++;if(x&masks[i])x^=periods[i]}return x}
 for(const {i,v} of trace){let p=BigInt("0x"+v),A=[...new Set(R[i].map(red))];if(!p||red(p)!==p||A.some(x=>!A.includes(x^p)))throw Error("bad period");masks.push(1n<<BigInt(p.toString(2).length-1));periods.push(p)}
 R=R.map(A=>[...new Set(A.map(red))]);let hist={};for(const A of R)hist[A.length]=(hist[A.length]||0)+1;
 // Every nontrivial factor must be a centered triangle for the following complete indexed test.
 let tri=[];for(let i=0;i<R.length;i++){let A=R[i];if(A.length===1)continue;if(A.length!==3||!A.includes(0n))throw Error("not triangle");let dirs=A.filter(x=>x!==0n);dirs.push(dirs[0]^dirs[1]);dirs.sort((a,b)=>a<b?-1:a>b?1:0);tri.push({i,A,dirs})}
 const key=a=>a.map(x=>x.toString(16)).join(","),byPlane=new Map(),byLine=new Map();
 for(let t of tri){let k=key(t.dirs);if(!byPlane.has(k))byPlane.set(k,[]);byPlane.get(k).push(t.i);for(let d of t.dirs){if(!byLine.has(d))byLine.set(d,[]);byLine.get(d).push(t.i)}}
 let pairs=new Set();for(let ids of byLine.values())for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++){work++;pairs.add(ids[i]+":"+ids[j])}
 let equalPairs=0,rank3Pairs=0,tripleTests=0,tripleActivations=0,certs=[];const map=new Map(tri.map(t=>[t.i,t]));
 const sum=(A,B)=>[...new Set(A.flatMap(a=>B.map(b=>{work++;return a^b})))];
 for(const k of pairs){const [i,j]=k.split(":").map(Number),a=map.get(i),b=map.get(j);let C=sum(a.A,b.A);if(key(a.dirs)===key(b.dirs)){equalPairs++;if(C.length!==4)throw Error("equal plane theorem");certs.push({owners:[i,j],support:C.map(x=>x.toString(16))});continue}
 rank3Pairs++;if(C.length!==7)throw Error("rank3 pair theorem");const H=sum([0n,...a.dirs],[0n,...b.dirs]);if(H.length!==8)throw Error("rank3 hull");for(let t of tri){if(t.i===i||t.i===j)continue;work++;if(t.dirs.every(d=>H.includes(d))){tripleTests++;let W=sum(C,t.A);if(W.length!==8)throw Error("triple theorem");tripleActivations++;if(certs.length<30)certs.push({owners:[i,j,t.i],support:W.map(x=>x.toString(16))})}}}
 return {periods:trace.length,hist,distinctLines:byLine.size,distinctPlanes:byPlane.size,overlappingPairs:pairs.size,equalPairs,rank3Pairs,tripleTests,tripleActivations,work,certs};
}

function nativeWitness(g){
 // independent BFS signed propagation, then exact normalized B support DPLL; small control only.
 let n=g.types.length*4,adj=Array.from({length:n},()=>[]);const edge=(a,b,s)=>{adj[a].push([b,s]);adj[b].push([a,s])};for(let [a,b,s] of g.edges)edge(a,b,s);g.types.forEach((t,i)=>{if(t==="E")for(let j=1;j<4;j++)edge(4*i,4*i+j,0)});
 let group=new Int32Array(n).fill(-1),sign=new Uint8Array(n),ng=0;for(let i=0;i<n;i++)if(group[i]<0){let q=[i];group[i]=ng;for(let k=0;k<q.length;k++)for(let [b,s] of adj[q[k]]){let v=sign[q[k]]^s;if(group[b]<0){group[b]=ng;sign[b]=v;q.push(b)}else if(group[b]!==ng||sign[b]!==v)return {terminal:"NO",reason:"signed contradiction"}}ng++}
 let rows=[];g.types.forEach((t,i)=>{if(t==="B")rows.push([0,1,2,3].map(j=>[group[4*i+j],sign[4*i+j]]))});let ids=[...new Set(rows.flat().map(x=>x[0]))];if(ids.length>20)return {terminal:"UNKNOWN",carriers:ids.length};let val=new Uint8Array(ng),tests=0;
 for(let w=0;w<2**ids.length;w++){ids.forEach((id,j)=>val[id]=w>>j&1);tests++;if(!rows.every(r=>r.reduce((a,[v,s])=>a+(val[v]^s),0)===2))continue;let bits=Array.from(group,(v,i)=>val[v]^sign[i]);if(!g.edges.every(([a,b,s])=>(bits[a]^bits[b])===s)||!g.types.every((t,i)=>{let x=bits.slice(4*i,4*i+4);return t==="E"?x.every(a=>a===x[0]):x.reduce((a,b)=>a+b,0)===2}))throw Error("bad witness");return {terminal:"YES",carriers:ids.length,tests,checkedBits:n,checkedConstraints:g.edges.length+g.types.length,witness:bits.join("")}}
 return {terminal:"NO",carriers:ids.length,tests};
}
module.exports={indexed,nativeWitness};
