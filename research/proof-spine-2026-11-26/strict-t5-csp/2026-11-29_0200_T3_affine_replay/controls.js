function compile(instance){
 const lines=instance.dimacs.trimEnd().split("\n"),h=lines.shift().split(" ").map((s,i)=>i>=2?Number(s):s);
 if(h[0]!=="p"||h[1]!=="cnf"||h[2]!==instance.nvars||h[3]!==lines.length)throw Error("header");
 const n=instance.nvars,F=[],parents=[];let next=n;
 const add=(a,id)=>{F.push(a);parents.push(id)};
 lines.forEach((line,i)=>{const a=line.split(/\s+/).map(Number);if(a.pop()!==0||a.some(l=>!Number.isInteger(l)||!l||Math.abs(l)>n))throw Error("bad clause");const id=i+1;if(a.length===0){let v=++next;add([v,v,v],id);add([-v,-v,-v],id)}else if(a.length<=3){while(a.length<3)a.push(a[a.length-1]);add(a,id)}else{let prev=++next;add([a[0],a[1],prev],id);for(let j=2;j<a.length-2;j++){let t=++next;add([-prev,a[j],t],id);prev=t}add([-prev,a[a.length-2],a[a.length-1]],id)}});
 const types=[],used=[],edges=[],groups=new Map(),reps={},owners=[];
 const V=(t,owner)=>{types.push(t);used.push(0);owners.push(owner);return types.length-1};
 const P=v=>{if(used[v]>=4)throw Error("port overflow");return 4*v+used[v]++};
 const E=(a,b,s=0)=>edges.push([a,b,s]);
 const wire=(a,b,s)=>{const v=Array.from({length:5},()=>V("E",["wire",a,b]));for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)if(i!==0||j!==1)E(P(v[i]),P(v[j]));E(a,P(v[0]),s);E(b,P(v[1]),0)};
 const occ=(id,s,p)=>{if(!groups.has(id))groups.set(id,[]);groups.get(id).push([p,s])};
 F.forEach(([a,b,c],i)=>{const L=x=>["x"+Math.abs(x),Number(x<0)],z="z"+i,T=[[L(a),L(b),[z,0]],[[z,1],L(c),["f",0]]];for(let j=0;j<2;j++)for(let k=0;k<2;k++){let v=V("B",["clause",parents[i],i,j,k]);for(const [id,s] of T[j])occ(id,s,P(v));occ("w"+i+"_"+j,0,P(v))}});
 for(const [id,O] of groups){if(O.length%2||O.length<2)throw Error("occurrence parity");reps[id]=O[0];if(O.length===2){wire(O[0][0],O[1][0],O[0][1]^O[1][1]);continue}const a=Array.from({length:(O.length-2)/2},()=>V("E",["carrier",id]));for(let i=1;i<a.length;i++)wire(P(a[i-1]),P(a[i]),0);let k=0;for(const v of a)while(used[v]<4){const [p,s]=O[k++];wire(P(v),p,s)}if(k!==O.length)throw Error("fanout")}
 const seen=new Set(),ports=new Set();for(const [a,b,s] of edges){let u=Math.floor(a/4),v=Math.floor(b/4),key=Math.min(u,v)+":"+Math.max(u,v);if(u===v||seen.has(key)||ports.has(a)||ports.has(b)||![0,1].includes(s))throw Error("not simple signed 4-regular");seen.add(key);ports.add(a);ports.add(b)}
 if(used.some(x=>x!==4)||ports.size!==4*types.length)throw Error("degree");
 const network={format:"STRICT-EB4-v1",types,edges};
 return {network,source_map:{original_n:n,ternary_clauses:F,original_clause_ids:parents,representative_ports:reps,vertex_provenance:owners}};
}

function sha(s){const p=[];for(let x=2;p.length<64;x++)if(p.every(y=>x%y))p.push(x);let H=p.slice(0,8).map(x=>Math.floor((Math.sqrt(x)%1)*4294967296)>>>0),K=p.map(x=>Math.floor((Math.cbrt(x)%1)*4294967296)>>>0),L=Math.ceil((s.length+9)/64)*64,B=new Uint8Array(L);for(let i=0;i<s.length;i++){if(s.charCodeAt(i)>127)throw Error("ASCII");B[i]=s.charCodeAt(i)}B[s.length]=128;let len=s.length*8;for(let i=0;i<8;i++){B[L-1-i]=len%256;len=Math.floor(len/256)}let W=new Uint32Array(64),r=(x,k)=>(x>>>k)|(x<<(32-k));for(let o=0;o<L;o+=64){for(let j=0;j<16;j++)W[j]=(B[o+4*j]<<24)|(B[o+4*j+1]<<16)|(B[o+4*j+2]<<8)|B[o+4*j+3];for(let j=16;j<64;j++){let a=W[j-15],b=W[j-2];W[j]=(W[j-16]+(r(a,7)^r(a,18)^(a>>>3))+W[j-7]+(r(b,17)^r(b,19)^(b>>>10)))>>>0}let[a,b,c,d,e,f,g,h]=H;for(let j=0;j<64;j++){let t=(h+(r(e,6)^r(e,11)^r(e,25))+((e&f)^((~e)&g))+K[j]+W[j])>>>0,u=((r(a,2)^r(a,13)^r(a,22))+((a&b)^(a&c)^(b&c)))>>>0;[a,b,c,d,e,f,g,h]=[(t+u)>>>0,a,b,c,(d+t)>>>0,e,f,g]}[a,b,c,d,e,f,g,h].forEach((v,i)=>H[i]=(H[i]+v)>>>0)}return H.map(x=>x.toString(16).padStart(8,"0")).join("")}

function audit(compile,sha,corpus,registry,peer) {
const bit=i=>1n<<BigInt(i),par=x=>{let z=0;while(x){x&=x-1n;z^=1}return z},hex=x=>x.toString(16);
function chart(G){
 let P=G.types.length*4,p=Int32Array.from({length:P},(_,i)=>i),s=new Uint8Array(P),stats={finds:0,joins:0,scans:0,tuples:0};
 function find(x){stats.finds++;let v=x,b=0;while(p[v]!==v){b^=s[v];v=p[v];stats.finds++}return[v,b]}
 function join(a,b,t){let [u,x]=find(a),[v,y]=find(b);if(u===v){if((x^y)!==t)throw Error("signed contradiction");return}if(u>v)[u,v]=[v,u];p[v]=u;s[v]=x^y^t}
 let pairs=new Set(),ports=new Set();for(let [a,b,t] of G.edges){let u=a>>2,v=b>>2,k=Math.min(u,v)+":"+Math.max(u,v);if(u===v||pairs.has(k)||ports.has(a)||ports.has(b)||![0,1].includes(t)||a<0||b<0||a>=P||b>=P)throw Error("invalid native");pairs.add(k);ports.add(a);ports.add(b);join(a,b,t)}if(ports.size!==P)throw Error("missing ports");
 G.types.forEach((t,v)=>{if(t==="E")for(let i=1;i<4;i++)join(4*v,4*v+i,0);else if(t!=="B")throw Error("type")});
 let maps=Array.from({length:P},(_,i)=>find(i)),reps=[...new Set(maps.map(x=>x[0]))].sort((a,b)=>a-b),ids=new Map(reps.map((v,i)=>[v,i]));let F=[],D=new Map();
 G.types.forEach((t,v)=>{if(t!=="B")return;let a=maps.slice(4*v,4*v+4).map(([r,b])=>[ids.get(r),b]),scope=[...new Set(a.map(x=>x[0]))].sort((a,b)=>a-b),R=[];for(let w=0;w<2**scope.length;w++){stats.tuples++;if(a.reduce((z,[x,b])=>z+(((w>>scope.indexOf(x))&1)^b),0)===2)R.push(w)}let k=JSON.stringify([scope,R]);if(!D.has(k)){let f={s:scope,R};D.set(k,f);F.push(f)}});
 let elim=[];while(true){let inc=new Map();F.forEach((f,i)=>f.s.forEach(v=>{stats.scans++;if(!inc.has(v))inc.set(v,[]);inc.get(v).push(i)}));let q=[...inc].filter(([v,I])=>I.length<=2&&new Set(I.flatMap(i=>F[i].s).filter(x=>x!==v)).size<=5).sort((a,b)=>a[1].length-b[1].length||a[0]-b[0])[0];if(!q)break;let[v,I]=q,old=I.map(i=>F[i]),scope=[...new Set(old.flatMap(f=>f.s).filter(x=>x!==v))].sort((a,b)=>a-b),T=new Set();for(let a of old[0].R)for(let b of old.length===2?old[1].R:[0]){stats.joins++;let M=new Map(),ok=true;old.forEach((f,i)=>f.s.forEach((x,j)=>{let z=((i?b:a)>>j)&1;if(M.has(x)&&M.get(x)!==z)ok=false;M.set(x,z)}));if(ok)T.add(scope.reduce((w,x,j)=>w|(M.get(x)<<j),0))}let R=[...T].sort((a,b)=>a-b);elim.push({v,old});F=F.filter((f,i)=>!I.includes(i));if(R.length!==2**scope.length)F.push({s:scope,R})}
 let V=[...new Set(F.flatMap(f=>f.s))].sort((a,b)=>a-b),g=V[0],W=V.slice(1),C=[],factors=[];
 for(let f of F){let full=(1<<f.s.length)-1;if(f.R.some(w=>!f.R.includes(w^full)))throw Error("complement");let sc=f.s.filter(v=>v!==g).map(v=>W.indexOf(v)),R=[];for(let w=0;w<=full;w++){if(f.s.includes(g)&&((w>>f.s.indexOf(g))&1))continue;let z=f.s.filter(v=>v!==g).reduce((a,v,j)=>a|(((w>>f.s.indexOf(v))&1)<<j),0);if(f.R.includes(w))R.push(z);else C.push(f.s.filter(v=>v!==g).map(v=>((w>>f.s.indexOf(v))&1?-1:1)*(W.indexOf(v)+1)))}factors.push({s:sc,R})}
 C.sort((a,b)=>a.length-b.length);let clauses=[];for(let c of C)if(!clauses.some(d=>d.every(l=>c.includes(l))))clauses.push(c);
 return {n:W.length,physical:W.map(v=>reps[v]),gauge:reps[g],C:clauses,factors,stats,elim,maps,reps,W,g}
}
function insert(B,x,st){while(x){st.xors++;let i=x.toString(2).length-1;if(B[i])x^=B[i];else{B[i]=x;return}}}
function orth(B,n){let R=[];for(let i=0;i<n;i++)if(!B[i]){let x=bit(i);for(let j=0;j<n;j++)if(B[j]&&par(B[j]&x))x^=bit(j);R.push(x)}return R}
function up(C,g,n,st){let M=new Map();for(let l of g){if(M.has(Math.abs(l))&&M.get(Math.abs(l))!==(l>0))return null;M.set(Math.abs(l),l>0)}while(true){let u=[],D=[];for(let c of C){let r=[],sat=false;for(let l of c){st.reads++;if(!M.has(Math.abs(l)))r.push(l);else if(M.get(Math.abs(l))===(l>0))sat=true}if(sat)continue;if(!r.length)return null;if(r.length===1)u.push(r[0]);D.push(r)}if(!u.length)return {M,D};for(let l of u){if(M.has(Math.abs(l))&&M.get(Math.abs(l))!==(l>0))return null;M.set(Math.abs(l),l>0)}}}
function leaf(a,g,st,withLocal){let u=up(a.C,g,a.n,st);if(!u)return null;let n=a.n,m=2*n,adj=Array.from({length:m},()=>[]),idx=l=>2*(Math.abs(l)-1)+ +(l<0);let C=[...u.D.filter(c=>c.length<=2),...[...u.M].map(([x,b])=>[b?x:-x])];for(let c of C){let x=idx(c[0]),y=idx(c.at(-1));adj[x^1].push(y);adj[y^1].push(x)}
 let R=adj.map((_,i)=>{let S=new Set([i]),q=[i];for(let j=0;j<q.length;j++)for(let v of adj[q[j]]){st.edges++;if(!S.has(v)){S.add(v);q.push(v)}}return S});let E=[];
 for(let i=0;i<n;i++){let p=2*i,q=p^1;if(R[p].has(q)&&R[q].has(p))return null;if(R[p].has(q))insert(E,bit(i),st);if(R[q].has(p))insert(E,bit(i)|bit(n),st);for(let j=i+1;j<n;j++)for(let b=0;b<2;b++){let v=2*j+b;if(R[p].has(v)&&R[v].has(p))insert(E,bit(i)|bit(j)|(b?bit(n):0n),st)}}
 if(withLocal)for(let f of a.factors){let B=[];for(let w of f.R){st.supports++;if(f.s.some((x,j)=>u.M.has(x+1)&&u.M.get(x+1)!==Boolean(w&(1<<j))))continue;insert(B,BigInt(w)|bit(f.s.length),st)}if(!B.some(Boolean))return null;for(let e of orth(B,f.s.length+1)){let q=0n;for(let j=0;j<f.s.length;j++)if(e&bit(j))q|=bit(f.s[j]);if(e&bit(f.s.length))q|=bit(n);insert(E,q,st)}}
 if(withLocal===2){let changed=true;while(changed){let rank=E.filter(Boolean).length;let A=orth(E,n+1),p=A.find(x=>x&bit(n));if(!p)return null;let dirs=A.map(x=>x&bit(n)?x^p:x).filter(Boolean);
 for(let f of a.factors){let project=x=>f.s.reduce((r,v,j)=>r|((x&bit(v))?bit(j):0n),0n),D=[];for(let d of dirs)insert(D,project(d),st);let base=project(p),B=[];
 for(let w of f.R){st.supports++;let z=BigInt(w)^base;while(z){st.xors++;let i=z.toString(2).length-1;if(!D[i])break;z^=D[i]}if(z===0n)insert(B,BigInt(w)|bit(f.s.length),st)}
 if(!B.some(Boolean))return null;for(let e of orth(B,f.s.length+1)){let q=0n;for(let j=0;j<f.s.length;j++)if(e&bit(j))q|=bit(f.s[j]);if(e&bit(f.s.length))q|=bit(n);insert(E,q,st)}
 }changed=E.filter(Boolean).length>rank;
 }}

 let space=orth(E,n+1),point=space.find(x=>x&bit(n));if(!point)return null;return space.map(x=>x&bit(n)?x^point:x).filter(Boolean).concat([point]);
}
function checkTree(tree){let T={};for(let row of tree){let p=T;for(let l of row.g){if(p.end||p.v&&p.v!==Math.abs(l))throw Error("invalid guard split");p.v=Math.abs(l);let k=l>0?"yes":"no";p=p[k]??(p[k]={})}if(p.end||p.v)throw Error("duplicate guard");p.end=true}function visit(p){if(p.end)return 1;if(!p.yes||!p.no)throw Error("uncovered guard");return visit(p.yes)+visit(p.no)}return visit(T)}
function consensus(a,tree,local){let st={reads:0,edges:0,xors:0,supports:0},B=[],closed=0;checkTree(tree);for(let t of tree){let L=leaf(a,t.g,st,local);if(!L){closed++;continue}if(t.closed)throw Error("claimed closed leaf survived");for(let x of L)insert(B,x,st)}return {rows:orth(B,a.n+1).map(hex),basis:B.filter(Boolean).map(hex),closed,leaves:tree.length,stats:st}}

function solve(a,rows,cap=10000){
 let st={reads:0,xors:0,nodes:0},tree=[],n=a.n;
 function close(g){let M=g.slice();for(;;){let u=up(a.C,M,n,st);if(!u)return null;let E=[];for(let r of rows)insert(E,r,st);for(let [i,v] of u.M)insert(E,bit(i-1)|(v?bit(n):0n),st);if(E[ n ]===bit(n)&&orth(E,n+1).every(x=>!(x&bit(n))))return null;let A=orth(E,n+1),p=A.find(x=>x&bit(n));if(!p)return null;let vary=A.reduce((r,x)=>r|(x&bit(n)?x^p:x),0n),added=false;
 for(let i=0;i<n;i++)if(!u.M.has(i+1)&&!(vary&bit(i))){M.push((p&bit(i)?1:-1)*(i+1));added=true}if(!added)return u}
 }
 function visit(g){if(++st.nodes>cap)return "UNKNOWN";let u=close(g);if(!u){tree.push({g,closed:true});return "UNSAT"}
 let counts=Array(n+1).fill(0);for(let c of u.D)for(let l of c)counts[Math.abs(l)]++;let v=counts.reduce((j,x,i)=>x>counts[j]?i:j,0);if(!v){v=Array.from({length:n},(_,i)=>i+1).find(i=>!u.M.has(i))||0}if(!v){tree.push({g,model:[...u.M]});return "SAT"}
 let x=visit([...g,-v]);if(x!=="UNSAT")return x;return visit([...g,v])}
 let result=visit([]);if(result==="UNSAT"){checkTree(tree);for(let t of tree)if(close(t.g))throw Error("refutation leaf")}return{result,stats:st,tree}
}

function nativeWitness(G,a,model){let M=new Map([[a.g,0]]);for(let [v,b] of model)M.set(a.W[v-1],+b);let eliminated=new Set(a.elim.map(x=>x.v));for(let v=0;v<a.reps.length;v++)if(!eliminated.has(v)&&!M.has(v))M.set(v,0);
 for(let t of [...a.elim].reverse()){let hit=false;for(let b=0;b<2;b++){M.set(t.v,b);if(t.old.every(f=>f.R.includes(f.s.reduce((w,x,k)=>w|((M.get(x)??0)<<k),0)))){hit=true;break}}if(!hit)throw Error("witness lift")}
 let x=a.maps.map(([r,b])=>(M.get(a.reps.indexOf(r))??0)^b);for(let [p,q,s] of G.edges)if((x[p]^x[q])!==s)throw Error("edge witness");G.types.forEach((t,v)=>{let u=x.slice(4*v,4*v+4);if(t==="E"?u.some(z=>z!==u[0]):u.reduce((a,b)=>a+b,0)!==2)throw Error("vertex witness")});return x.length}
function makeFront(a,d){let tree=[],st={reads:0,edges:0,xors:0,supports:0};function visit(g,k){let l=leaf(a,g,st,false);if(!l){tree.push({g,closed:"UP-or-SCC"});return}let u=up(a.C,g,a.n,st),cnt=Array(a.n+1).fill(0);for(let c of u.D)for(let x of c)cnt[Math.abs(x)]++;let v=cnt.reduce((j,x,i)=>x>cnt[j]?i:j,0);if(!v||k===d||!u.D.some(c=>c.length>2)){tree.push({g});return}visit([...g,-v],k+1);visit([...g,v],k+1)}visit([],0);return{tree,st}}
let results=[];for(let n of [6,10,14]){let seed=1234567+n,rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};let C=[];for(let k=0;k<4*n;k++){let v=[];while(v.length<3){let t=1+rand()%n;if(!v.includes(t))v.push(t)}let c=v.map(t=>rand()&256?t:-t);if(c.every(t=>t<0))c[0]=-c[0];C.push(c)}
 for(let label of ["SAT","UNSAT"]){let D=C.slice();if(label==="UNSAT")for(let w=0;w<8;w++)D.push([1,2,3].map((v,k)=>w&(1<<k)?-v:v));let I={nvars:n,dimacs:"p cnf "+n+" "+D.length+"\n"+D.map(c=>c.join(" ")+" 0").join("\n")+"\n"},G=compile(I).network,a=chart(G),front=makeFront(a,4),hybrid=consensus(a,front.tree,2),baseline=solve(a,[]),h=solve(a,hybrid.rows.map(x=>BigInt("0x"+x)));if(baseline.result!==label||h.result!==label)throw Error("control result");let ports=label==="SAT"?nativeWitness(G,a,h.tree.at(-1).model):0;results.push({n,label,N:(JSON.stringify(G)+"\n").length*8,sha:sha(JSON.stringify(G)+"\n"),chart:a.n,front:front.st,rank:hybrid.rows.length,closed:hybrid.closed,baseline:baseline.stats,hybrid:h.stats,verifiedPorts:ports,dimacs:I.dimacs})}}
return results
}

console.log(JSON.stringify(audit(compile,sha,null,null,null),null,2));
