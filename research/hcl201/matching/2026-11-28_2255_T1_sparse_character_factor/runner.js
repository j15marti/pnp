function sha(s){
  const K=[],H=[];for(let p=2;K.length<64;p++){let prime=true;for(let i=2;i*i<=p;i++)if(p%i===0){prime=false;break}if(prime){if(H.length<8)H.push((Math.sqrt(p)%1*4294967296)|0);K.push((Math.cbrt(p)%1*4294967296)|0)}}
  const n=s.length, a=new Uint8Array(Math.ceil((n+9)/64)*64);for(let i=0;i<n;i++){if(s.charCodeAt(i)>127)throw Error("nonASCII");a[i]=s.charCodeAt(i)}a[n]=128;let bits=n*8;for(let i=0;i<8;i++){a[a.length-1-i]=bits%256;bits=Math.floor(bits/256)}
  const w=new Int32Array(64), R=(x,n)=>(x>>>n)|(x<<(32-n));
  for(let o=0;o<a.length;o+=64){for(let i=0;i<16;i++)w[i]=(a[o+4*i]<<24)|(a[o+4*i+1]<<16)|(a[o+4*i+2]<<8)|a[o+4*i+3];for(let i=16;i<64;i++){let x=w[i-15],y=w[i-2];w[i]=(w[i-16]+(R(x,7)^R(x,18)^(x>>>3))+w[i-7]+(R(y,17)^R(y,19)^(y>>>10)))|0}
  let [A,B,C,D,E,F,G,J]=H;for(let i=0;i<64;i++){let t=(J+(R(E,6)^R(E,11)^R(E,25))+((E&F)^(~E&G))+K[i]+w[i])|0, u=((R(A,2)^R(A,13)^R(A,22))+((A&B)^(A&C)^(B&C)))|0;[A,B,C,D,E,F,G,J]=[(t+u)|0,A,B,C,(D+t)|0,E,F,G]}[A,B,C,D,E,F,G,J].forEach((x,i)=>H[i]=(H[i]+x)|0)}
  return H.map(x=>(x>>>0).toString(16).padStart(8,"0")).join("")
}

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
 const seen=new Set(),ports=new Set();for(const [a,b,s] of edges){let u=Math.floor(a/4),v=Math.floor(b/4),key=Math.min(u,v)+":"+Math.max(u,v);if(u===v||seen.has(key)||ports.has(a)||ports.has(b)||![0,1].includes(s))throw Error("not simple signed 4-regular");seen.add(key);ports.add(a);if(ports.has(b))throw Error("port");ports.add(b)}
 if(used.some(x=>x!==4)||ports.size!==4*types.length)throw Error("degree");
 return {network:{format:"STRICT-EB4-v1",types,edges},source_map:{original_n:n,ternary_clauses:F,original_clause_ids:parents,representative_ports:reps,vertex_provenance:owners}};
}

function chart(g){
 const n=g.types.length*4,p=Int32Array.from({length:n},(_,i)=>i),z=new Uint8Array(n),sz=new Int32Array(n).fill(1);
 function find(i){if(p[i]===i)return [i,0];let [r,s]=find(p[i]);z[i]^=s;p[i]=r;return[r,z[i]]}
 function join(a,b,s){let [x,u]=find(a),[y,v]=find(b);if(x===y)return (u^v)===s;if(sz[x]<sz[y])[x,y]=[y,x];p[y]=x;z[y]=u^v^s;sz[x]+=sz[y];return true}
 for(const [a,b,s] of g.edges)if(!join(a,b,s))return {bad:true};
 for(let i=0;i<g.types.length;i++)if(g.types[i]==="E")for(let j=1;j<4;j++)if(!join(4*i,4*i+j,0))return {bad:true};
 const roots=new Map(),ports=Array.from({length:n},(_,i)=>{let [r,s]=find(i);if(!roots.has(r))roots.set(r,roots.size);return [roots.get(r),s]});
 const raw=[];for(let i=0;i<g.types.length;i++)if(g.types[i]==="B")raw.push({id:i,lits:ports.slice(4*i,4*i+4)});
 const groups=new Map();for(const r of raw){let l=r.lits.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);let c=l.map(([v,s])=>[v,s^1]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);let key=[JSON.stringify(l),JSON.stringify(c)].sort()[0];if(!groups.has(key))groups.set(key,{lits:JSON.parse(key),ids:[]});groups.get(key).ids.push(r.id)}
 return {n:roots.size,ports,raw,rows:[...groups.values()]};
}

function tables(ch){
 return ch.rows.map(r=>{let v=[...new Set(r.lits.map(x=>x[0]))].sort((a,b)=>a-b), a=[];for(let w=0;w<(1<<v.length);w++)if(r.lits.reduce((s,[x,b])=>s+(((w>>v.indexOf(x))&1)^b),0)===2)a.push(w);return {v,a,ids:r.ids}});
}

function project(T){let lifts=[],removed=0;
 for(;;){const cnt=new Map();for(const t of T)for(const x of t.v)cnt.set(x,(cnt.get(x)||0)+1);let change=false;T=T.map(t=>{let keep=t.v.filter(x=>cnt.get(x)>1);if(keep.length===t.v.length)return t;change=true;removed+=t.v.length-keep.length;lifts.push(t);const a=[...new Set(t.a.map(w=>keep.reduce((s,x,i)=>s|(((w>>t.v.indexOf(x))&1)<<i),0)))];return {v:keep,a,ids:t.ids}});if(!change)break}return {T,lifts,removed}}

function search(T,n,cap=20000){
 let nodes=0,visits=0;const order=new Int32Array(n);T.forEach(t=>t.v.forEach(x=>order[x]++));
 function close(d){let change=true;while(change){change=false;for(let i=0;i<T.length;i++){let {v,a}=T[i],m=0,s=new Int32Array(v.length);for(const w of a){visits++;let ok=true;for(let j=0;j<v.length;j++)if(!(d[v[j]]&(1<<((w>>j)&1)))){ok=false;break}if(ok){m++;for(let j=0;j<v.length;j++)s[j]|=1<<((w>>j)&1)}}if(!m)return i;for(let j=0;j<v.length;j++){let x=v[j],k=d[x]&s[j];if(k!==d[x]){d[x]=k;change=true}}}}return -1}
 function rec(d){if(++nodes>cap)return {unknown:true};let k=close(d);if(k>=0)return {leaf:k};let v=-1;for(let i=0;i<n;i++)if(d[i]===3&&order[i]&&(v<0||order[i]>order[v]))v=i;if(v<0)return {sat:Array.from(d,x=>x===2?1:0)};let a=d.slice();a[v]=1;let left=rec(a);if(left.sat||left.unknown)return left;a=d.slice();a[v]=2;let right=rec(a);if(right.sat||right.unknown)return right;return {v,left,right}}
 const d=new Uint8Array(n).fill(3), root=d.slice(),conflict=close(root),forced=Array.from(root).filter(x=>x!==3).length;let tree=rec(d);
 return {tree,nodes,visits,forced,rootConflict:conflict,status:tree.sat?"SAT":tree.unknown?"UNKNOWN":"UNSAT"};
}

function replay(T,n,tree){
 let checks=0,nodes=0;
 function rec(t,a){nodes++;let changed=true;while(changed){changed=false;for(let i=0;i<T.length;i++){const row=T[i];const live=row.a.filter(w=>{checks++;return row.v.every((x,j)=>a[x]===-1||a[x]===((w>>j)&1))});if(!live.length)return true;for(let j=0;j<row.v.length;j++){const x=row.v[j],b=(live[0]>>j)&1;if(a[x]===-1&&live.every(w=>((w>>j)&1)===b)){a[x]=b;changed=true}}}}if(t.leaf!==undefined||t.v===undefined||a[t.v]!==-1)return false;let b=a.slice();b[t.v]=0;a[t.v]=1;return rec(t.left,b)&&rec(t.right,a)}
 return {ok:rec(tree,new Int8Array(n).fill(-1)),checks,nodes};
}

function lift(ch,g,pr,x){
 for(let i=pr.lifts.length-1;i>=0;i--){const t=pr.lifts[i]; // only coordinates present in subsequent tables are constrained; track known values outside private coordinates
  let keep=t.v.filter(v=>x[v]!==-1);let w=t.a.find(w=>keep.every(v=>((w>>t.v.indexOf(v))&1)===x[v]));if(w===undefined)throw Error("lift");t.v.forEach((v,j)=>x[v]=(w>>j)&1)
 }
 x=x.map(v=>v<0?0:v);const p=ch.ports.map(([v,s])=>x[v]^s);
 let ok=g.edges.every(([a,b,s])=>(p[a]^p[b])===s)&&g.types.every((t,i)=>{let a=p.slice(4*i,4*i+4);return t==="E"?a.every(x=>x===a[0]):a.reduce((s,x)=>s+x,0)===2});return {ok,port_bits:p.join(""),checks:g.edges.length+g.types.length}
}

function sparse(ch,cap=10_000_000){
 const n=ch.n, basis=new Map(),one=1n<<BigInt(n), mask=one-1n, bit=i=>1n<<BigInt(i), mod=x=>(x%3+3)%3;
 let xorOps=0,fieldOps=0,proof=[],admissions=[],stats=[];
 function red(x){for(const [p,b] of basis)if(x&bit(p)){x^=b;xorOps++}return x}
 function add(x,origin){x=red(x);if(!(x&mask))return x===one?-1:0;let p=0;while(!(x&bit(p)))p++;basis.set(p,x);proof.push({origin,row:x.toString(16),pivot:p});return 1}
 const char=(l,r)=>bit(l[0])^bit(r[0])^((l[1]^r[1])?one:0n);
 for(const row of ch.rows){let v=0n;for(const [x,s] of row.lits)v^=bit(x)^(s?one:0n);if(add(v,{owner:row.ids})<0)return {status:"UNSAT",proof,admissions,stats,xorOps,fieldOps}}
 const ownerRank=basis.size;
 for(let round=0;round<=n;round++){
  let keys=new Map(),forms=[],eqs=[];
  for(const row of ch.rows){let e=new Map(),rhs=2;for(let j=1;j<4;j++){let f=red(char(row.lits[0],row.lits[j])),neg=Boolean(f&one),k=f&mask;if(!k){rhs-=Number(neg);continue}if(!keys.has(k)){keys.set(k,forms.length);forms.push(k)}let i=keys.get(k);e.set(i,mod((e.get(i)||0)+(neg?-1:1)));if(!e.get(i))e.delete(i);if(neg)rhs--}eqs.push({e,b:mod(rhs),owner:row.ids})}
  const piv=new Map();let inconsistent=false;
  function combine(a,b,c){for(const [i,v] of b.e){let s=mod((a.e.get(i)||0)-c*v);if(s)a.e.set(i,s);else a.e.delete(i);fieldOps++}a.b=mod(a.b-c*b.b)}
  for(const r of eqs){for(const [p,q] of piv)if(r.e.has(p))combine(r,q,r.e.get(p));if(!r.e.size){if(r.b)inconsistent=true;continue}let p=Math.min(...r.e.keys()),c=r.e.get(p);if(c===2){for(const [i,v] of r.e)r.e.set(i,mod(2*v));r.b=mod(2*r.b)}piv.set(p,r)}
  // insertion order triangular even if pivot index not sorted
  const rr=[...piv.entries()];for(let j=rr.length-1;j>=0;j--)for(let i=0;i<j;i++){let [p,q]=rr[j],r=rr[i][1];if(r.e.has(p))combine(r,q,r.e.get(p))}
  let newRows=0;
  if(inconsistent)return {status:"UNSAT",ownerRank,proof,admissions,stats,xorOps,fieldOps,reason:"GF3 inconsistency"};
  for(const r of piv.values())if(r.e.size<=2){let I=[...r.e.keys()],valid=[];for(let w=0;w<(1<<I.length);w++)if(mod(I.reduce((s,i,j)=>s+r.e.get(i)*((w>>j)&1),0))===r.b)valid.push(w);
   if(!valid.length)return {status:"UNSAT",ownerRank,proof,admissions,stats,xorOps,fieldOps,reason:"nonBoolean short equation"};
   for(let k=1;k<(1<<I.length);k++){let parity=w=>{let t=w&k;return (t&1)^((t>>1)&1)},b=parity(valid[0]);if(!valid.every(w=>parity(w)===b))continue;let f=b?one:0n;I.forEach((i,j)=>{if(k&(1<<j))f^=forms[i]});let res=add(f,{round,form:I.map(i=>forms[i].toString(16)),coeff:I.map(i=>r.e.get(i)),rhs:r.b,parity:k,value:b});if(res<0)return {status:"UNSAT",ownerRank,proof,admissions,stats,xorOps,fieldOps,reason:"GF2 inconsistency"};if(res){newRows++;admissions.push(f.toString(16))}}}
  stats.push({round,chars:forms.length,GF3rank:piv.size,GF2rank:basis.size,newRows});if(!newRows||fieldOps>cap)return {status:"UNKNOWN",ownerRank,proof,admissions,stats,xorOps,fieldOps}
 }
 return {status:"UNKNOWN",ownerRank,proof,admissions,stats,xorOps,fieldOps}
}

function cnfsolve(instance){let n=instance.nvars,T=instance.dimacs.trim().split("\n").slice(1).map((s,i)=>{let l=s.split(/\s+/).map(Number).slice(0,-1),v=[...new Set(l.map(x=>Math.abs(x)-1))],a=[];for(let w=0;w<(1<<v.length);w++)if(l.some(x=>((w>>v.indexOf(Math.abs(x)-1))&1)===(x>0?1:0)))a.push(w);return {v,a,ids:[i+1]}});let r=search(T,n);return {status:r.status,nodes:r.nodes,visits:r.visits,replay:r.status==="UNSAT"?replay(T,n,r.tree):null}}

function feedback(instance){let rows=instance.dimacs.trim().split("\n").slice(1).map(s=>s.split(/\s+/).map(Number).slice(0,-1));let res=[];for(let start of [0,1])for(let mode of [0,1,2]){let x=Array(instance.nvars).fill(start),moves=0,checks=0;function cost(x){let u=0,t=0;for(let c of rows){let k=0,s=0;for(let l of c){let z=x[Math.abs(l)-1]===(l>0?1:0)?(l>0?1:-1):0;k+=z*z;s+=z;checks++}if(!k)u++;else if((s%3+3)%3===0)t++}return [u,t]}let [u,t]=cost(x);for(;;){let best=null;for(let i=0;i<x.length;i++){x[i]^=1;let [v,z]=cost(x);x[i]^=1;if(v<u&&(!best||v<best.v||(mode===2&&v===best.v&&z<best.z)))best={i,v,z}}if(!best)break;x[best.i]^=1;u=best.v;t=best.z;moves++}res.push({start,mode,violations:u,moves,checks})}return res}

function run(instance,reg){
 const G=compile(instance),native=JSON.stringify(G.network)+"\n",map=JSON.stringify(G.source_map)+"\n";
 let auth={N:native.length*8,sha256:sha(native),map_sha256:sha(map),cnf_sha256:sha(instance.dimacs),cnf_N:instance.dimacs.length*8};
 if(auth.sha256!==reg.sha256||auth.N!==reg.N_bits||auth.map_sha256!==reg.source_map_sha256||auth.cnf_sha256!==reg.source_cnf.sha256||auth.cnf_N!==reg.source_cnf.N_bits)throw Error("AUTH "+JSON.stringify(auth));
 // Native work consumes only the network, not the compiler map.
 let ch=chart(G.network);if(ch.bad)throw Error("unexpected signed conflict");
 let T=tables(ch),pr=project(T),sr=search(pr.T,ch.n),rp=sr.status==="UNSAT"?replay(pr.T,ch.n,sr.tree):null;
 let sp=sparse(ch);
 return {id:reg.instance_id,alias:reg.short_id,guard:"EMPTY",residual:"ROOT",auth,chart:{carriers:ch.n,rawRows:ch.raw.length,rows:ch.rows.length,words:T.reduce((s,t)=>s+t.a.length,0),projectedWords:pr.T.reduce((s,t)=>s+t.a.length,0),projectedVars:new Set(pr.T.flatMap(t=>t.v)).size,privateRemoved:pr.removed},native:{status:sr.status,nodes:sr.nodes,visits:sr.visits,forced:sr.forced,replay:rp,tree:sr.tree},sparse:sp,cnf:cnfsolve(instance),feedback:feedback(instance)};
}
module.exports={sha,compile,chart,tables,project,search,replay,lift,sparse,cnfsolve,feedback,run};
