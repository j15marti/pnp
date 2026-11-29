function sha(s){
 const K=[],H=[];for(let n=2;K.length<64;n++){let p=true;for(let i=2;i*i<=n;i++)if(n%i===0){p=false;break}if(p){if(H.length<8)H.push((Math.sqrt(n)%1*2**32)>>>0);K.push((Math.cbrt(n)%1*2**32)>>>0)}}
 const len=s.length, size=Math.ceil((len+9)/64)*64, b=new Uint8Array(size);for(let i=0;i<len;i++){const c=s.charCodeAt(i);if(c>127)throw Error("nonascii");b[i]=c}b[len]=128;let z=BigInt(len)*8n;for(let i=0;i<8;i++){b[size-1-i]=Number(z&255n);z>>=8n}
 const rr=(x,n)=>(x>>>n)|(x<<(32-n));const w=new Uint32Array(64);
 for(let j=0;j<size;j+=64){for(let i=0;i<16;i++){const k=j+4*i;w[i]=(b[k]<<24)|(b[k+1]<<16)|(b[k+2]<<8)|b[k+3]}for(let i=16;i<64;i++){let x=w[i-15],y=w[i-2];w[i]=w[i-16]+(rr(x,7)^rr(x,18)^(x>>>3))+w[i-7]+(rr(y,17)^rr(y,19)^(y>>>10))}
 let [a,c,d,e,f,g,h,l]=H;for(let i=0;i<64;i++){let t=(l+(rr(f,6)^rr(f,11)^rr(f,25))+((f&g)^(~f&h))+K[i]+w[i])|0;let u=((rr(a,2)^rr(a,13)^rr(a,22))+((a&c)^(a&d)^(c&d)))|0;[a,c,d,e,f,g,h,l]=[(t+u)|0,a,c,d,(e+t)|0,f,g,h]}[a,c,d,e,f,g,h,l].forEach((v,i)=>H[i]=(H[i]+v)>>>0)}
 return H.map(x=>x.toString(16).padStart(8,"0")).join("")
}
 const bit=i=>1n<<BigInt(i), ix=x=>(x&-x).toString(2).length-1, parity=x=>{let p=0;while(x){p^=1;x&=x-1n}return p};
 function ge(){const rows=new Map();let ops=0;function reduce(x){let a=x;for(const [i,r] of rows){ops++;if(a&bit(i))a^=r}return a} // insertion order triangular with respect to earlier pivots
 function add(x,mask){x=reduce(x);let a=x&mask;if(!a)return x? -1:0;rows.set(ix(a),x);return 1}
 return {rows,reduce,add,get ops(){return ops}}}


function solve(n,pairs,g,k){
 const C=bit(n),M=C-1n;let nodes=0,scans=0,rankTests=0,branches=0,geChecks=0;
 const planes=new Map();
 for(const [a,b] of pairs){const u=a&M,v=b&M;if(!u||!v||u===v)throw Error("not closed rank2");const w=[u,v,u^v].sort((a,b)=>a<b?-1:a>b?1:0);planes.set(w.join(","),w)}
 function find(S){
   nodes++;let h=ge();for(const v of S)h.add(v,M);
   let miss=null;for(const p of planes.values()){scans++;let ok=false;for(const v of p){rankTests++;if(!h.reduce(v)){ok=true;break}}if(!ok){miss=p;break}}
   if(!miss)return S;if(S.length===k)return null;
   for(const v of miss){const t=find([...S,v]);if(t)return t}return null
 }
 const H=find([]);const stats=()=>({nodes,scans,rankTests,branches,geChecks,planes:planes.size});
 if(!H)return {decision:"UNKNOWN",nonmembership:"no hitting subspace of rank <= "+k,...stats()};
 for(let v=0;v<2**H.length;v++){
  branches++;let z=ge();for(const row of g.rows.values())z.add(row,M);
  for(let j=0;j<H.length;j++)if(z.add(H[j]^((v>>j&1)?C:0n),M)<0)throw Error("independent guard");
  let good=true;
  for(const [aa,bb] of pairs){
   let a=z.reduce(aa),b=z.reduce(bb),u=a&M,w=b&M;
   if(a===C||b===C||(u===w&&a!==b))continue;
   if(u&&w&&u!==w)throw Error("not affine after guard");
   let row=(!u?b:a)^C;
   if(z.add(row,M)<0){good=false;break}
  }
  geChecks+=z.ops;
  if(good){let word=0n;for(const [i,row] of [...z.rows].reverse())if(parity((row&M)&word)!==Number(Boolean(row&C)))word|=bit(i);
   if(pairs.some(([a,b])=>!(parity((a&M)&word)^Number(Boolean(a&C)))&&!(parity((b&M)&word)^Number(Boolean(b&C)))))throw Error("witness");
   for(const row of g.rows.values())if(parity((row&M)&word)!==Number(Boolean(row&C)))throw Error("parent");
   return {decision:"SAT",H:H.map(String),word:String(word),...stats()}
  }
 }
 return {decision:"UNSAT",H:H.map(String),...stats()}
}

 function native(G,k){const P=4*G.types.length,parent=new Int32Array(P),sg=new Uint8Array(P);for(let i=0;i<P;i++)parent[i]=i;let finds=0;
 function find(i){finds++;if(parent[i]===i)return [i,0];const [j,s]=find(parent[i]);sg[i]^=s;parent[i]=j;return [j,sg[i]]}
 function join(a,b,s){const [u,x]=find(a),[v,y]=find(b);if(u===v)return (x^y)===s;if(u<v){parent[v]=u;sg[v]=x^y^s}else{parent[u]=v;sg[u]=x^y^s}return true}
 for(const [a,b,s] of G.edges)if(!join(a,b,s))return {decision:"UNSAT",reason:"signed cycle"};
 for(let i=0;i<G.types.length;i++)if(G.types[i]==="E")for(let j=1;j<4;j++)if(!join(4*i,4*i+j,0))return {decision:"UNSAT",reason:"signed cycle"};
 const roots=new Map(),map=[];for(let i=0;i<P;i++){const [u,s]=find(i);if(!roots.has(u))roots.set(u,roots.size);map.push([roots.get(u),s])}
 const n=roots.size,C=bit(n),M=C-1n,expr=map.map(([i,s])=>bit(i)^(s?C:0n)),B=[];for(let i=0;i<G.types.length;i++)if(G.types[i]==="B")B.push(expr.slice(4*i,4*i+4));
 let g=ge(),forced=0,scans=0,localChecks=0;
 for(const b of B){if(g.add(b.reduce((a,b)=>a^b,0n),M)<0)return {decision:"UNSAT",reason:"balance parity",carriers:n,finds,geOps:g.ops}}
 let initial=g.rows.size;
 let pairs=[];for(;;){let changed=false;pairs=[];for(const b of B){scans++;let a=g.reduce(b[0]^b[1]),d=g.reduce(b[0]^b[2]);const u=a&M,v=d&M;
 // Independent truth table audit on the parity-even words: B iff these two observations are not both zero.
 for(let w=0;w<16;w++){if(parity(BigInt(w)))continue;localChecks++;let [p,q,r,s]=[0,1,2,3].map(i=>(w>>i)&1);if((p+q+r+s===2)!==Boolean((p^q)|(p^r)))throw Error("identity")}
 if(a===C||d===C||(u===v&&a!==d))continue;
 if(!u||!v||u===v){let t=(!u?d:a)^C;let r=g.add(t,M);if(r<0)return {decision:"UNSAT",reason:"affine unit closure",carriers:n,initialParityRank:initial,forced,finds,geOps:g.ops,scans,localChecks};if(r){forced++;changed=true}continue}
 pairs.push([a,d]);}if(!changed)break}

 const out={...solve(n,pairs,g,k),grouping:grouping(n,pairs)};
 if(out.decision==="SAT"){const word=BigInt(out.word),port=expr.map(x=>parity((x&M)&word)^Number(Boolean(x&C)));if(G.edges.some(([a,b,s])=>(port[a]^port[b])!==s))throw Error("edge lift");for(let i=0;i<G.types.length;i++){let t=port.slice(4*i,4*i+4).reduce((a,b)=>a+b,0);if(G.types[i]==="E"?(t!==0&&t!==4):t!==2)throw Error("vertex lift")}out.physicalWitnessChecked=true}
 return {...out,carriers:n,free:n-g.rows.size,initialParityRank:initial,forced,finds,geOps:g.ops,scansClosure:scans,localChecks}
}

function run(compile,corpus,registry,sha){
 if(sha("")!=="e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"||sha("abc")!=="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad")throw Error("sha");
 const roots=[];for(const id of ["JOINT-24","RANDOM-3CNF-40"]){const x=corpus.instances.find(a=>a.id===id),r=registry.instances.find(a=>a.alias==="EB-"+id),G=compile(x),s=JSON.stringify(G.network)+"\n",h=sha(s);if(h!==r.sha256||s.length*8!==r.N_bits||sha(x.dimacs)!==r.source_cnf.sha256)throw Error("auth "+id);
 roots.push({id:r.instance_id,short:r.short_id,N:r.N_bits,guard:"EMPTY",residual:"ROOT",sourceMapHash:sha(JSON.stringify(G.source_map)+"\n"),cnfHash:sha(x.dimacs),native:native(G.network,5)})}
 const abstract=[];for(const n of [8,16,32,64,128,256])for(const bad of [false,true]){
 const C=bit(n),g=ge(),pairs=[];for(let j=1;j<n;j++)pairs.push([1n,bit(j)]);
 // Forbad anchor zero requires each private bit 1; anchor one satisfies these.
 // Three further clauses on anchor and bit1 exclude the remaining three words in UNSAT arm.
 if(bad)pairs.push([1n,bit(1)^C],[1n^C,bit(1)],[1n^C,bit(1)^C]);
 let out=solve(n,pairs,g,1);if(out.decision!==(bad?"UNSAT":"SAT"))throw Error("growth");
 abstract.push({n,bad,...out})}
 let seed=19;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
 let counts={SAT:0,UNSAT:0,UNKNOWN:0},checks=0;
 for(let t=0;t<300;t++){let n=3+rnd(5),C=bit(n),pairs=[];for(let j=0;j<2+rnd(15);j++){let a=BigInt(1+rnd(2**n-1)),b=BigInt(1+rnd(2**n-1));if(a===b)continue;pairs.push([a^(rnd(2)?C:0n),b^(rnd(2)?C:0n)])}
 let out=solve(n,pairs,ge(),2),sat=false;for(let j=0;j<2**n;j++){checks++;let v=BigInt(j);if(pairs.every(([a,b])=>(parity((a&(C-1n))&v)^Number(Boolean(a&C)))||(parity((b&(C-1n))&v)^Number(Boolean(b&C)))))sat=true}
 if(out.decision!=="UNKNOWN"&&out.decision!==(sat?"SAT":"UNSAT"))throw Error("diff");counts[out.decision]++
 }
 const nativeControls=[];for(const n of [2,4,8])for(const bad of [false,true]){
 const cl=Array.from({length:n},(_,i)=>[i+1]);if(bad)cl.push([-1]);const dimacs="p cnf "+n+" "+cl.length+"\n"+cl.map(c=>c.join(" ")+" 0\n").join("");
 const G=compile({nvars:n,dimacs}).network,s=JSON.stringify(G)+"\n",out=native(G,5);
 if(out.decision!==(bad?"UNSAT":"SAT"))throw Error("native control "+JSON.stringify(out));
 nativeControls.push({n,bad,N:s.length*8,hash:sha(s),...out})}
 return {roots,abstract,random:{counts,checks},nativeControls}
}


function grouping(n,pairs){
 const C=bit(n),M=C-1n,groups=new Map(),order=(a,b)=>a<b?-1:a>b?1:0;
 for(let i=0;i<pairs.length;i++){let [a,b]=pairs[i],u=a&M,v=b&M,p=[u,v,u^v].sort(order),key=p.join(",");if(!groups.has(key))groups.set(key,{p,rows:[]});groups.get(key).rows.push({i,a,b})}
 let G=[...groups.values()],probes=0,miss=0,geVisits=0,checks=0,stats={},full=[],affine=[],nonaffine=0,cap=128;
 for(let i=0;i<G.length&&probes<cap;i++)for(let j=i+1;j<G.length&&probes<cap;j++){
  const shared=G[i].p.find(x=>G[j].p.includes(x));if(!shared){miss++;continue}
  probes++;
  const B=[shared,G[i].p.find(x=>x!==shared),G[j].p.find(x=>x!==shared)];
  const masks=Array.from({length:8},(_,z)=>B.reduce((s,x,k)=>s^((z>>k&1)?x:0n),0n));if(new Set(masks).size!==8)throw Error("local rank");
  const ext=ge();for(let k=0;k<G.length;k++)if(k!==i&&k!==j){ext.add(G[k].p[0],M);ext.add(G[k].p[1],M)}
  const cut=ge(),tags=[];for(let z=1;z<8;z++)if(!ext.reduce(masks[z])&&cut.add(BigInt(z),7n)>0)tags.push(z);
  geVisits+=ext.ops+cut.ops;const r=tags.length,rows=[...G[i].rows,...G[j].rows],response=new Map();
  for(let x=0;x<8;x++){checks++;if(!rows.every(({a,b})=>{let u=masks.indexOf(a&M),v=masks.indexOf(b&M);return (parity(BigInt(u&x))^Number(Boolean(a&C)))||(parity(BigInt(v&x))^Number(Boolean(b&C)))}))continue;
   let t=tags.reduce((v,a,k)=>v|(parity(BigInt(a&x))<<k),0);if(!response.has(t))response.set(t,x)
  }
  const vals=[...response.keys()],rank=ge();if(vals.length)for(const v of vals)rank.add(BigInt(v^vals[0]),7n);
  const isAffine=vals.length===0||vals.length===2**rank.rows.size;
  const type=vals.length===2**r?"full":isAffine?"affine":"nonaffine";stats[r+":"+type]=(stats[r+":"+type]||0)+1;
  const record={i,j,shared:String(shared),basis:B.map(String),pairIndices:rows.map(x=>x.i),tagMasks:tags.map(t=>String(masks[t])),responses:[...response],rank:r};
  if(type==="full")full.push(record);else if(type==="affine")affine.push(record);else nonaffine++;
 }
 return {groups:G.length,probes,miss,geVisits,checks,stats,full,affine,nonaffine,cap}
}
function exclusiveControls(){
 let out=[];for(const n of [8,16,32,64,128,256])for(const bad of [false,true]){
 const C=bit(n),pairs=[];for(let j=1;j<n;j++)pairs.push([1n,bit(j)]);
 for(let j=1;j<n-1;j++)pairs.push([1n,bit(j)^bit(j+1)]);
 if(bad)pairs.push([1n,bit(1)^C],[1n^C,bit(1)],[1n^C,bit(1)^C]);
 const r=solve(n,pairs,ge(),1);if(r.decision!==(bad?"UNSAT":"SAT"))throw Error("exclusive");
 // Each plane has exactly one shared nonzero mask (1). A coordinate basis would need one private axis per plane.
 const distinct=2*n-3,required=1+distinct;
 out.push({n,bad,distinct,required,rank:n,...r})
 }return out
}

const fs=require("node:fs");const cs=fs.readFileSync(process.argv[2],"utf8"),corpus=JSON.parse(fs.readFileSync(process.argv[3],"utf8"));
const compile=eval("("+cs.slice(cs.indexOf("function compile("),cs.indexOf("function auditLocal(")).trim()+")");
let roots=[];for(const id of ["JOINT-24","RANDOM-3CNF-40"]){const x=corpus.instances.find(a=>a.id===id),G=compile(x).network;roots.push({id,hash:sha(JSON.stringify(G)+"\n"),native:native(G,5)})}
console.log(JSON.stringify({roots,exclusive:exclusiveControls()},null,2));
