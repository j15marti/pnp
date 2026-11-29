// Node: node sparse-character.js compiler.js corpus.json registry.json
const fs=require("node:fs");
const compiler=fs.readFileSync(process.argv[2],"utf8");
const compile=new Function(compiler.slice(compiler.indexOf("function compile("),compiler.indexOf("function auditLocal"))+";return compile")();
function sha(s){let H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19],K=[];for(let p=2;K.length<64;p++){let ok=true;for(let d=2;d*d<=p;d++)if(p%d===0){ok=false;break}if(ok)K.push((Math.cbrt(p)%1*4294967296)>>>0)}let len=s.length,sz=Math.ceil((len+9)/64)*64,b=new Uint8Array(sz);for(let i=0;i<len;i++)b[i]=s.charCodeAt(i);b[len]=128;let dv=new DataView(b.buffer);dv.setUint32(sz-4,len*8);dv.setUint32(sz-8,Math.floor(len*8/4294967296));let w=new Uint32Array(64),R=(x,k)=>(x>>>k)|(x<<(32-k));for(let j=0;j<sz;j+=64){for(let i=0;i<16;i++)w[i]=dv.getUint32(j+4*i);for(let i=16;i<64;i++){let x=w[i-15],y=w[i-2];w[i]=w[i-16]+(R(x,7)^R(x,18)^(x>>>3))+w[i-7]+(R(y,17)^R(y,19)^(y>>>10))}let [a,c,d,e,g,h,i,k]=H;for(let t=0;t<64;t++){let t1=(k+(R(g,6)^R(g,11)^R(g,25))+((g&h)^(~g&i))+K[t]+w[t])|0,t2=((R(a,2)^R(a,13)^R(a,22))+((a&c)^(a&d)^(c&d)))|0;k=i;i=h;h=g;g=(e+t1)|0;e=d;d=c;c=a;a=(t1+t2)|0}H=H.map((x,j)=>(x+[a,c,d,e,g,h,i,k][j])>>>0)}return H.map(x=>x.toString(16).padStart(8,"0")).join("")}
function run(net){
 const n=net.types.length*4,adj=Array.from({length:n},()=>[]);let ops=0;
 for(const [a,b,s] of net.edges){adj[a].push([b,s]);adj[b].push([a,s]);ops+=2}
 for(let v=0;v<net.types.length;v++)if(net.types[v]==="E")for(let j=1;j<4;j++){adj[4*v].push([4*v+j,0]);adj[4*v+j].push([4*v,0]);ops+=2}
 const comp=new Int32Array(n).fill(-1),sgn=new Uint8Array(n),roots=[];let inconsistent=false;
 for(let i=0;i<n;i++)if(comp[i]<0){let r=roots.length;roots.push(i);comp[i]=r;const stack=[i];while(stack.length){let a=stack.pop();for(const[b,s]of adj[a]){ops++;if(comp[b]<0){comp[b]=r;sgn[b]=sgn[a]^s;stack.push(b)}else if(sgn[b]!== (sgn[a]^s))inconsistent=true}}}
 if(inconsistent)return {result:"UNSAT",type:"signed cycle",ops};
 const r=roots.length,seen=new Set(),rows=[];for(let v=0;v<net.types.length;v++)if(net.types[v]==="B"){let a=Array.from({length:4},(_,j)=>[comp[4*v+j],sgn[4*v+j]]).sort((x,y)=>x[0]-y[0]||x[1]-y[1]),key=JSON.stringify(a);if(!seen.has(key)){seen.add(key);rows.push({a,v})}}
 const bit=x=>1n<<BigInt(x),par=new Map();let xorOps=0;
 function reduce(m,c){for(const [p,[a,b]]of par){if(m&bit(p)){m^=a;c^=b;xorOps++}}return [m,c]}
 function add(m,c){[m,c]=reduce(m,c);if(!m)return c?-1:0;let p=m.toString(2).length-1;par.set(p,[m,c]);return 1}
 // parity row and exact local affine hull, including repeated carriers
 let tests=0,localForced=0;
 for(const {a}of rows){let u=[...new Set(a.map(x=>x[0]))],ok=[];for(let w=0;w<2**u.length;w++){tests++;if(a.reduce((s,[j,b])=>s+(((w>>u.indexOf(j))&1)^b),0)===2)ok.push(w)}if(!ok.length)return {result:"UNSAT",type:"empty balance support",ops};for(let m=1;m<2**u.length;m++){let parity=x=>{let z=0;while(x){z^=1;x&=x-1}return z},c=parity(m&ok[0]);if(ok.every(w=>parity(w&m)===c)){let mask=0n;for(let j=0;j<u.length;j++)if(m>>j&1)mask^=bit(u[j]);let a=add(mask,c);if(a<0)return {result:"UNSAT",type:"GF2 local hull",ops};localForced+=a}}}
 // insertion order reduction is valid because prior pivot bits are eliminated at insertion
 const initialRank=par.size, masks=roots.map((_,i)=>reduce(bit(i),0));
 // source rows and local star products in original pair vocabulary; quotient by parity.
 const metadata=[],lookup=new Map(rows.map(x=>[x.a,x.v]));const rawPairs=new Set(),columns=new Set(),eq=[],mod=x=>(x%3+3)%3;
 function row(a,mult){metadata.push([lookup.get(a),mult===0n?null:roots[mult.toString(2).length-1]]);let M=new Map();for(const [i,s]of a){let [m,c]=reduce(bit(i)^mult,s);let v=mod((M.get(m)||0)+(c?2:1));if(v)M.set(m,v);else M.delete(m)}for(let m of M.keys())if(m)columns.add(m);eq.push(M)}
 for(const {a} of rows){row(a,0n);for(const [j]of a){for(const [i]of a)rawPairs.add((bit(i)^bit(j)).toString());row(a,bit(j))}}
 const oldCols=new Set(columns),baseCount=eq.length;let pairChecks=0,extraRows=0,sharedPairs=0;
 const U=rows.map(x=>new Set(x.a.map(y=>y[0]))),done=new Set();
 for(let i=0;i<rows.length;i++)for(let j=i+1;j<rows.length;j++){pairChecks++;let k=[...U[i]].filter(x=>U[j].has(x)).length;if(k<2)continue;sharedPairs++;
 for(const [p,q]of [[i,j],[j,i]])for(const x of U[q])if(!U[p].has(x)){let key=p+":"+x;if(done.has(key))continue;done.add(key);row(rows[p].a,bit(x));extraRows++}}
 // Independent fresh-first elimination with explicit source-row weights.
 const B=new Map(),projected=[];let projectedBaseRank=0,projectedOps=0,proof=null;
 const plus=(A,C,f)=>{for(let [m,v]of C){projectedOps++;let u=mod((A.get(m)||0)+f*v);if(u)A.set(m,u);else A.delete(m)}};
 const pivot=M=>{let p=null;for(let m of M.keys())if(m&&(p===null||(!oldCols.has(m)&&oldCols.has(p))||oldCols.has(m)===oldCols.has(p)&&m>p))p=m;return p};
 for(let i=0;i<eq.length;i++){let M=new Map(eq[i]),W=new Map([[i,1]]);
 while(true){let p=pivot(M);if(p===null)break;let q=B.get(p);if(q){let f=3-M.get(p);plus(M,q.M,f);plus(W,q.W,f);continue}
 if(M.get(p)===2){for(let [m,v]of M)M.set(m,mod(v*2));for(let [m,v]of W)W.set(m,mod(v*2))}
 B.set(p,{M,W});if(oldCols.has(p)){if(i<baseCount)projectedBaseRank++;else if(!proof){let check=new Map();for(let [j,w]of W)plus(check,eq[j],w);if(check.size!==M.size||[...M].some(([m,c])=>check.get(m)!==c))throw Error("combination");proof={weights:[...W].map(([j,w])=>({row:j,physicalBVertex:metadata[j][0],multiplierRootPort:metadata[j][1],coefficient:w})),row:[...M].map(([m,c])=>({mask:m.toString(16),coefficient:c})),affectedRoots:[...new Set([...M.keys()].flatMap(m=>roots.filter((_,j)=>Boolean(m&bit(j)))))],rootIDs:roots,parityBasis:[...par].map(([p,[m,c]])=>[p,m.toString(16),c])};}projected.push(p)}break
 }} 
 const basis=new Map();let coeffOps=0,zero=false;function lead(M){let p=null;for(let m of M.keys())if(m&&(p===null||m>p))p=m;return p}
 for(let M of eq){M=new Map(M);while(true){let p=lead(M);if(p===null){if(M.get(0n))zero=true;break}let B=basis.get(p);if(!B){if(M.get(p)===2)for(let [m,v]of M)M.set(m,mod(2*v));basis.set(p,M);break}let f=M.get(p);for(let [m,v]of B){coeffOps++;let u=mod((M.get(m)||0)-f*v);if(u)M.set(m,u);else M.delete(m)}}}
 // fully reduce back-substitution, capped at sparse basis only
 let piv=[...basis.keys()].sort((a,b)=>a<b?-1:a>b?1:0);for(let p of piv){let B=basis.get(p);for(let q of piv)if(q>p){let M=basis.get(q),f=M.get(p);if(f)for(let [m,v]of B){coeffOps++;let u=mod((M.get(m)||0)-f*v);if(u)M.set(m,u);else M.delete(m)}}}
 // find exact affine implications of small GF3 rows, replay local truth tables.
 let narrow=0,derived=0,empty=0;const before=par.size;for(let M of [...eq,...basis.values()]){let a=[...M].filter(([m])=>m!==0n);if(a.length>4)continue;narrow++;let ok=[];for(let w=0;w<2**a.length;w++){tests++;if(mod((M.get(0n)||0)+a.reduce((z,[m,c],j)=>z+c*((w>>j&1)?-1:1),0))===0)ok.push(w)}if(!ok.length){empty++;continue}let parity=x=>{let z=0;while(x){z^=1;x&=x-1}return z};for(let s=1;s<2**a.length;s++){let b=parity(s&ok[0]);if(ok.every(w=>parity(w&s)===b)){let m=0n;for(let j=0;j<a.length;j++)if(s>>j&1)m^=a[j][0];let z=add(m,b);if(z<0)empty++;else derived+=z}}}
 // Exact relational projection and branch; source-only, no use of provenance
 const relations=rows.map(({a,v})=>{let u=[...new Set(a.map(x=>x[0]))].sort((a,b)=>a-b),S=[];for(let w=0;w<2**u.length;w++)if(a.reduce((z,[j,s])=>z+(((w>>u.indexOf(j))&1)^s),0)===2)S.push(w);return {u,S,v}});
 let R=relations.slice(),projectionTests=0,eliminated=0,trace=[];const get=(w,u,j)=>(w>>u.indexOf(j))&1;
 for(let step=0;step<r;step++){let inc=Array.from({length:r},()=>[]);R.forEach((a,i)=>a.u.forEach(j=>inc[j].push(i)));let pick=-1,scope;for(let j=0;j<r;j++)if(inc[j].length&&inc[j].length<=2){let U=[...new Set(inc[j].flatMap(i=>R[i].u))].filter(k=>k!==j).sort((a,b)=>a-b);if(U.length<=8&&(pick<0||U.length<scope.length)){pick=j;scope=U}}if(pick<0)break;let parents=inc[pick].map(i=>R[i]),S=[],lift=[];for(let w=0;w<2**scope.length;w++){for(let b=0;b<2;b++){projectionTests++;if(parents.every(P=>P.S.includes(P.u.reduce((z,j,k)=>z|((j===pick?b:get(w,scope,j))<<k),0)))){S.push(w);lift.push(b);break}}}trace.push({pick,scope,S,lift});R=R.filter((_,i)=>!inc[pick].includes(i));if(S.length!==2**scope.length)R.push({u:scope,S});eliminated++}
 let visits=0,nodes=0,limit=20000;
 function search(A){if(++nodes>limit)return {status:"UNKNOWN"};let change=true;while(change){change=false;for(let P of R){let W=P.S.filter(w=>{visits++;return P.u.every((j,k)=>A[j]<0||A[j]===(w>>k&1))});if(!W.length)return {status:"UNSAT"};for(let k=0;k<P.u.length;k++){let j=P.u[k],b=W[0]>>k&1;if(A[j]<0&&W.every(w=>(w>>k&1)===b)){A[j]=b;change=true}}}}let counts=new Map();for(let P of R)for(let j of P.u)if(A[j]<0)counts.set(j,(counts.get(j)||0)+1);if(!counts.size)return {status:"SAT",A};let j=[...counts].sort((a,b)=>b[1]-a[1]||a[0]-b[0])[0][0];let B=A.slice();B[j]=0;let x=search(B);if(x.status!=="UNSAT")return x;B=A.slice();B[j]=1;return search(B)}
 let result=search(new Int8Array(r).fill(-1)),verified=null;if(result.status==="SAT"){let A=result.A;for(let i=trace.length-1;i>=0;i--){let t=trace[i],w=t.scope.reduce((z,j,k)=>z|((Math.max(0,A[j]))<<k),0);A[t.pick]=t.lift[t.S.indexOf(w)]}for(let j=0;j<r;j++)if(A[j]<0)A[j]=0;let value=p=>A[comp[p]]^sgn[p];verified=net.edges.every(([a,b,s])=>(value(a)^value(b))===s)&&net.types.every((t,v)=>{let a=[0,1,2,3].map(j=>value(4*v+j));return t==="E"?a.every(x=>x===a[0]):a.reduce((s,x)=>s+x,0)===2})}
 return {projectedBaseRank,projectedRank:projected.length,projectedOps,proof,pairChecks,extraRows,sharedPairs,result:result.status,verified,carriers:r,normalizedRows:rows.length,initialParityRank:initialRank,localForced,rawPairMasks:rawPairs.size,quotientCharacterColumns:columns.size,rowsGF3:eq.length,rankGF3:basis.size,GF3contradiction:zero,narrowRows:narrow,newGF2Rank:derived,localContradictions:empty,ops,xorOps,coeffOps,tests,eliminated,residualVariables:new Set(R.flatMap(x=>x.u)).size,residualRelations:R.length,projectionTests,nodes,visits,traceSHA:sha(JSON.stringify(trace)),rootMapSHA:sha(JSON.stringify(Array.from(comp))+JSON.stringify(Array.from(sgn)))};
}
const C=JSON.parse(fs.readFileSync(process.argv[3],"utf8")),R=JSON.parse(fs.readFileSync(process.argv[4],"utf8"));
for(const id of ["JOINT-24","RANDOM-3CNF-40"]){let i=C.instances.find(x=>x.id===id),e=R.instances.find(x=>x.alias==="EB-"+id),G=compile(i),s=JSON.stringify(G.network)+"\n";if(sha(s)!==e.sha256||s.length*8!==e.N_bits||sha(i.dimacs)!==e.source_cnf.sha256||sha(JSON.stringify(G.source_map)+"\n")!==e.source_map_sha256)throw Error("authentication mismatch");console.log(JSON.stringify({id:e.instance_id,N:e.N_bits,...run(G.network)}));}
for(const [id,dimacs,nvars]of [["SAT-control","p cnf 3 2\n1 2 3 0\n-1 -2 -3 0\n",3],["UNSAT-control","p cnf 1 2\n1 0\n-1 0\n",1]]){let G=compile({dimacs,nvars});console.log(JSON.stringify({id,...run(G.network)}));}
