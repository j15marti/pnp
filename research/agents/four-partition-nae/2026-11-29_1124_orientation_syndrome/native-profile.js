// Run: node native-profile.js <pinned compile.js> <pinned benchmarks.json>
const fs=require("node:fs"),crypto=require("node:crypto");
const sha=s=>crypto.createHash("sha256").update(s).digest("hex");
function profile(G){
 let n=G.types.length,P=4*n,par=Int32Array.from({length:P},(_,i)=>i),z=new Uint8Array(P),dsuSteps=0,unions=0;
 function find(x){let s=0;while(par[x]!==x){s^=z[x];x=par[x];dsuSteps++}return [x,s]}
 function union(a,b,s){let [r,u]=find(a),[q,v]=find(b);if(r===q){if((u^v)!==s)throw Error("parity conflict");return}par[r]=q;z[r]=u^v^s;unions++}
 for(let v=0;v<n;v++)if(G.types[v]==="E")for(let j=1;j<4;j++)union(4*v,4*v+j,0);
 for(let [a,b,s] of G.edges)union(a,b,s);
 let roots=new Map(),B=[];function port(p){let [r,s]=find(p);if(!roots.has(r))roots.set(r,roots.size);return [1n<<BigInt(roots.get(r)),s]}
 for(let v=0;v<n;v++)if(G.types[v]==="B")B.push([0,1,2,3].map(j=>port(4*v+j)));
 let piv=new Map(),H=[],xr=0,rankXors=0,projectXors=0;
 function reduce(row,aux,rhs){while(row){let p=row.toString(2).length-1;if(!piv.has(p)){piv.set(p,[row,aux,rhs]);return true}let [r,a,c]=piv.get(p);row^=r;aux^=a;rhs^=c;xr++}if(aux===0n&&rhs)throw Error("affine unsat");if(aux!==0n)H.push([aux,rhs]);return false}
 for(let pp of B)reduce(pp.reduce((r,p)=>r^p[0],0n),0n,pp.reduce((r,p)=>r^p[1],0));
 let parityRank=piv.size;
 function proj(row,rhs){for(let [p,[r,_,c]] of [...piv.entries()].sort((a,b)=>b[0]-a[0]))if((row>>BigInt(p))&1n){row^=r;rhs^=c;projectXors++}return [row,rhs]}
 let pairKeys=new Set(),rank2=0,constantTrue=0,constantFalse=0,unit=0;
 for(let pp of B){let a=proj(pp[0][0]^pp[1][0],pp[0][1]^pp[1][1]),b=proj(pp[0][0]^pp[2][0],pp[0][1]^pp[2][1]);let key=[a[0].toString(16)+":"+a[1],b[0].toString(16)+":"+b[1]].sort().join("|");pairKeys.add(key);
 if(a[0]&&b[0]&&a[0]!==b[0])rank2++;else if((!a[0]&&a[1])||(!b[0]&&b[1])||(a[0]===b[0]&&a[1]!==b[1]))constantTrue++;else if(!a[0]&&!b[0])constantFalse++;else unit++}
 for(let i=0;i<B.length;i++)for(let j=1;j<=2;j++){let a=B[i][0],b=B[i][j];reduce(a[0]^b[0],1n<<BigInt(2*i+j-1),a[1]^b[1])}
 let obsRank=piv.size-parityRank,cols=Array.from({length:B.length*2},()=>0n),incidence=0;
 for(let i=0;i<H.length;i++){let [r,c]=H[i];while(r){let p=r.toString(2).length-1;cols[p]|=1n<<BigInt(i);r^=1n<<BigInt(p);incidence++}}
 function insert(piv,v){while(v){let p=v.toString(2).length-1;if(!piv.has(p)){piv.set(p,v);return}v^=piv.get(p);rankXors++}}
 let prefix=[0],suffix=[0],p=new Map();for(let i=0;i<B.length;i++){insert(p,cols[2*i]);insert(p,cols[2*i+1]);prefix.push(p.size)}
 if(p.size!==H.length)throw Error("dependency rank");p=new Map();for(let i=B.length-1;i>=0;i--){insert(p,cols[2*i]);insert(p,cols[2*i+1]);suffix[i]=p.size}suffix[B.length]=0;
 let width=Math.max(...prefix.map((x,i)=>x+suffix[i]-H.length));
 let cp=Array.from({length:B.length},(_,i)=>i),owners=new Map();function root(i){while(cp[i]!==i)i=cp[i];return i}for(let i=0;i<B.length;i++){let q=cols[2*i]|cols[2*i+1];while(q){let j=q.toString(2).length-1;q^=1n<<BigInt(j);if(owners.has(j))cp[root(i)]=root(owners.get(j));else owners.set(j,i)}}
 let sizes=new Map();for(let i=0;i<B.length;i++){let j=root(i);sizes.set(j,(sizes.get(j)||0)+1)}
 return {B:B.length,roots:roots.size,parityRank,observations:cols.length,obsRank,dependencyRank:H.length,incidence,dsuSteps,unions,eliminationXors:xr,rankXors,projectXors,projectionPivotTests:2*B.length*parityRank,rank2,constantTrue,constantFalse,unit,uniqueProjectedPairs:pairKeys.size,sourceOrderTrellisWidth:width,midWidth:prefix[Math.floor(B.length/2)]+suffix[Math.floor(B.length/2)]-H.length,rowSupportComponents:sizes.size,largestComponent:Math.max(...sizes.values())}}
if(require.main===module){let c=fs.readFileSync(process.argv[2],"utf8"),compile=new Function(c.slice(c.indexOf("function compile("),c.indexOf("function auditLocal("))+"\nreturn compile;")(),corpus=JSON.parse(fs.readFileSync(process.argv[3],"utf8"));for(let id of ["JOINT-24","RANDOM-3CNF-40"]){let x=corpus.instances.find(y=>y.id===id),g=compile(x),s=JSON.stringify(g.network)+"\n";console.log(JSON.stringify({id,hash:sha(s),N:s.length*8,cnfHash:sha(x.dimacs),cnfN:x.dimacs.length*8,profile:profile(g.network)}))}}
