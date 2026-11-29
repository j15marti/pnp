const fs=require('node:fs');
const compiler=fs.readFileSync(process.argv[2],'utf8');
const compile=new Function(compiler.slice(compiler.indexOf('function compile'),compiler.indexOf('function auditLocal'))+';return compile')();
function run(compile, corpus, registry) {
function sha(s){const K=[],H=[];for(let p=2;K.length<64;p++){let prime=true;for(let j=2;j*j<=p;j++)if(p%j===0){prime=false;break}if(prime){if(H.length<8)H.push((Math.sqrt(p)%1*4294967296)|0);K.push((Math.cbrt(p)%1*4294967296)|0)}} const len=s.length, pad=((len+9+63)>>6)<<6, buf=new Uint8Array(pad);for(let i=0;i<len;i++){let c=s.charCodeAt(i);if(c>127)throw Error("nonascii");buf[i]=c}buf[len]=128;const dv=new DataView(buf.buffer);dv.setUint32(pad-8,Math.floor(len*8/4294967296));dv.setUint32(pad-4,len*8);const rr=(a,b)=>(a>>>b)|(a<<(32-b)), w=new Int32Array(64);for(let o=0;o<pad;o+=64){for(let i=0;i<16;i++)w[i]=dv.getInt32(o+4*i);for(let i=16;i<64;i++){let a=w[i-15],b=w[i-2];w[i]=(w[i-16]+(rr(a,7)^rr(a,18)^(a>>>3))+w[i-7]+(rr(b,17)^rr(b,19)^(b>>>10)))|0}let [a,b,c,d,e,f,g,h]=H;for(let i=0;i<64;i++){let t=(h+(rr(e,6)^rr(e,11)^rr(e,25))+((e&f)^(~e&g))+K[i]+w[i])|0,u=((rr(a,2)^rr(a,13)^rr(a,22))+((a&b)^(a&c)^(b&c)))|0;h=g;g=f;f=e;e=(d+t)|0;d=c;c=b;b=a;a=(t+u)|0}for(let i=0;i<8;i++)H[i]=(H[i]+[a,b,c,d,e,f,g,h][i])|0}return H.map(v=>(v>>>0).toString(16).padStart(8,"0")).join("")}
if(sha("abc")!=="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"||sha("")!=="e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855")throw Error("sha");
function dsu(n){let p=Array.from({length:n},(_,i)=>i),s=new Uint8Array(n);function find(x){if(p[x]===x)return [x,0];let [r,t]=find(p[x]);s[x]^=t;p[x]=r;return [r,s[x]]}function join(a,b,t=0){let [r,u]=find(a),[q,v]=find(b);if(r===q)return (u^v)===t; if(r>q){[r,q]=[q,r];[u,v]=[v,u]}p[q]=r;s[q]=u^v^t;return true}return {find,join}}
const bit=(x,i)=>(x>>i)&1, parity=x=>{let a=0;while(x){x&=x-1n;a^=1}return a}, hi=x=>x.toString(2).length-1;
function projectWord(word,from,to){let r=0;for(let i=0;i<to.length;i++)r|=bit(word,from.indexOf(to[i]))<<i;return r}
function solveNative(G){
let cost={normalize:0,closureRows:0,bucketCandidates:0,bucketChecks:0,bucketAudit:0,affineTests:0,geXors:0,componentXors:0,componentChecks:0,terminalRows:0,replayRows:0,nodes:0};const g=G.network, uf=dsu(4*g.types.length);
for(let i=0;i<g.types.length;i++)if(g.types[i]==="E")for(let j=1;j<4;j++){cost.normalize++;if(!uf.join(4*i,4*i+j))throw Error("E conflict")}
for(const [a,b,s] of g.edges){cost.normalize++;if(!uf.join(a,b,s))throw Error("edge conflict")}
let roots=[...new Set(Array.from({length:4*g.types.length},(_,i)=>uf.find(i)[0]))].sort((a,b)=>a-b), ri=new Map(roots.map((x,i)=>[x,i])), port=Array.from({length:4*g.types.length},(_,i)=>{let [r,s]=uf.find(i);return [ri.get(r),s]});let factors=[];
for(let i=0;i<g.types.length;i++)if(g.types[i]==="B"){let a=port.slice(4*i,4*i+4),v=[...new Set(a.map(x=>x[0]))].sort((a,b)=>a-b),r=[];for(let w=0;w<2**v.length;w++){cost.normalize++;if(a.reduce((t,[x,s])=>t+(bit(w,v.indexOf(x))^s),0)===2)r.push(w)}factors.push({v,r,o:[i]})}
const original=factors.map(f=>({...f}));function dedup(F){let m=new Map();for(let f of F){let k=JSON.stringify([f.v,f.r]);if(m.has(k))m.get(k).o.push(...f.o);else m.set(k,{v:f.v,r:f.r,o:[...f.o]})}return [...m.values()]}
factors=dedup(factors);
function closure(F,D,key){D=D.slice();let changed=true;while(changed){changed=false;for(let f of F){let supports=f.v.map(()=>0),any=false;for(let w of f.r){cost[key]++;if(f.v.every((v,i)=>D[v]&(1<<bit(w,i)))){any=true;f.v.forEach((v,i)=>supports[i]|=1<<bit(w,i))}}if(!any)return null;for(let i=0;i<f.v.length;i++){let v=f.v[i],d=D[v]&supports[i];if(d!==D[v]){D[v]=d;changed=true}}}}return D}
let D=closure(factors,roots.map(()=>3),"closureRows");if(!D) return {decision:"UNSAT-root",cost};const forced=D.filter(x=>x!==3).length;
let lifts=[],remaining=new Set(roots.map((_,i)=>i));
while(true){let best=null;const incident=new Map();for(const f of factors)for(let v of f.v){if(!incident.has(v))incident.set(v,[]);incident.get(v).push(f)}
for(let v of remaining){const B=incident.get(v)||[],U=[...new Set(B.flatMap(f=>f.v))].sort((a,b)=>a-b);cost.bucketCandidates+=1+B.length+U.length;if(U.length>7)continue;if(!best||U.length<best.U.length||(U.length===best.U.length&&v<best.v))best={v,B,U}}
if(!best)break;let {v,B,U}=best;if(!B.length){lifts.push({v,B,U});remaining.delete(v);continue}let V=U.filter(x=>x!==v),R=new Set();for(let w=0;w<2**U.length;w++){let ok=true;for(let f of B){cost.bucketChecks++;if(!f.r.includes(projectWord(w,U,f.v))){ok=false;break}}if(ok)R.add(projectWord(w,U,V))}
const r=[...R].sort((a,b)=>a-b);
// independent local projection audit: for each output word, explicitly test both eliminated values against each parent table
for(let w=0;w<2**V.length;w++){let hit=false;for(let b=0;b<2;b++){let good=true;for(let f of B){let target=f.v.map(x=>x===v?b:bit(w,V.indexOf(x)));let match=false;for(let row of f.r){cost.bucketAudit++;if(target.every((x,j)=>x===bit(row,j))){match=true;break}}if(!match){good=false;break}}hit||=good}if(hit!==R.has(w))throw Error("projection audit")}
lifts.push({v,B,U});remaining.delete(v);let bs=new Set(B);factors=factors.filter(f=>!bs.has(f));if(r.length!==2**V.length)factors.push({v:V,r,o:B.flatMap(f=>f.o)});if(!r.length)break;factors=dedup(factors)
}
const chartHash=sha(JSON.stringify(factors)+"\n"), active=[...new Set(factors.flatMap(f=>f.v))].sort((a,b)=>a-b);
const post=closure(factors,roots.map(()=>3),"closureRows");let affine={status:"UNKNOWN"},components={status:"UNKNOWN"};
// Exact local affine hull equations, then parameterize full active coordinate space.
if(post){const map=new Map(active.map((x,i)=>[x,i])), basis=new Map(),eq=[];
function add(m,b){while(m){let h=hi(m);if(!basis.has(h)){basis.set(h,[m,b]);return true}let [a,t]=basis.get(h);m^=a;b^=t;cost.geXors++}if(b)throw Error("affine contradiction");return false}
for(let f of factors){if(!f.r.length)continue;for(let m=1;m<2**f.v.length;m++){let b=parity(BigInt(m&f.r[0])),ok=true;for(let w of f.r){cost.affineTests++;if(parity(BigInt(m&w))!==b){ok=false;break}}if(ok){let a=0n;f.v.forEach((x,i)=>{if(bit(m,i))a|=1n<<BigInt(map.get(x))});if(add(a,b))eq.push([a.toString(16),b])}}}
let coords=[],offset=[],free=0;for(let i=0;i<active.length;i++){if(!basis.has(i)){coords.push(1n<<BigInt(free++));offset.push(0)}else{let [a,b]=basis.get(i),m=0n;for(let j=0;j<i;j++)if(a&(1n<<BigInt(j))){m^=coords[j];b^=offset[j];cost.geXors++}coords.push(m);offset.push(b)}}
const O=factors.map(f=>f.v.map(x=>coords[map.get(x)]));let res=decompose(O,free,cost);
affine={rank:basis.size,free,eq,offset,coords:coords.map(x=>x.toString(16))};
components={rank:res.rank,dimensions:res.groups.map(g=>g.bits.length),factorCounts:res.groups.map(g=>g.factors.length),zeroFactors:res.zero.length,status:res.groups.every(g=>g.bits.length<=12)?"ADMITTED":"UNKNOWN"};
components.articulation=articulation(O,factors.map(f=>f.v.map(x=>offset[map.get(x)])),factors.map(f=>f.r),free,12);
if(components.status==="ADMITTED"){let values=Array(res.rank).fill(0),ok=true;for(let fi of res.zero){let w=factors[fi].v.reduce((s,v,i)=>s|(offset[map.get(v)]<<i),0);if(!factors[fi].r.includes(w))ok=false}
for(let group of res.groups){let hit=false;for(let w=0;w<2**group.bits.length;w++){let y=0n;group.bits.forEach((v,i)=>{if(bit(w,i))y|=1n<<BigInt(v)});let good=true;for(let fi of group.factors){cost.componentChecks++;let f=factors[fi],a=0;f.v.forEach((v,i)=>{a|=(offset[map.get(v)]^parity(res.words[fi][i]&y))<<i});if(!f.r.includes(a)){good=false;break}}if(good){hit=true;group.bits.forEach((v,i)=>values[v]=bit(w,i));break}}if(!hit){ok=false;break}}components.status=ok?"SAT-candidate":"UNSAT-exhaustive-components";components.basis=res.chosen.map(x=>x.toString(16));components.factorGroups=res.groups.map(g=>g.factors);components.values=ok?values:null}
}
function dfs(D){if(++cost.nodes>20000)return {t:"?"};const C=closure(factors,D,"terminalRows");if(!C)return {t:"X"};const candidates=active.filter(v=>C[v]===3);if(!candidates.length)return {t:"S",D:C};let v=candidates.sort((a,b)=>factors.filter(f=>f.v.includes(b)).length-factors.filter(f=>f.v.includes(a)).length||a-b)[0];let kids=[];for(let b=0;b<2;b++){let Q=C.slice();Q[v]=1<<b;let t=dfs(Q);if(t.t==="S"||t.t==="?")return t;kids.push(t)}return {t:"B",v,kids}}
let tree=dfs(roots.map(()=>3)); // independent synchronous support replay, different representation of partial assignments
function replay(t,A){A=A.slice();while(true){let proposed=A.slice();for(let f of factors){let valid=[];for(let w of f.r){cost.replayRows++;if(f.v.every((v,i)=>A[v]===-1||A[v]===bit(w,i)))valid.push(w)}if(!valid.length)return t.t==="X";for(let i=0;i<f.v.length;i++){let b=bit(valid[0],i);if(valid.every(w=>bit(w,i)===b)){let v=f.v[i];if(proposed[v]!==-1&&proposed[v]!==b)return t.t==="X";proposed[v]=b}}}if(proposed.every((x,i)=>x===A[i]))break;A=proposed}if(t.t!=="B"||A[t.v]!==-1)return false;return t.kids.every((k,b)=>{let B=A.slice();B[t.v]=b;return replay(k,B)})}
let checked=false,witness=null;if(tree.t==="B"||tree.t==="X")checked=replay(tree,roots.map(()=>-1));if(tree.t==="S"){let X=tree.D.map(x=>x===2?1:0);for(let e of lifts.slice().reverse()){let hit=false;for(let b=0;b<2;b++){X[e.v]=b;if(e.B.every(f=>f.r.includes(f.v.reduce((s,v,i)=>s|(X[v]<<i),0)))){hit=true;break}}if(!hit)throw Error("lift")}let P=port.map(([v,s])=>X[v]^s);checked=g.edges.every(([a,b,s])=>(P[a]^P[b])===s)&&g.types.every((t,i)=>{let a=P.slice(4*i,4*i+4);return t==="E"?a.every(x=>x===a[0]):a.reduce((s,x)=>s+x,0)===2});witness=sha(P.join(""))}
if(!checked&&tree.t!=="?")throw Error("terminal replay");return {normalized:roots.length,originalFactors:original.length,forced,eliminated:lifts.length,active:active.length,remainingFactors:factors.length,chartHash,affine,components,decision:tree.t==="S"?"SAT":tree.t==="?"?"UNKNOWN":"UNSAT",checked,witness,tree:tree.t==="S"?null:tree,cost,projectionCertificateHash:sha(JSON.stringify(lifts)+"\n")};
}
function articulation(O,A,R,d,cap){
let cost={generated:0,candidates:0,componentXors:0,guardMaskVisits:0,basisIdentityChecks:0,groupRowChecks:0,scalarReplayChecks:0};
const key=x=>x.toString(16);
let candidates=new Set();for(let f of O){let span=new Set([0n]);for(let v of f){for(let w of [...span]){cost.generated++;span.add(v^w)}if(span.size>128)throw Error("acquirer scope cap")}for(let v of span)if(v)candidates.add(v)}
let best=null,bestD=Infinity;
for(let g of [...candidates].sort((a,b)=>a<b?-1:a>b?1:0)){
let p=1n<<BigInt(hi(g)),O1=O.map(f=>f.map(v=>{cost.guardMaskVisits++;return v&p?v^g:v}));let z=decompose(O1,d,cost),max=Math.max(0,...z.groups.map(x=>x.bits.length));cost.candidates++;if(max<bestD){bestD=max;best={g,p,z,O1}}}
if(!best)return {status:"UNKNOWN-no-candidates",cost};
let {g,p,z,O1}=best;
let out={guard:key(g),maxGroup:bestD,groups:z.groups.map(x=>x.bits.length),status:bestD<=cap?"ADMITTED":"UNKNOWN",cost};
if(bestD>cap)return out;
for(let i=0;i<O1.length;i++)for(let j=0;j<O1[i].length;j++){let w=0n;for(let k=0;k<z.chosen.length;k++)if(z.words[i][j]&(1n<<BigInt(k)))w^=z.chosen[k];cost.basisIdentityChecks++;if(w!==O1[i][j])throw Error("invalid basis expansion")}
function lift(vals,b){let B=new Map();for(let i=0;i<=z.chosen.length;i++){let x=i===z.chosen.length?g:z.chosen[i],t=i===z.chosen.length?b:vals[i];while(x){let h=hi(x);if(!B.has(h)){B.set(h,[x,t]);break}let [u,c]=B.get(h);x^=u;t^=c}if(!x)throw Error("dependent basis")}let x=0n;for(let i=0;i<d;i++)if(B.has(i)){let [v,b]=B.get(i);if(parity(v&x)^b)x|=1n<<BigInt(i)}return x}
let branches=[];for(let b=0;b<2;b++){
let y=Array(z.rank).fill(0),fail=null;const off=O.map((f,i)=>f.map((v,j)=>A[i][j]^(v&p?b:0)));
function word(i,y){return z.words[i].reduce((a,w,j)=>a|((parity(w&y)^off[i][j])<<j),0)}
for(let i of z.zero)if(!R[i].includes(word(i,0n))){fail={zero:i};break}
if(!fail)for(let q of z.groups){let hit=false;for(let w=0;w<2**q.bits.length;w++){let Y=q.bits.reduce((s,k,i)=>s|(BigInt(bit(w,i))<<BigInt(k)),0n),good=true;for(let f of q.factors){cost.groupRowChecks++;if(!R[f].includes(word(f,Y))){good=false;break}}if(good){q.bits.forEach((k,i)=>y[k]=bit(w,i));hit=true;break}}
if(!hit){fail={group:q};break}}
if(!fail){let x=lift(y,b);if(parity(x&g)!==b||!O.every((f,i)=>R[i].includes(f.reduce((s,v,j)=>s|((parity(x&v)^A[i][j])<<j),0))))throw Error("witness");branches.push({b,status:"SAT",witness:key(x)});continue}
// Independent rejection check using original masks, lifting every failed group's assignment.
if(fail.zero!==undefined){let x=lift(y,b),i=fail.zero;if(R[i].includes(O[i].reduce((s,v,j)=>s|((parity(v&x)^A[i][j])<<j),0)))throw Error("zero replay")}
else {let q=fail.group;for(let w=0;w<2**q.bits.length;w++){let Y=Array(z.rank).fill(0);q.bits.forEach((k,i)=>Y[k]=bit(w,i));let x=lift(Y,b);let hit=true;for(let i of q.factors){cost.scalarReplayChecks++;if(!R[i].includes(O[i].reduce((s,v,j)=>s|((parity(v&x)^A[i][j])<<j),0))){hit=false;break}}if(hit)throw Error("false refusal")}}
branches.push({b,status:"UNSAT",failure:fail.zero!==undefined?fail:{factorIds:fail.group.factors,basisBits:fail.group.bits}})}
out.branches=branches;out.status=branches.some(x=>x.status==="SAT")?"SAT-parameter-witness":"UNSAT-both-guards";return out;
}
function decompose(O,n,cost){let b=new Map(),chosen=[],words=[];for(let F of O){let W=[];for(let v of F){let x=v,y=0n;while(x){let h=hi(x);if(!b.has(h)){let q=1n<<BigInt(chosen.length);chosen.push(v);b.set(h,[x,y^q]);y=q;break}let [a,c]=b.get(h);x^=a;y^=c;cost.componentXors++}W.push(y)}words.push(W)}
const u=dsu(chosen.length);let supports=words.map(F=>{let m=F.reduce((s,x)=>s|x,0n),v=[];for(let i=0;i<chosen.length;i++)if(m&(1n<<BigInt(i)))v.push(i);for(let i=1;i<v.length;i++)u.join(v[0],v[i]);return v});let groups=new Map(),zero=[];for(let i=0;i<chosen.length;i++){let r=u.find(i)[0];if(!groups.has(r))groups.set(r,{bits:[],factors:[]});groups.get(r).bits.push(i)}supports.forEach((v,i)=>v.length?groups.get(u.find(v[0])[0]).factors.push(i):zero.push(i));return {chosen,rank:chosen.length,words,groups:[...groups.values()],zero}}
let results=[];
for(let id of ["JOINT-24","RANDOM-3CNF-40"]){let x=corpus.instances.find(x=>x.id===id),r=registry.instances.find(x=>x.alias==="EB-"+id),G=compile(x),native=JSON.stringify(G.network)+"\n",map=JSON.stringify(G.source_map)+"\n",hash=sha(native);if(hash!==r.sha256||native.length*8!==r.N_bits||sha(map)!==r.source_map_sha256||sha(x.dimacs)!==r.source_cnf.sha256)throw Error("auth "+id);let z=solveNative(G);results.push({id,hash,N:r.N_bits,sourceMap:sha(map),cnf:sha(x.dimacs),...z})}
for(let n of [4,8,16]){for(let unsat of [false,true]){let clauses=[];for(let i=1;i<=n;i++)clauses.push([i,i,i]);if(unsat)clauses.push([-n,-n,-n]);let x={nvars:n,dimacs:`p cnf ${n} ${clauses.length}\n`+clauses.map(c=>c.join(" ")+" 0\n").join("")},G=compile(x),z=solveNative(G);results.push({id:`control-${n}-${unsat}`,hash:sha(JSON.stringify(G.network)+"\n"),...z})}}
// Dense-coordinate factored controls: overlapping physical mask supports but independent block spans.
let abstract=[];for(let n of [8,16,32,64,128]){let O=[];for(let i=0;i<n;i++)O.push([(1n<<BigInt(i))| (1n<<BigInt(n)),(1n<<BigInt(n+i+1))|(1n<<BigInt(n))]);let c={componentXors:0},z=decompose(O,2*n+1,c);abstract.push({n,rank:z.rank,groups:z.groups.length,dimensions:z.groups.map(g=>g.bits.length),cost:c})}
let paired=[];for(let n of [2,4,8,16,32,64,128])for(let no of [false,true]){
let t=1n<<BigInt(2*n),O=[],A=[],R=[];
function add(i,j){O.push([(1n<<BigInt(i))^t,(1n<<BigInt(n+i))^t,t]);A.push([0,0,0]);R.push(Array.from({length:8},(_,w)=>w).filter(w=>(w&3)!==(j^(bit(w,2)?3:0))))}
for(let i=0;i<n;i++)add(i,0);if(no)for(let j=1;j<4;j++)add(n-1,j);
let c={componentXors:0},root=decompose(O,2*n+1,c),z=articulation(O,A,R,2*n+1,2);
if(z.status!==(no?"UNSAT-both-guards":"SAT-parameter-witness"))throw Error("paired result");
let brute=null;if(n<=4){brute=false;for(let x=0n;x<(1n<<BigInt(2*n+1));x++)if(O.every((f,i)=>R[i].includes(f.reduce((s,v,j)=>s|(parity(v&x)<<j),0)))){brute=true;break}if(brute===no)throw Error("brute mismatch")}
paired.push({n,no,rootMax:Math.max(...root.groups.map(g=>g.bits.length)),...z,brute});
}
return {results,abstract,paired};
}
console.log(JSON.stringify(run(compile,JSON.parse(fs.readFileSync(process.argv[3],'utf8')),JSON.parse(fs.readFileSync(process.argv[4],'utf8'))),null,2));
