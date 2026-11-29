// Node 18+. Replays pinned inputs; no compiler provenance used by the native chart.
const fs=require("node:fs"), crypto=require("node:crypto");
const digest=s=>crypto.createHash("sha256").update(s,"ascii").digest("hex");
const bit=i=>1n<<BigInt(i), top=x=>x.toString(2).length-1;
function parity(x){let a=0;while(x){x&=x-1n;a^=1}return a}
function chart(net,p){
 const native=p.native(net),vars=[...new Set(native.factors.flatMap(f=>f.vars))].sort((a,b)=>a-b),ix=new Map(vars.map((v,i)=>[v,i])),d=vars.length;
 const basis=new Map();let xorOps=0,localChecks=0;
 const lift=(f,w)=>f.vars.reduce((a,v,i)=>a^(((w>>i)&1)?bit(ix.get(v)):0n),0n);
 function reduce(x,b=0){for(const [j,row] of basis)if(x&bit(j)){x^=row.x;b^=row.b;xorOps++}return [x,b]}
 function admit(x,b){[x,b]=reduce(x,b);if(!x){if(b)throw Error("affine contradiction");return}basis.set(top(x),{x,b});}
 for(const f of native.factors){if(!f.rows.length)throw Error("empty factor");for(let mask=1;mask<2**f.vars.length;mask++){let b=parity(BigInt(mask&f.rows[0]));if(f.rows.every(w=>{localChecks++;return parity(BigInt(mask&w))===b}))admit(lift(f,mask),b)}}
 // Build exact hard ORs on differences under the checked affine shadow.
 const C=[];let localIdentity=0;
 for(let w=0;w<16;w++){let a=[0,1,2,3].map(j=>(w>>j)&1);if((a.reduce((s,x)=>s+x,0)===2)!==((a[0]^a[1]^a[2]^a[3])===0&&Boolean((a[0]^a[1])||(a[0]^a[2]))))throw Error("B4 identity");localIdentity++}
 for(let v=0;v<net.types.length;v++)if(net.types[v]==="B"){let t=[0,1,2,3].map(j=>native.find(4*v+j)),chars=[];for(let j of [1,2,3]){let [a,s]=t[0],[b,q]=t[j];chars.push(reduce(bit(ix.get(a))^bit(ix.get(b)),s^q));}
 if((chars[0][0]^chars[1][0]^chars[2][0])!==0n||(chars[0][1]^chars[1][1]^chars[2][1])!==0)throw Error("unchecked parity");C.push({owner:v,lits:chars.slice(0,2)})}
 return {C,d,vars,basis,rank:basis.size,xorOps,localChecks,localIdentity,native}
}
function linearGlue(C,d,capWidth=12,capPairs=1000000){
 // Exact factor tree with original character masks; metric is rank of span intersection.
 // Each node stores a basis for its owned character span. No semantic oracle.
 let work={xor:0,rankCalls:0,pairs:0,leafWords:0,project:0,peakRows:0,totalRows:0,maxWidth:0,nodes:0};
 function basis(xs){work.rankCalls++;const m=new Map();for(let x of xs){while(x){let j=top(x);if(m.has(j)){x^=m.get(j);work.xor++}else{m.set(j,x);break}}}return [...m.values()]}
 // Intersection using tagged elimination on V after U; dependent V rows generate intersection witnesses.
 function inter(U,V){const m=new Map(),out=[];function insert(x,y,emit){while(x){let j=top(x);if(m.has(j)){let r=m.get(j);x^=r[0];y^=r[1];work.xor+=2}else{m.set(j,[x,y]);return}}if(emit&&y)out.push(y)}
 for(let u of U)insert(u,0n,false);for(let v of V)insert(v,v,true);return basis(out)}
 function coords(x,U){let mask=0n;const m=new Map(U.map((u,i)=>[top(u),[u,i]]));while(x){let r=m.get(top(x));if(!r)throw Error("not in span");x^=r[0];mask^=bit(r[1]);work.xor++}return mask}
 function evalMask(m,w){work.project++;return parity(m&BigInt(w))}
 // Components of the literal-character graph; all constraints with shared exact mask assigned to one leaf.
 let p=Array.from({length:C.length},(_,i)=>i),find=i=>{while(p[i]!==i)i=p[i];return i},seen=new Map();
 C.forEach((c,i)=>c.lits.forEach(([x])=>{if(x===0n)return;if(seen.has(x)){let a=find(i),b=find(seen.get(x));if(a!==b)p[a]=b}else seen.set(x,i)}));
 let groups=new Map();C.forEach((c,i)=>{let k=find(i);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(c)});
 let leaves=[...groups.values()].map(cs=>({cs,U:basis(cs.flatMap(c=>c.lits.map(l=>l[0])))}));
 if(!leaves.length)return {status:"SAT",work,components:0};
 function make(a,b){return {a,b,U:basis([...a.U,...b.U])}}
 function tree(xs){if(xs.length===1)return xs[0];let k=Math.floor(xs.length/2);return make(tree(xs.slice(0,k)),tree(xs.slice(k)))}
 let root=tree(leaves);
 function cuts(n,O){work.nodes++;n.B=inter(n.U,O);work.maxWidth=Math.max(work.maxWidth,n.B.length);if(n.a){n.I=inter(n.a.U,n.b.U);cuts(n.a,basis([...O,...n.b.U]));cuts(n.b,basis([...O,...n.a.U]))}}
 cuts(root,[]);
 let maxLeaf=Math.max(...leaves.map(x=>x.U.length)),rank=root.U.length,chars=new Set(C.flatMap(c=>c.lits.map(l=>l[0])).filter(x=>x!==0n)).size;
 const base={components:leaves.length,maxLeafRank:maxLeaf,rank,characters:chars,syndrome:chars-rank,work};
 if(work.maxWidth>capWidth||maxLeaf>capWidth)return {...base,status:"UNKNOWN",reason:"width cap"};
 // Each table maps a boundary word to a local witness or two child states.
 // Any linear functional on the union span extends to the ambient vector space.
 function solve(n){if(!n.a){let tab=new Map();let tests=n.cs.map(c=>c.lits.map(([x,s])=>[coords(x,n.U),s])),bc=n.B.map(x=>coords(x,n.U));
 for(let w=0;w<2**n.U.length;w++){work.leafWords++;if(tests.every(ls=>ls.some(([x,s])=>evalMask(x,w)^s))){let b=bc.reduce((z,m,i)=>z+evalMask(m,w)*2**i,0);if(!tab.has(b))tab.set(b,w)}}n.tab=tab}
 else{solve(n.a);solve(n.b);let A=n.a.B,B=n.b.B,ia=n.I.map(x=>coords(x,A)),ib=n.I.map(x=>coords(x,B)),ab=basis([...A,...B]);let expr=n.B.map(x=>coords(x,ab));
 // each union basis row decomposed in the two child bases using tagged Gaussian elimination
 function decomp(x){let m=new Map();for(let i=0;i<A.length+B.length;i++){let y=(i<A.length?A[i]:B[i-A.length]),t=bit(i);while(y){let j=top(y);if(m.has(j)){let r=m.get(j);y^=r[0];t^=r[1];work.xor+=2}else{m.set(j,[y,t]);break}}}let t=0n;while(x){let r=m.get(top(x));if(!r)throw Error("parent seam outside child seams");x^=r[0];t^=r[1];work.xor+=2}return t}
 let ex=n.B.map(decomp),tab=new Map();
 for(let [a] of n.a.tab)for(let [b] of n.b.tab){if(++work.pairs>capPairs)throw Error("pair cap");if(!ia.every((x,i)=>evalMask(x,a)===evalMask(ib[i],b)))continue;let z=BigInt(a)|(BigInt(b)<<BigInt(A.length));let w=ex.reduce((t,x,i)=>t+evalMask(x,z)*2**i,0);if(!tab.has(w))tab.set(w,[a,b])}n.tab=tab}
 work.peakRows=Math.max(work.peakRows,n.tab.size);work.totalRows+=n.tab.size;}
 try{solve(root)}catch(e){if(e.message==="pair cap")return {...base,status:"UNKNOWN",reason:"pair cap"};throw e}
 if(!root.tab.size)return {...base,status:"UNSAT"};
 let equations=[];function recover(n,b){let x=n.tab.get(b);if(!n.a){n.U.forEach((m,i)=>equations.push([m,(x>>i)&1]));return}recover(n.a,x[0]);recover(n.b,x[1])}recover(root,0);
 let m=new Map();for(let [x,b] of equations){while(x){let j=top(x);if(m.has(j)){let r=m.get(j);x^=r[0];b^=r[1];work.xor++}else{m.set(j,[x,b]);break}}if(!x&&b)throw Error("reconstruction contradiction")}
 let word=0n;for(let j of [...m.keys()].sort((a,b)=>a-b)){let [x,b]=m.get(j);if(parity(x&word)^b)word|=bit(j)}
 if(!C.every(c=>c.lits.some(([x,s])=>parity(x&word)^s)))throw Error("witness failure");
 return {...base,status:"SAT",witness:word.toString(16)}
}
function family(n,twist){ // independent literal graph blocks, shared parity syndrome; dense invertible original chart
 const d=3*n+1, q=Array.from({length:d},(_,i)=>(1n<<BigInt(i+1))-1n);
 // x_i and x_(i+1) are seam vars; u_i private. a=x_i+u_i, b=x_(i+1)+u_i.
 // enforce a XOR b=1 (two ORs) except final twist; one extra nonlinear OR with fresh private v_i.
 let C=[];for(let i=0;i<n;i++){let a=q[i]^q[n+i],b=q[(i+1)%n]^q[n+i],v=q[2*n+i];let t=i===n-1?twist:1;C.push({owner:3*i,lits:[[a,0],[b,0]]},{owner:3*i+1,lits:[[a,t],[b,1]]}); // t=1 -> XOR; t=0 -> forces a=1, not equality; replace below
 C[C.length-2].lits=t?[[a,0],[b,0]]:[[a,0],[b,1]];C[C.length-1].lits=t?[[a,1],[b,1]]:[[a,1],[b,0]];
 C.push({owner:3*i+2,lits:[[a,0],[v,0]]});}
 return {C,d}
}
module.exports={chart,linearGlue,family,parity};
if(require.main===module){
 const [corpusPath,compilerPath,registryPath,pilotPath]=process.argv.slice(2),P=require(require("node:path").resolve(pilotPath)),s=fs.readFileSync(compilerPath,"utf8"),compile=new Function(s.slice(s.indexOf("function compile"),s.indexOf("function auditLocal"))+";return compile")(),R=JSON.parse(fs.readFileSync(registryPath)),B=JSON.parse(fs.readFileSync(corpusPath));let out=[];
 for(const id of ["JOINT-24","RANDOM-3CNF-40","SAT-CONTROL"]){let x=id==="SAT-CONTROL"?{nvars:3,dimacs:"p cnf 3 2\n1 2 3 0\n-1 -2 3 0\n"}:B.instances.find(x=>x.id===id),net=compile(x).network,bytes=JSON.stringify(net)+"\n",hash=digest(bytes),N=bytes.length*8,r=R.instances.find(r=>r.alias==="EB-"+id);if(r&&(r.sha256!==hash||r.N_bits!==N||r.source_cnf.sha256!==digest(x.dimacs)||r.source_cnf.N_bits!==x.dimacs.length*8))throw Error("auth");let ch=chart(net,P),g=linearGlue(ch.C,ch.d);out.push({id,hash,N,chart:{rank:ch.rank,d:ch.d,xorOps:ch.xorOps,localChecks:ch.localChecks},glue:g});}
 for(let n of [4,8,16,32,64,128])for(let t of [0,1]){let f=family(n,t),g=linearGlue(f.C,f.d);if(g.status!==(t?"SAT":"UNSAT"))throw Error("family label");out.push({n,t,glue:g})}console.log(JSON.stringify(out,null,2));
}
