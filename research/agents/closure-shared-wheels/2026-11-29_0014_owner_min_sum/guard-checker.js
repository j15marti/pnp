function sha(s){
 let p=[],K=[],h=[];for(let j=2;p.length<64;j++)if(p.every(v=>j%v!==0)){p.push(j);K.push((Math.cbrt(j)%1)*4294967296|0);if(h.length<8)h.push((Math.sqrt(j)%1)*4294967296|0)}
 const n=s.length,len=Math.ceil((n+9)/64)*64,w=new Int32Array(64),r=(x,n)=>(x>>>n)|(x<<(32-n));
 for(let o=0;o<len;o+=64){for(let j=0;j<16;j++){let v=0;for(let k=0;k<4;k++){let i=o+4*j+k,b=i<n?s.charCodeAt(i):i===n?128:i>=len-8?Math.floor(n*8/2**(8*(len-1-i)))%256:0;if(b>255)throw Error("nonascii");v=v*256+b}w[j]=v}for(let j=16;j<64;j++){let a=w[j-15],b=w[j-2];w[j]=(w[j-16]+(r(a,7)^r(a,18)^(a>>>3))+w[j-7]+(r(b,17)^r(b,19)^(b>>>10)))|0}let [a,b,c,d,e,f,g,t]=h;for(let j=0;j<64;j++){let u=(t+(r(e,6)^r(e,11)^r(e,25))+((e&f)^(~e&g))+K[j]+w[j])|0,v=((r(a,2)^r(a,13)^r(a,22))+((a&b)^(a&c)^(b&c)))|0;[a,b,c,d,e,f,g,t]=[(u+v)|0,a,b,c,(d+u)|0,e,f,g]}[a,b,c,d,e,f,g,t].forEach((v,i)=>h[i]=(h[i]+v)|0)}return h.map(x=>(x>>>0).toString(16).padStart(8,"0")).join("");
}

function independentGuard(G,cert){
 // weighted parity DSU, different from BFS normalizer
 const p=4*G.types.length, parent=Int32Array.from({length:p},(_,i)=>i), parity=new Uint8Array(p);let unions=0,tableChecks=0,lookups=0;
 function find(a){if(parent[a]===a)return[a,0];let [r,s]=find(parent[a]);parity[a]^=s;parent[a]=r;return[r,parity[a]]}
 function link(a,b,c){let [ra,sa]=find(a),[rb,sb]=find(b);unions++;if(ra===rb){if((sa^sb)!==c)throw Error("parity");return}if(ra>rb){parent[ra]=rb;parity[ra]=sa^sb^c}else{parent[rb]=ra;parity[rb]=sa^sb^c}}
 for(let i=0;i<G.types.length;i++)if(G.types[i]==="E")for(let j=1;j<4;j++)link(4*i,4*i+j,0);for(let [a,b,s] of G.edges)link(a,b,s);
 let physical=new Map(),live=new Map(),id=0;
 for(let i=0;i<G.types.length;i++)if(G.types[i]==="B"){let f=[0,1,2,3].map(j=>find(4*i+j)),sc=[...new Set(f.map(a=>a[0]))].sort((a,b)=>a-b),vals=[];for(let w=0;w<2**sc.length;w++){let z=0;for(let [v,b] of f){z+=(Math.floor(w/2**sc.indexOf(v))%2)^b;tableChecks++}vals.push(z===2?0:1)}let key=sc.join()+":"+vals.join("");if(physical.has(key))physical.get(key).push(i);else{physical.set(key,[i]);live.set(id++,{sc,vals})}}
 let total=0;
 function step(t,exact=true){let fs=t.parents.map(i=>live.get(i));if(!fs.length||fs.some(f=>!f||!f.sc.includes(t.v))||new Set(t.parents).size!==fs.length||live.has(t.id))throw Error("parent");if(exact&&[...live.values()].filter(f=>f.sc.includes(t.v)).length!==fs.length)throw Error("split");let sc=[...new Set(fs.flatMap(f=>f.sc))].filter(v=>v!==t.v).sort((a,b)=>a-b);if(sc.join()!==t.sc.join())throw Error("scope");
 let vals=[];for(let w=0;w<2**sc.length;w++){let assign=new Map(sc.map((v,j)=>[v,Math.floor(w/2**j)%2])),c=[0,0];for(let b of [0,1]){assign.set(t.v,b);for(let f of fs){let j=0;for(let k=0;k<f.sc.length;k++)j+=assign.get(f.sc[k])*2**k;c[b]+=f.vals[j];lookups++}}vals.push(Math.min(c[0],c[1]))}for(let i of t.parents)live.delete(i);if(sc.length)live.set(t.id,{sc,vals});else total+=vals[0]}
 for(let t of cert.prefix)step(t);
 let gauge=cert.gauge;for(let [i,f] of live){ // global complement invariance must hold for each factor before gauge
 for(let w=0;w<f.vals.length;w++)if(f.vals[w]!==f.vals[f.vals.length-1-w])throw Error("noninvariant");
 if(!f.sc.includes(gauge))continue;let sc=f.sc.filter(v=>v!==gauge),vals=[];for(let w=0;w<2**sc.length;w++){let j=0;for(let k=0;k<f.sc.length;k++)if(f.sc[k]!==gauge)j+=2**k*(Math.floor(w/2**sc.indexOf(f.sc[k]))%2);vals.push(f.vals[j]);lookups++}if(sc.length)live.set(i,{sc,vals});else{live.delete(i);total+=vals[0]}}
 for(let [i,f] of live){let g=cert.extraGuard,sc=f.sc.filter(v=>!(v in g)),vals=[];for(let w=0;w<2**sc.length;w++){let j=0;for(let k=0;k<f.sc.length;k++){let v=f.sc[k];j+=2**k*(v in g?g[v]:Math.floor(w/2**sc.indexOf(v))%2)}vals.push(f.vals[j]);lookups++}if(sc.length)live.set(i,{sc,vals});else{live.delete(i);total+=vals[0]}}
 for(let t of cert.terminal)step(t,false);
 if(total!==cert.lowerBound||total<=0)throw Error("terminal");
 return{total,unions,tableChecks,lookups,uniqueOwners:physical.size,remaining:live.size,physicalB:[...physical.values()].reduce((a,x)=>a+x.length,0)};
}

function cnfTree(I){let F=I.dimacs.trim().split("\n").slice(1).map(s=>s.split(/\s+/).map(Number).slice(0,-1));let nodes=0,reads=0;function rec(x){nodes++;while(true){let change=false;for(let j=0;j<F.length;j++){let c=F[j],sat=false,un=[];for(let l of c){reads++;let k=Math.abs(l);if(!(k in x))un.push(l);else if(x[k]===Number(l>0))sat=true}if(sat)continue;if(!un.length)return{conflict:j+1};if(un.length===1){let l=un[0];x[Math.abs(l)]=Number(l>0);change=true}}if(!change)break}let score=new Map();for(let c of F){if(c.some(l=>x[Math.abs(l)]===Number(l>0)))continue;for(let l of c)if(!(Math.abs(l) in x))score.set(Math.abs(l),(score.get(Math.abs(l))||0)+1)}if(!score.size)return{sat:x};let v=[...score].sort((a,b)=>b[1]-a[1]||a[0]-b[0])[0][0];return{v,arms:[rec({...x,[v]:0}),rec({...x,[v]:1})]}}let t=rec({});let replayNodes=0,replayReads=0;function replay(t,g){replayNodes++;let x={...g};while(true){let units=new Map(),bad=false;for(let c of F){let u=[],sat=false;for(let l of c){replayReads++;let k=Math.abs(l);if(!(k in x))u.push(l);else if(x[k]===Number(l>0))sat=true}if(sat)continue;if(!u.length){bad=true;break}if(u.length===1){let l=u[0],k=Math.abs(l),v=Number(l>0);if(units.has(k)&&units.get(k)!==v){bad=true;break}units.set(k,v)}}if(bad)return true;if(!units.size)break;for(let [k,v] of units)x[k]=v}if(!t.arms||t.v in g)return false; // replay uses guard rather than assuming producer forced state
 if(t.v in x)return replay(t.arms[x[t.v]],{...x});return replay(t.arms[0],{...x,[t.v]:0})&&replay(t.arms[1],{...x,[t.v]:1})}if(!replay(t,{}))throw Error("CNF proof");return{tree:t,nodes,reads,replayNodes,replayReads}}

module.exports={sha,independentGuard};
