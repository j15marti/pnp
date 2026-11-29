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

function sha256(s){
 const K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
 let h=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];const a=new Uint8Array(Math.ceil((s.length+9)/64)*64);for(let i=0;i<s.length;i++){if(s.charCodeAt(i)>127)throw Error("nonascii");a[i]=s.charCodeAt(i)}a[s.length]=128;new DataView(a.buffer).setUint32(a.length-4,s.length*8);const R=(x,n)=>(x>>>n)|(x<<(32-n)),w=new Uint32Array(64),dv=new DataView(a.buffer);for(let k=0;k<a.length;k+=64){for(let i=0;i<16;i++)w[i]=dv.getUint32(k+4*i);for(let i=16;i<64;i++){let x=w[i-15],y=w[i-2];w[i]=(w[i-16]+(R(x,7)^R(x,18)^(x>>>3))+w[i-7]+(R(y,17)^R(y,19)^(y>>>10)))>>>0}let [A,B,C,D,E,F,G,H]=h;for(let i=0;i<64;i++){let t=(H+(R(E,6)^R(E,11)^R(E,25))+((E&F)^(~E&G))+K[i]+w[i])|0,u=((R(A,2)^R(A,13)^R(A,22))+((A&B)^(A&C)^(B&C)))|0;[A,B,C,D,E,F,G,H]=[(t+u)|0,A,B,C,(D+t)|0,E,F,G]}h=h.map((v,i)=>(v+[A,B,C,D,E,F,G,H][i])>>>0)}return h.map(x=>x.toString(16).padStart(8,"0")).join("")
}

function normalize(g){
 const n=g.types.length*4,adj=Array.from({length:n},()=>[]);let visits=0;
 const add=(i,j,s)=>{adj[i].push([j,s]);adj[j].push([i,s])};for(const [a,b,s] of g.edges)add(a,b,s);g.types.forEach((t,i)=>{if(t==="E")for(let j=1;j<4;j++)add(4*i,4*i+j,0)});
 const root=new Int32Array(n).fill(-1),sign=new Uint8Array(n);let count=0;
 for(let i=0;i<n;i++)if(root[i]<0){root[i]=count++;const queue=[i];for(let k=0;k<queue.length;k++){let a=queue[k];for(const [b,s] of adj[a]){visits++;let v=sign[a]^s;if(root[b]<0){root[b]=root[a];sign[b]=v;queue.push(b)}else if(sign[b]!==v)throw Error("inconsistent wiring")}}}
 const owners=[];g.types.forEach((t,i)=>{if(t==="B")owners.push({id:i,ports:[0,1,2,3].map(j=>[root[4*i+j],sign[4*i+j]])})});return {owners,carriers:count,visits};
}

function parityRank(owners){const piv=new Map();let conflict=false,ops=0;for(const {ports} of owners){let mask=0n,b=0;for(const [v,s] of ports){mask^=1n<<BigInt(v);b^=s}while(mask){ops++;let p=mask.toString(2).length-1;if(!piv.has(p)){piv.set(p,[mask,b]);break}let [m,r]=piv.get(p);mask^=m;b^=r}if(!mask&&b)conflict=true}return {rank:piv.size,conflict,ops}}

function profile(owners,B=2,width=15,limit=4000000,metric="E"){
 const INF=1000000000,S=B+1;let factors=[],steps=0,words=0,transitions=0,peak=0,scan=0,order=[];
 const merge=(a,b)=>Array.from(new Set([...a,...b])).sort((a,b)=>a-b);
 const addCost=(x,y)=>x>=INF||y>=INF?INF:x+y;
 for(const o of owners){const v=[...new Set(o.ports.map(p=>p[0]))].sort((a,b)=>a-b);let t=new Int32Array(2**v.length*S).fill(INF);for(let x=0;x<2**v.length;x++){words++;let h=0;for(const [a,s] of o.ports)h+=((x>>v.indexOf(a))&1)^s;let d=h&1,e=(h-2)**2;if(d<=B)t[x*S+d]=metric==="E"?e:Number(h!==2)}factors.push({v,t})}
 const live=new Set(factors.flatMap(f=>f.v));const initial=live.size;
 while(live.size){
  let best=null;
  for(const x of live){let u=[];for(const f of factors){scan++;if(f.v.includes(x))u=merge(u,f.v)}if(!best||u.length<best.u.length||u.length===best.u.length&&x<best.x)best={x,u};}
  const {x,u}=best;if(u.length>width)return {status:"UNKNOWN_WIDTH",initial,remaining:live.size,required:u.length,steps,words,transitions,scan,peak,order};
  const hit=factors.filter(f=>f.v.includes(x)), rest=factors.filter(f=>!f.v.includes(x));
  const out=u.filter(y=>y!==x),xp=u.indexOf(x),t=new Int32Array(2**out.length*S).fill(INF);
  const maps=hit.map(f=>f.v.map(y=>u.indexOf(y)));let W=2**u.length;
  if(transitions+W*hit.length*S*S>limit)return {status:"UNKNOWN_BUDGET",initial,remaining:live.size,required:u.length,steps,words,transitions,scan,peak,order};
  peak=Math.max(peak,t.length);let a=new Int32Array(S),b=new Int32Array(S);
  for(let w=0;w<W;w++){words++;a.fill(INF);a[0]=0;
   for(let j=0;j<hit.length;j++){let ix=0;for(let k=0;k<maps[j].length;k++)ix|=((w>>maps[j][k])&1)<<k;b.fill(INF);for(let d=0;d<=B;d++)for(let q=0;q<=B-d;q++){transitions++;let z=addCost(a[d],hit[j].t[ix*S+q]);if(z<b[d+q])b[d+q]=z}[a,b]=[b,a]}
   let ix=(w&((1<<xp)-1))|((w>>(xp+1))<<xp);for(let d=0;d<=B;d++)if(a[d]<t[ix*S+d])t[ix*S+d]=a[d];
  }
  factors=[...rest,{v:out,t}];live.delete(x);steps++;order.push(x);
 }
 let a=new Int32Array(S).fill(INF);a[0]=0;for(const f of factors){let b=new Int32Array(S).fill(INF);for(let d=0;d<=B;d++)for(let q=0;q<=B-d;q++){transitions++;let z=addCost(a[d],f.t[q]);if(z<b[d+q])b[d+q]=z}a=b}
 return {status:"EXACT",initial,remaining:0,steps,words,transitions,scan,peak,order,profile:[...a].map(x=>x>=INF?null:x)};
}

function brute(owners,B){let n=Math.max(...owners.flatMap(o=>o.ports.map(p=>p[0])))+1,a=Array(B+1).fill(null),v=Array(B+1).fill(null),me=Infinity,md=Infinity,mv=Infinity;for(let w=0;w<2**n;w++){let E=0,D=0,V=0;for(const o of owners){let h=o.ports.reduce((h,[i,s])=>h+(((w>>i)&1)^s),0);E+=(h-2)**2;D+=h&1;V+=Number(h!==2)}me=Math.min(me,E);md=Math.min(md,D);mv=Math.min(mv,V);if(D<=B){a[D]=a[D]===null?E:Math.min(a[D],E);v[D]=v[D]===null?V:Math.min(v[D],V)}}return {E:a,V:v,me,md,mv}}

function runControls(){let seed=1109,r=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0),random=0,growth=[];
 for(let t=0;t<180;t++){let n=2+r()%7,m=1+r()%9,owners=Array.from({length:m},(_,id)=>({id,ports:Array.from({length:4},()=>[r()%n,(r()>>>16)&1])}));let b=brute(owners,2),p=profile(owners,2,12,4000000,"E"),q=profile(owners,2,12,4000000,"V");if(JSON.stringify(p.profile)!==JSON.stringify(b.E)||JSON.stringify(q.profile)!==JSON.stringify(b.V))throw Error("control mismatch");random++}
 for(let k of [4,8,16,32,64,128,256])for(let yes of [false,true]){let owners=Array.from({length:k},(_,i)=>({id:i,ports:[[0,0],[0,0],[0,yes?1:0],[i+1,0]]}));let p=profile(owners,2,12,4000000,"E"),q=profile(owners,2,12,4000000,"V");if(p.status!=="EXACT"||q.status!=="EXACT"||q.profile[0]!== (yes?0:k))throw Error("growth");growth.push({k,yes,E:p.profile,V:q.profile,transitions:p.transitions,words:p.words,scan:p.scan,peak:p.peak})}
 return {random,growth};
}
const fs=require("node:fs");const registry=JSON.parse(fs.readFileSync(process.argv[2],"utf8")),corpus=JSON.parse(fs.readFileSync(process.argv[3],"utf8"));const native=[];for(const id of ["JOINT-24","RANDOM-3CNF-40"]){const source=corpus.instances.find(x=>x.id===id),ref=registry.instances.find(x=>x.alias==="EB-"+id),g=compile(source),s=JSON.stringify(g.network)+"\n",hash=sha256(s);if(hash!==ref.sha256||s.length*8!==ref.N_bits||sha256(source.dimacs)!==ref.source_cnf.sha256)throw Error("auth "+id);const norm=normalize(g.network);native.push({id,hash,N:s.length*8,sourceHash:sha256(source.dimacs),chartHash:sha256(JSON.stringify(norm.owners)),owners:norm.owners.length,carriers:norm.carriers,visits:norm.visits,parity:parityRank(norm.owners),p:profile(norm.owners,2,15,4000000,"E"),q:profile(norm.owners,2,15,4000000,"V")});}console.log(JSON.stringify({native,controls:runControls()},null,2));