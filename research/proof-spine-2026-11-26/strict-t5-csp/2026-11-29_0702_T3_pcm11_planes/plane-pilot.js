// Run: node plane-pilot.js compile.js benchmarks.json instance-registry-v1.json
function sha(s){
 const K=[],H=[];for(let n=2;K.length<64;n++){let p=true;for(let i=2;i*i<=n;i++)if(n%i===0){p=false;break}if(p){if(H.length<8)H.push((Math.sqrt(n)%1*2**32)>>>0);K.push((Math.cbrt(n)%1*2**32)>>>0)}}
 const len=s.length, size=Math.ceil((len+9)/64)*64, b=new Uint8Array(size);for(let i=0;i<len;i++){const c=s.charCodeAt(i);if(c>127)throw Error("nonascii");b[i]=c}b[len]=128;let z=BigInt(len)*8n;for(let i=0;i<8;i++){b[size-1-i]=Number(z&255n);z>>=8n}
 const rr=(x,n)=>(x>>>n)|(x<<(32-n));const w=new Uint32Array(64);
 for(let j=0;j<size;j+=64){for(let i=0;i<16;i++){const k=j+4*i;w[i]=(b[k]<<24)|(b[k+1]<<16)|(b[k+2]<<8)|b[k+3]}for(let i=16;i<64;i++){let x=w[i-15],y=w[i-2];w[i]=w[i-16]+(rr(x,7)^rr(x,18)^(x>>>3))+w[i-7]+(rr(y,17)^rr(y,19)^(y>>>10))}
 let [a,c,d,e,f,g,h,l]=H;for(let i=0;i<64;i++){let t=(l+(rr(f,6)^rr(f,11)^rr(f,25))+((f&g)^(~f&h))+K[i]+w[i])|0;let u=((rr(a,2)^rr(a,13)^rr(a,22))+((a&c)^(a&d)^(c&d)))|0;[a,c,d,e,f,g,h,l]=[(t+u)|0,a,c,d,(e+t)|0,f,g,h]}[a,c,d,e,f,g,h,l].forEach((v,i)=>H[i]=(H[i]+v)>>>0)}
 return H.map(x=>x.toString(16).padStart(8,"0")).join("")
}
function pilot(compile,corpus,registry,sha){
 if(sha("")!=="e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"||sha("abc")!=="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad")throw Error("sha");
 const bit=i=>1n<<BigInt(i), ix=x=>(x&-x).toString(2).length-1, parity=x=>{let p=0;while(x){p^=1;x&=x-1n}return p};
 function ge(){const rows=new Map();let ops=0;function reduce(x){let a=x;for(const [i,r] of rows){ops++;if(a&bit(i))a^=r}return a} // insertion order triangular with respect to earlier pivots
 function add(x,mask){x=reduce(x);let a=x&mask;if(!a)return x? -1:0;rows.set(ix(a),x);return 1}
 return {rows,reduce,add,get ops(){return ops}}}
 function recognize(planes){let q=ge(),counts=new Map(),unique=new Map();const cmp=(a,b)=>a<b?-1:a>b?1:0;
 for(const [a,b] of planes){if(!a||!b||a===b)throw Error("rank2");const vs=[a,b,a^b].sort(cmp),k=vs.join(",");unique.set(k,vs)}
 const mask=Array.from(unique.values()).flat().reduce((a,b)=>a|b,0n);
 for(const vs of unique.values())for(const v of vs){counts.set(v,(counts.get(v)||0)+1);q.add(v,mask)}
 const axes=new Set(),off=[];for(const vs of unique.values()){let s=vs.filter(v=>counts.get(v)>1);if(s.length>2)off.push(vs.map(String));while(s.length<2)s.push(vs.find(v=>!s.includes(v)));s.forEach(v=>axes.add(v))}
 return {admitted:off.length===0&&axes.size===q.rows.size,distinctPlanes:unique.size,shared:[...counts.values()].filter(x=>x>1).length,overfull:off.length,example:off[0]||null,axes:[...axes],rank:q.rows.size,ops:q.ops}
 }
 function sat2(n,clauses){const g=Array.from({length:2*n},()=>[]),h=g.map(()=>[]);for(const [a,b] of clauses){g[a^1].push(b);h[b].push(a^1);g[b^1].push(a);h[a].push(b^1)}
 let seen=new Set(),order=[],visits=0;function dfs(v){seen.add(v);for(const w of g[v]){visits++;if(!seen.has(w))dfs(w)}order.push(v)}for(let i=0;i<2*n;i++)if(!seen.has(i))dfs(i);let c=Array(2*n).fill(-1),k=0;function rev(v){c[v]=k;for(const w of h[v]){visits++;if(c[w]===-1)rev(w)}}for(const v of order.reverse())if(c[v]===-1){rev(v);k++}let assignment=[];for(let i=0;i<n;i++){if(c[2*i]===c[2*i+1])return {decision:"UNSAT",visits,conflict:i};assignment.push(Number(c[2*i+1]>c[2*i]))}if(clauses.some(([a,b])=>assignment[a>>1]!== (a&1)&&assignment[b>>1]!== (b&1)))throw Error("bad 2SAT");return {decision:"SAT",assignment,visits}
 }
 function native(G){const P=4*G.types.length,parent=new Int32Array(P),sg=new Uint8Array(P);for(let i=0;i<P;i++)parent[i]=i;let finds=0;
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
 const rec=recognize(pairs.map(([a,b])=>[a&M,b&M]));let out={decision:"UNKNOWN",carriers:n,initialParityRank:initial,forced,free:n-g.rows.size,physicalB:B.length,pairs:pairs.length,finds,geOps:g.ops,scans,localChecks,pattern:{...rec,axes:rec.axes.map(String)}};
 if(!rec.admitted)return out;
 const index=new Map(rec.axes.map((a,i)=>[a,i])),clauses=[];
 for(const [a,b] of pairs){let u=a&M,v=b&M;let possible=[u,v,u^v].filter(x=>index.has(x));if(possible.length!==2)throw Error("axis mismatch");const forbidden=x=>Number(Boolean(a&C))*(x===u||x===(u^v))^Number(Boolean(b&C))*(x===v||x===(u^v));clauses.push(possible.map(x=>2*index.get(x)+(1^forbidden(x))))}
 const z=sat2(rec.axes.length,clauses);out.decision=z.decision;out.sccVisits=z.visits;out.clauses=clauses.length;
 if(z.decision==="SAT"){for(let i=0;i<rec.axes.length;i++)if(g.add(rec.axes[i]^(z.assignment[i]?C:0n),M)<0)throw Error("lift");let word=0n;for(const [i,row] of [...g.rows].reverse())if(parity((row&M)&word)!==Number(Boolean(row&C)))word|=bit(i);let port=expr.map(x=>parity((x&M)&word)^Number(Boolean(x&C)));if(G.edges.some(([a,b,s])=>(port[a]^port[b])!==s))throw Error("edge lift");for(let i=0;i<G.types.length;i++){let t=port.slice(4*i,4*i+4).reduce((a,b)=>a+b,0);if(G.types[i]==="E"?(t!==0&&t!==4):t!==2)throw Error("vertex lift")}out.witnessChecked=true}
 return out
 }
 function companion(c,n){let F=c.trim().split("\n").slice(1).map(s=>s.trim().split(/\s+/).map(Number).slice(0,-1)),nodes=0,visits=0;function go(a){if(++nodes>20000)return "UNKNOWN";for(;;){let change=false;for(const cl of F){let count=0,last=0,ok=false;for(const l of cl){visits++;let v=a[Math.abs(l)];if(v===-1){count++;last=l}else if(v===Number(l>0)){ok=true;break}}if(ok)continue;if(!count)return "UNSAT";if(count===1){a[Math.abs(last)]=Number(last>0);change=true}}if(!change)break}let best=0,score=Array(n+1).fill(0);for(const cl of F){if(cl.some(l=>a[Math.abs(l)]===Number(l>0)))continue;for(const l of cl)if(a[Math.abs(l)]===-1)score[Math.abs(l)]++}for(let i=1;i<=n;i++)if(score[i]>score[best])best=i;if(!best)return "SAT";let b=a.slice();b[best]=0;let r=go(b);if(r!=="UNSAT")return r;b=a.slice();b[best]=1;return go(b)}return {decision:go(Array(n+1).fill(-1)),nodes,visits}}
 let results=[];for(const id of ["JOINT-24","RANDOM-3CNF-40"]){const x=corpus.instances.find(a=>a.id===id),r=registry.instances.find(a=>a.alias==="EB-"+id),G=compile(x),s=JSON.stringify(G.network)+"\n",h=sha(s);if(h!==r.sha256||s.length*8!==r.N_bits)throw Error("auth mismatch "+id);const a=native(G.network);let cnfHash=sha(x.dimacs);if(cnfHash!==r.source_cnf.sha256)throw Error("cnf mismatch");results.push({id:r.instance_id,short:r.short_id,N:r.N_bits,guard:"EMPTY",residual:"ROOT",native:a,companion:companion(x.dimacs,x.nvars),sourceMapHash:sha(JSON.stringify(G.source_map)+"\n"),cnfHash})}
 let controls=[];for(const n of [2,4,8])for(const unsat of [false,true]){let clauses=Array.from({length:n},(_,i)=>[i+1]);if(unsat)clauses.push([-1]);let dimacs=`p cnf ${n} ${clauses.length}\n`+clauses.map(c=>c.join(" ")+" 0\n").join("");let G=compile({nvars:n,dimacs}).network,s=JSON.stringify(G)+"\n",a=native(G);if(a.decision!==(unsat?"UNSAT":"SAT"))throw Error("native control "+JSON.stringify(a));controls.push({n,unsat,N:s.length*8,hash:sha(s),native:a})}
 // Independent exhaustive comparison against all bases of F2^3 for every collection of its seven planes.
 let ps=new Map();for(let a=1n;a<8n;a++)for(let b=a+1n;b<8n;b++){let v=[a,b,a^b].sort((a,b)=>a<b?-1:1);ps.set(v.join(","),v.slice(0,2))}ps=[...ps.values()];let basis=[];for(let a=1n;a<8n;a++)for(let b=a+1n;b<8n;b++)for(let c=b+1n;c<8n;c++)if((a^b)!==c)basis.push([a,b,c]);let admitted=0;for(let i=0;i<2**ps.length;i++){let selected=ps.filter((_,j)=>(i>>j)&1),r=recognize(selected),oracle=basis.some(bs=>selected.every(([a,b])=>[a,b,a^b].filter(v=>bs.includes(v)).length===2));if(r.admitted!==oracle)throw Error("pattern discrepancy");admitted+=Number(oracle)}
 return {results,controls,abstract:{planeFamilies:2**ps.length,bases:basis.length,admitted},notes:"Native source-only affine/coordinate-plane lane first; companion DPLL not proof replay; no independent whole-source checker; no universal claim."}
}
const fs=require('node:fs');const cs=fs.readFileSync(process.argv[2],'utf8');const compile=eval('('+cs.slice(cs.indexOf('function compile('),cs.indexOf('function auditLocal(')).trim()+')');console.log(JSON.stringify(pilot(compile,JSON.parse(fs.readFileSync(process.argv[3],'utf8')),JSON.parse(fs.readFileSync(process.argv[4],'utf8')),sha),null,2));
