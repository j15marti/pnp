// node check-projected.js compiler.js corpus.json registry.json projected-certificate.json
const fs=require("node:fs");
const compiler=fs.readFileSync(process.argv[2],"utf8");
const compile=new Function(compiler.slice(compiler.indexOf("function compile("),compiler.indexOf("function auditLocal"))+";return compile")();
function sha(s){let H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19],K=[];for(let p=2;K.length<64;p++){let ok=true;for(let d=2;d*d<=p;d++)if(p%d===0){ok=false;break}if(ok)K.push((Math.cbrt(p)%1*4294967296)>>>0)}let len=s.length,sz=Math.ceil((len+9)/64)*64,b=new Uint8Array(sz);for(let i=0;i<len;i++)b[i]=s.charCodeAt(i);b[len]=128;let dv=new DataView(b.buffer);dv.setUint32(sz-4,len*8);dv.setUint32(sz-8,Math.floor(len*8/4294967296));let w=new Uint32Array(64),R=(x,k)=>(x>>>k)|(x<<(32-k));for(let j=0;j<sz;j+=64){for(let i=0;i<16;i++)w[i]=dv.getUint32(j+4*i);for(let i=16;i<64;i++){let x=w[i-15],y=w[i-2];w[i]=w[i-16]+(R(x,7)^R(x,18)^(x>>>3))+w[i-7]+(R(y,17)^R(y,19)^(y>>>10))}let [a,c,d,e,g,h,i,k]=H;for(let t=0;t<64;t++){let t1=(k+(R(g,6)^R(g,11)^R(g,25))+((g&h)^(~g&i))+K[t]+w[t])|0,t2=((R(a,2)^R(a,13)^R(a,22))+((a&c)^(a&d)^(c&d)))|0;k=i;i=h;h=g;g=(e+t1)|0;e=d;d=c;c=a;a=(t1+t2)|0}H=H.map((x,j)=>(x+[a,c,d,e,g,h,i,k][j])>>>0)}return H.map(x=>x.toString(16).padStart(8,"0")).join("")}
function verify(net,proof){
 let n=net.types.length*4,P=Int32Array.from({length:n},(_,i)=>i),S=new Uint8Array(n),size=new Int32Array(n).fill(1),findOps=0,xorOps=0,terms=0;
 function find(a){let s=0;while(P[a]!==a){s^=S[a];a=P[a];findOps++}return [a,s]}
 function merge(a,b,s){let [x,u]=find(a),[y,v]=find(b);if(x===y){if((u^v)!==s)throw Error("parity");return}if(size[x]<size[y])[x,y]=[y,x];P[y]=x;S[y]=u^v^s;size[x]+=size[y]}
 for(const[a,b,s]of net.edges)merge(a,b,s);
 for(let v=0;v<net.types.length;v++)if(net.types[v]==="E")for(let k=1;k<4;k++)merge(4*v,4*v+k,0);
 let roots=[],map=new Map(),ids=new Int32Array(n),signs=new Uint8Array(n);
 for(let p=0;p<n;p++){let [a,s]=find(p);if(!map.has(a)){map.set(a,[roots.length,s]);roots.push(p)}let [j,t]=map.get(a);ids[p]=j;signs[p]=s^t}
 if(JSON.stringify(roots)!==JSON.stringify(proof.rootIDs))throw Error("roots");
 let bit=j=>1n<<BigInt(j),r=roots.length,src=new Map();
 function reduceHigh(x,B){while(x){let i=x.toString(2).length-1;if(!B.has(i))break;x^=B.get(i);xorOps++}return x}
 // encode parity equations as augmented GF2 rows, RHS at bit zero; carrier bits shifted one.
 for(let v=0;v<net.types.length;v++)if(net.types[v]==="B"){let x=0n;for(let k=0;k<4;k++){x^=bit(ids[v*4+k]+1);x^=BigInt(signs[v*4+k])}x=reduceHigh(x,src);if(x)src.set(x.toString(2).length-1,x)}
 let basis=proof.parityBasis.map(([p,m,c])=>[p,BigInt("0x"+m),c]);
 for(const [p,m,c]of basis){if(reduceHigh((m<<1n)^BigInt(c),src)!==0n)throw Error("unproved parity parent");if(p!==m.toString(2).length-1)throw Error("pivot")}
 function reduce(m,s){for(const[p,a,b]of basis)if(m&bit(p)){m^=a;s^=b;xorOps++}return[m,s]}
 let result=new Map(),mod=x=>(x%3+3)%3;
 for(const w of proof.weights){let v=w.physicalBVertex;if(net.types[v]!=="B")throw Error("not B");let mult=0n;if(w.multiplierRootPort!==null){let j=roots.indexOf(w.multiplierRootPort);if(j<0)throw Error("multiplier");mult=bit(j)}
 for(let k=0;k<4;k++){terms++;let p=4*v+k,[m,s]=reduce(bit(ids[p])^mult,signs[p]),c=mod((result.get(m)||0)+w.coefficient*(s?-1:1));if(c)result.set(m,c);else result.delete(m)}}
 let expected=new Map(proof.row.map(x=>[BigInt("0x"+x.mask),x.coefficient]));if(expected.size!==result.size||[...expected].some(([m,c])=>result.get(m)!==c))throw Error("row mismatch");
 return {verified:true,findOps,xorOps,terms,parityParents:basis.length,sourceParityRank:src.size};
}
const C=JSON.parse(fs.readFileSync(process.argv[3],"utf8")),R=JSON.parse(fs.readFileSync(process.argv[4],"utf8")),D=JSON.parse(fs.readFileSync(process.argv[5],"utf8"));for(const id of ["JOINT-24","RANDOM-3CNF-40"]){let x=C.instances.find(x=>x.id===id),e=R.instances.find(x=>x.alias==="EB-"+id),G=compile(x),s=JSON.stringify(G.network)+"\n";if(sha(s)!==e.sha256||s.length*8!==e.N_bits||sha(x.dimacs)!==e.source_cnf.sha256||sha(JSON.stringify(G.source_map)+"\n")!==e.source_map_sha256)throw Error("auth");let a=D.find(z=>z.id===e.instance_id);if(sha(JSON.stringify(a.proof))!==a.certificateSHA)throw Error("proof hash");console.log(JSON.stringify({id,...verify(G.network,a.proof)}));}
