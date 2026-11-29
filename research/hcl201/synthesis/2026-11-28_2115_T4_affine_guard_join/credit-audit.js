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

function sha(s){
const K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
let H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];let n=s.length,L=Math.ceil((n+9)/64)*64;const b=new Uint8Array(L);for(let i=0;i<n;i++){if(s.charCodeAt(i)>127)throw Error("non ASCII");b[i]=s.charCodeAt(i)}b[n]=128;let bitlen=BigInt(n)*8n;for(let i=0;i<8;i++){b[L-1-i]=Number(bitlen&255n);bitlen>>=8n}const W=new Uint32Array(64),rr=(x,n)=>(x>>>n)|(x<<(32-n));
for(let p=0;p<L;p+=64){for(let i=0;i<16;i++)W[i]=(b[p+4*i]<<24)|(b[p+4*i+1]<<16)|(b[p+4*i+2]<<8)|b[p+4*i+3];for(let i=16;i<64;i++){let a=W[i-15],c=W[i-2];W[i]=W[i-16]+(rr(a,7)^rr(a,18)^(a>>>3))+W[i-7]+(rr(c,17)^rr(c,19)^(c>>>10))}
let [a,c,d,e,f,g,h,j]=H;for(let i=0;i<64;i++){let t=(j+(rr(f,6)^rr(f,11)^rr(f,25))+((f&g)^(~f&h))+K[i]+W[i])|0,u=((rr(a,2)^rr(a,13)^rr(a,22))+((a&c)^(a&d)^(c&d)))|0;j=h;h=g;g=f;f=(e+t)|0;e=d;d=c;c=a;a=(t+u)|0}H=H.map((v,i)=>(v+[a,c,d,e,f,g,h,j][i])>>>0)}return H.map(v=>v.toString(16).padStart(8,"0")).join("");
}
function norm(G){
let n=4*G.types.length,p=Int32Array.from({length:n},(_,i)=>i),s=new Uint8Array(n);
function find(i){if(p[i]===i)return [i,0];let [r,t]=find(p[i]);s[i]^=t;p[i]=r;return[r,s[i]]}
function union(a,b,k){let [r,u]=find(a),[t,v]=find(b);if(r===t){if((u^v)!==k)throw Error("inconsistent equality");return}if(r>t){[r,t]=[t,r]}p[t]=r;s[t]=u^v^k}
for(const [a,b,k] of G.edges)union(a,b,k);G.types.forEach((t,i)=>{if(t==="E")for(let j=1;j<4;j++)union(4*i,4*i+j,0)});
let map=Array.from({length:n},(_,i)=>find(i)),ids=[...new Set(map.map(x=>x[0]))].sort((a,b)=>a-b),ix=new Map(ids.map((x,i)=>[x,i]));map=map.map(([r,s])=>[ix.get(r),s]);let F=[];
G.types.forEach((t,i)=>{if(t!=="B")return;let P=map.slice(4*i,4*i+4),v=[...new Set(P.map(x=>x[0]))].sort((a,b)=>a-b),a=[];for(let w=0;w<2**v.length;w++)if(P.reduce((z,[x,s])=>z+(((w>>v.indexOf(x))&1)^s),0)===2)a.push(w);F.push({v,a,own:[i]})});
return {ids,map,F};
}
function meter(limit=40000000){return {n:0,limit,t(k=1){this.n+=k;if(this.n>this.limit)throw Error("CAP")}}}
function proj(w,from,to){let q=0;for(let i=0;i<to.length;i++)q|=((w>>from.indexOf(to[i]))&1)<<i;return q}
function reduce(F,n,M){let fs=F.map(f=>({...f})),steps=[];const dedup=()=>{let d=new Map();for(let f of fs){let k=f.v.join(",")+":"+f.a.join(",");if(d.has(k))d.get(k).own.push(...f.own);else d.set(k,{...f,own:[...f.own]})}fs=[...d.values()]};dedup();let initial=fs.length;
while(true){let occ=Array.from({length:n},()=>[]);fs.forEach((f,i)=>f.v.forEach(x=>occ[x].push(i)));let choice=-1,js,v;for(let x=0;x<n;x++){let j=occ[x];if(!j.length||j.length>2)continue;let vv=[...new Set(j.flatMap(i=>fs[i].v))].sort((a,b)=>a-b);if(vv.length>10)continue;choice=x;js=j;v=vv;break}if(choice<0)break;
let picked=js.map(i=>fs[i]),out=v.filter(x=>x!==choice),a=[],lift={};for(let w=0;w<2**v.length;w++){let ok=true;for(const f of picked){M.t();if(!f.a.includes(proj(w,v,f.v))){ok=false;break}}if(ok){let r=proj(w,v,out);if(!(r in lift)){a.push(r);lift[r]=(w>>v.indexOf(choice))&1}}}
a.sort((a,b)=>a-b);steps.push({x:choice,v:out,lift,picked});fs=fs.filter((_,i)=>!js.includes(i));fs.push({v:out,a,own:picked.flatMap(f=>f.own)});dedup()}
return {fs,steps,initial};
}
function close(F,n,guard,M){let D=new Uint8Array(n).fill(3);for(let [x,b] of guard)D[x]=1<<b;let ch=true;while(ch){ch=false;for(let f of F){let live=[],a=new Uint8Array(f.v.length);for(let w of f.a){M.t();if(f.v.every((x,i)=>D[x]&(1<<((w>>i)&1)))){live.push(w);f.v.forEach((_,i)=>a[i]|=1<<((w>>i)&1))}}if(!live.length)return null;for(let i=0;i<f.v.length;i++){let x=f.v[i],d=D[x]&a[i];if(d!==D[x]){D[x]=d;ch=true}}}}return D}
function search(F,n,M){let nodes=0;let vars=[...new Set(F.flatMap(f=>f.v))].sort((a,b)=>a-b),freq=new Map(vars.map(x=>[x,F.filter(f=>f.v.includes(x)).length]));function go(g){nodes++;M.t();let D=close(F,n,g,M);if(!D)return {tree:0};let v=vars.filter(x=>D[x]===3).sort((a,b)=>freq.get(b)-freq.get(a)||a-b)[0];if(v===undefined)return {sat:Array.from(D,x=>x===2?1:0)};let l=go([...g,[v,0]]);if(l.sat)return l;let r=go([...g,[v,1]]);if(r.sat)return r;return {tree:[v,l.tree,r.tree]}}return {...go([]),nodes}}
function verifyTree(F,n,t,M,g=[]){if(t===0){let D=Array(n).fill(3);for(let [v,b] of g)D[v]=1<<b;while(true){let E=D.slice();for(const f of F){let good=f.a.filter(w=>{M.t();return f.v.every((v,i)=>D[v]&(1<<((w>>i)&1)))});if(!good.length)return true;for(let i=0;i<f.v.length;i++)E[f.v[i]]&=good.reduce((a,w)=>a|(1<<((w>>i)&1)),0)}if(E.some(x=>!x))return true;if(E.every((v,i)=>v===D[i]))return false;D=E}}return Array.isArray(t)&&t.length===3&&verifyTree(F,n,t[1],M,[...g,[t[0],0]])&&verifyTree(F,n,t[2],M,[...g,[t[0],1]])}
function lift(G,normal,R,x){for(let st of R.steps.slice().reverse()){let w=st.v.reduce((a,v,i)=>a|(x[v]<<i),0);if(!(w in st.lift))throw Error("lift");x[st.x]=st.lift[w]}let p=normal.map.map(([v,s])=>x[v]^s);return G.edges.every(([a,b,s])=>(p[a]^p[b])===s)&&G.types.every((t,i)=>{let q=p.slice(4*i,4*i+4);return t==="B"?q.reduce((a,b)=>a+b,0)===2:q.every(v=>v===q[0])})}
function semijoin(F,guard,M){let A=F.map(f=>({...f,a:f.a.filter(w=>guard.every(([x,b])=>!f.v.includes(x)||((w>>f.v.indexOf(x))&1)===b))})),pairs=[];for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++){let S=A[i].v.filter(x=>A[j].v.includes(x));if(S.length)pairs.push([i,j,S])}let ch=true;while(ch){ch=false;for(let [i,j,S] of pairs){let a=A[i],b=A[j];if(!a.a.length||!b.a.length)return null;let ak=new Set(a.a.map(w=>{M.t();return proj(w,a.v,S)})),bk=new Set(b.a.map(w=>{M.t();return proj(w,b.v,S)}));let x=a.a.filter(w=>{M.t();return bk.has(proj(w,a.v,S))}),y=b.a.filter(w=>{M.t();return ak.has(proj(w,b.v,S))});if(x.length!==a.a.length||y.length!==b.a.length){a.a=x;b.a=y;ch=true}}}return A.some(f=>!f.a.length)?null:A}
const parity=x=>{let p=0;while(x){p^=1;x&=x-1}return p};
const bit=i=>1n<<BigInt(i+1);
function basis(rows,M){let B=new Map();for(let x of rows)add(B,x,M);return B}
function red(B,x,M){for(let [k,r] of [...B].sort((a,b)=>b[0]-a[0])){M.t();if(x&(1n<<BigInt(k)))x^=r}return x}
function add(B,x,M){x=red(B,x,M);if(!x)return false;B.set(x.toString(2).length-1,x);return true}
function localRows(F,M){let eq=[];for(let f of F){if(!f.a.length)return [1n];for(let mask=1;mask<2**f.v.length;mask++){let b=parity(mask&f.a[0]);if(f.a.every(w=>{M.t();return parity(mask&w)===b})){let r=BigInt(b);f.v.forEach((x,i)=>{if(mask&(1<<i))r|=bit(x)});eq.push(r)}}}return eq}
function join(B,C,M){let Q=new Map(),J=[];for(let x of B.values()){let r=red(C,x,M),z=x;for(let [k,[s,y]] of [...Q].sort((a,b)=>b[0]-a[0])){M.t();if(r&(1n<<BigInt(k))){r^=s;z^=y}}if(!r)J.push(z);else Q.set(r.toString(2).length-1,[r,z])}for(let r of J)if(red(B,r,M)||red(C,r,M))throw Error("bad join");return J}
function pilot(F,n,M){let A=semijoin(F,[],M);if(!A)return {terminal:"UNSAT",rootEmpty:true};let B=basis(localRows(A,M),M),rank=B.size,base=F.reduce((a,f)=>a+f.a.length,0),closed=A.reduce((a,f)=>a+f.a.length,0),log=[];let V=[...new Set(F.flatMap(f=>f.v))].sort((a,b)=>F.filter(f=>f.v.includes(b)).length-F.filter(f=>f.v.includes(a)).length||a-b);
for(let x of V.slice(0,4)){let sides=[];for(let b=0;b<2;b++){let C=semijoin(A,[[x,b]],M);sides.push(C?basis([...B.values(),bit(x)|BigInt(b),...localRows(C,M)],M):basis([1n],M))}let [L,R]=sides,l=L.has(0),r=R.has(0);if(l&&r)return {rank,base,closed,log,terminal:"UNSAT",last:x};let rows=l?[...R.values()]:r?[...L.values()]:join(L,R,M),admitted=[];for(let z of rows)if(add(B,z,M))admitted.push(z.toString(16));log.push({x,childRanks:[L.size,R.size],childEmpty:[l,r],admitted,rank:B.size});if(B.has(0))return {rank,base,closed,log,terminal:"UNSAT"}}
return {rank,base,closed,log,terminal:"UNKNOWN",finalRank:B.size}}
function cnfSolve(I,M){let F=I.dimacs.trimEnd().split("\n").slice(1).map(l=>{let a=l.trim().split(/\s+/).map(Number).slice(0,-1),v=[...new Set(a.map(x=>Math.abs(x)-1))].sort((a,b)=>a-b),rows=[];for(let w=0;w<2**v.length;w++)if(a.some(x=>((w>>v.indexOf(Math.abs(x)-1))&1)===(x>0?1:0)))rows.push(w);return {v,a:rows}});let s=search(F,I.nvars,M);if(s.sat){if(!F.every(f=>f.a.includes(f.v.reduce((a,v,i)=>a|(s.sat[v]<<i),0))))throw Error("bad CNF SAT")}else if(!verifyTree(F,I.nvars,s.tree,M))throw Error("CNF replay");return {nodes:s.nodes,label:s.sat?"SAT":"UNSAT",events:M.n}}
function run(reg,corpus){if(sha("")!=="e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"||sha("abc")!=="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad")throw Error("sha");let results=[];
for(let id of ["JOINT-24","RANDOM-3CNF-40","SAT-CONTROL","UNSAT-CONTROL"]){let I=corpus.instances.find(x=>x.id===id);if(!I){let dimacs=id==="SAT-CONTROL"?"p cnf 3 2\n1 2 3 0\n-1 -2 -3 0\n":"p cnf 3 8\n"+Array.from({length:8},(_,w)=>[1,2,3].map((x,i)=>((w>>i)&1)?-x:x).join(" ")+" 0\n").join("");I={id,nvars:3,dimacs}}
let C=compile(I),s=JSON.stringify(C.network)+"\n",sm=JSON.stringify(C.source_map)+"\n",hash=sha(s),N=s.length*8,cnfhash=sha(I.dimacs),maphash=sha(sm),entry=reg.instances.find(x=>x.alias==="EB-"+id);if(entry&&(entry.sha256!==hash||entry.N_bits!==N||entry.source_cnf.sha256!==cnfhash||entry.source_map_sha256!==maphash))throw Error("auth "+id);
let normal=norm(C.network),M=meter(),R=reduce(normal.F,normal.ids.length,M),projectionEvents=M.n;
let S=meter(),res=search(R.fs,normal.ids.length,S),searchEvents=S.n,V=meter(),verified=res.sat?lift(C.network,normal,R,res.sat.slice()):verifyTree(R.fs,normal.ids.length,res.tree,V);if(!verified)throw Error("native replay");
let P=meter(),p;try{p=pilot(R.fs,normal.ids.length,P)}catch(e){if(e.message!=="CAP")throw e;p={terminal:"UNKNOWN",cap:true}}
let c=cnfSolve(I,meter());results.push({id,hash,N,cnfhash,maphash,guard:"EMPTY",residual:"ROOT",carriers:normal.ids.length,originalCarrierIDs:normal.ids,owners:normal.F.length,ownerIDs:normal.F.flatMap(f=>f.own),initialDedup:R.initial,projectedFactors:R.fs.length,remaining:[...new Set(R.fs.flatMap(f=>f.v))].length,eliminated:R.steps.length,projectionEvents,searchEvents,replayEvents:V.n,searchNodes:res.nodes,decision:res.sat?"SAT":"UNSAT",verified,tree:res.tree??null,sat:res.sat??null,pilot:p,pilotEvents:P.n,cnf:c})}return results}


function credit(corpus,audit){let out=[];for(let id of ["JOINT-24","RANDOM-3CNF-40"]){let I=corpus.instances.find(x=>x.id===id),G=compile(I),n=norm(G.network),M=meter(40000000),B=basis(localRows(n.F,M),M),native=B.size,R=reduce(n.F,n.ids.length,M),A=semijoin(R.fs,[],M);for(let r of localRows(A,M))add(B,r,M);let root=B.size,ad=[];if(id==="JOINT-24")for(let p of audit.verified){let r=BigInt("0x"+p.hex);ad.push({hex:p.hex,newIndependent:add(B,r,M),rank:B.size})}out.push({id,nativeRank:native,combinedRootRank:root,admissions:ad,finalRank:B.size,creditDelta:B.size-root,events:M.n})}return out}

if(typeof require!=="undefined"){const fs=require("node:fs");console.log(JSON.stringify(credit(JSON.parse(fs.readFileSync(process.argv[2],"utf8")),JSON.parse(fs.readFileSync(process.argv[3],"utf8"))),null,2));}
