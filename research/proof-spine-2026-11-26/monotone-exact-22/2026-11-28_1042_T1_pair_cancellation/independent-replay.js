
function replay(G,R,clauses,guard,omit=-1){
 const P=G.types.length*4,adj=Array.from({length:P},()=>[]),r=Array(P).fill(-1),s=Array(P).fill(0);
 function add(a,b,s){adj[a].push([b,s]);adj[b].push([a,s])}for(const [a,b,s] of G.edges)add(a,b,s);for(let i=0;i<G.types.length;i++)if(G.types[i]==="E")for(let j=1;j<4;j++)add(4*i,4*i+j,0);
 for(let a=0;a<P;a++)if(r[a]<0){r[a]=a;let Q=[a];for(let u of Q)for(let [v,t] of adj[u]){if(r[v]<0){r[v]=a;s[v]=s[u]^t;Q.push(v)}else if(s[v]!== (s[u]^t))throw Error("transport")}}
 const F=R.results.map(T=>({v:T.B,a:T.W})),seen=new Set();
 // Add raw owner rows, since learned clauses may involve a retained low carrier on a different chart.
 for(let i=0;i<G.types.length;i++)if(G.types[i]==="B"){let p=Array.from({length:4},(_,j)=>4*i+j),v=[...new Set(p.map(j=>r[j]))].sort((a,b)=>a-b),a=[];for(let w=0;w<2**v.length;w++)if(p.reduce((t,j)=>t+(((w>>v.indexOf(r[j]))&1)^s[j]),0)===2)a.push(w);let key=JSON.stringify([v,a]);if(!seen.has(key)){seen.add(key);F.push({v,a})}}
 if(F.some(f=>f.a.some(w=>!f.a.includes(w^((1<<f.v.length)-1)))))throw Error("not complement");
 const decode=l=>[r[Math.abs(l)-1],Number(l>0)^s[Math.abs(l)-1]],gp=[[r[guard],s[guard]]];
 let visits=0,accepted=[],rejected=[],terminal=null;
 function propagate(pins){let A=new Map();for(let [v,b] of pins){if(A.has(v)&&A.get(v)!==b)return null;A.set(v,b)}
 for(;;){let change=false;for(let i=F.length-1;i>=0;i--){let T=F[i],W=[];for(let w of T.a){visits++;if(visits>3000000)throw Error("CAP");if(T.v.every((v,j)=>!A.has(v)||A.get(v)===(w>>j&1)))W.push(w)}if(!W.length)return null;for(let j=0;j<T.v.length;j++)if(!A.has(T.v[j])&&W.every(w=>(w>>j&1)===(W[0]>>j&1))){A.set(T.v[j],W[0]>>j&1);change=true}}if(!change)return A}}
 function checkBinary(){const A=new Map(),vars=new Set();for(const T of F)if(T.v.length<=2){for(let v of T.v)vars.add(v);for(let w=0;w<2**T.v.length;w++)if(!T.a.includes(w)){let lits=T.v.map((v,j)=>2*v+(w>>j&1));if(!lits.length)return true;if(lits.length===1)lits.push(lits[0]);for(let [u,v] of [[lits[0],lits[1]^1],[lits[1],lits[0]^1]]){if(!A.has(u))A.set(u,[]);A.get(u).push(v)}}}for(let [v,b] of gp){vars.add(v);let u=2*v+(b^1);if(!A.has(u))A.set(u,[]);A.get(u).push(u^1)}
 function reach(a,b){let S=new Set([a]),Q=[a];for(let x of Q)for(let y of A.get(x)||[]){if(y===b)return true;if(!S.has(y)){S.add(y);Q.push(y)}}return false}for(let v of vars)if(reach(2*v,2*v+1)&&reach(2*v+1,2*v))return true;return false}
 for(let i=0;i<clauses.length;i++){if(i===omit)continue;let C=clauses[i],L=C.map(decode);
 if(propagate([...gp,...C.map(x=>decode(-x))])!==null){rejected.push(i+1);continue}
 let v=[...new Set(L.map(a=>a[0]))].sort((a,b)=>a-b),a=[];for(let w=0;w<2**v.length;w++)if(L.some(([x,b])=>(w>>v.indexOf(x)&1)===b))a.push(w);F.push({v,a});accepted.push(i+1);
 if(checkBinary()||propagate(gp)===null){terminal=i+1;break}}
 return {accepted,rejected,terminal,visits,rawAndRegionalFactors:F.length-accepted.length,guardPort:guard}
}

module.exports=replay;
