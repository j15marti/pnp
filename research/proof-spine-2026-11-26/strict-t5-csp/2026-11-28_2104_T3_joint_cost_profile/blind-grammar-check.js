function sha(s){let H=[],K=[];for(let p=2;K.length<64;p++){let ok=true;for(let j=2;j*j<=p;j++)if(p%j===0){ok=false;break}if(ok){if(H.length<8)H.push((Math.sqrt(p)%1*4294967296)|0);K.push((Math.cbrt(p)%1*4294967296)|0)}}const ro=(x,n)=>(x>>>n)|(x<<(32-n));let n=s.length,buf=new Uint8Array(Math.ceil((n+9)/64)*64);for(let i=0;i<n;i++)buf[i]=s.charCodeAt(i);buf[n]=128;for(let i=0;i<8;i++)buf[buf.length-1-i]=Math.floor(n*8/256**i)%256;let w=new Int32Array(64);for(let o=0;o<buf.length;o+=64){for(let i=0;i<16;i++)w[i]=(buf[o+4*i]<<24)|(buf[o+4*i+1]<<16)|(buf[o+4*i+2]<<8)|buf[o+4*i+3];for(let i=16;i<64;i++){let a=w[i-15],b=w[i-2];w[i]=(w[i-16]+(ro(a,7)^ro(a,18)^(a>>>3))+w[i-7]+(ro(b,17)^ro(b,19)^(b>>>10)))|0}let [a,b,c,d,e,f,g,h]=H;for(let i=0;i<64;i++){let t=(h+(ro(e,6)^ro(e,11)^ro(e,25))+((e&f)^(~e&g))+K[i]+w[i])|0,u=((ro(a,2)^ro(a,13)^ro(a,22))+((a&b)^(a&c)^(b&c)))|0;h=g;g=f;f=e;e=(d+t)|0;d=c;c=b;b=a;a=(t+u)|0}H=[a,b,c,d,e,f,g,h].map((x,i)=>(x+H[i])|0)}return H.map(x=>(x>>>0).toString(16).padStart(8,"0")).join("")}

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

function check({sha,compile},reg,corp,raw){
const R=JSON.parse(reg),C=JSON.parse(corp),data=JSON.parse(raw);let out=[];
for(let item of data){
 let ins=C.instances.find(x=>x.id===item.id);
 if(!ins){let n=Number(item.id.split("-")[1]),cs=Array.from({length:n/3},(_,i)=>`${3*i+1} ${3*i+2} ${3*i+3} 0`);if(item.id.startsWith("NO"))cs=cs.concat(Array.from({length:7},(_,w)=>[1,2,3].map((v,i)=>((w+1)>>i)&1?-v:v).join(" ")+" 0"));ins={id:item.id,nvars:n,dimacs:`p cnf ${n} ${cs.length}\n${cs.join("\n")}\n`}}
 const G=compile(ins),g=G.network,b=JSON.stringify(g)+"\n",id=sha(b),N=b.length*8; if(id!==item.hash||N!==item.N||sha(ins.dimacs)!==item.cnf||sha(JSON.stringify(G.source_map)+"\n")!==item.map)throw Error("identity");const e=R.instances.find(x=>x.alias==="EB-"+item.id);if(e&&(e.sha256!==id||e.N_bits!==N))throw Error("registry");
 // Independent signed DSU, union by size; derive canonical minimum port afterward.
 let n=4*g.types.length,P=Int32Array.from({length:n},(_,i)=>i),S=new Uint8Array(n),sz=new Int32Array(n).fill(1),findOps=0,unions=0;
 function find(a){let r=a,z=0;while(P[r]!==r){findOps++;z^=S[r];r=P[r]}return [r,z]}
 function link(a,b,s){unions++;let [u,x]=find(a),[v,y]=find(b);if(u===v){if((x^y)!==s)throw Error("signed graph");return}if(sz[u]<sz[v]){[u,v]=[v,u]}P[v]=u;S[v]=x^y^s;sz[u]+=sz[v]}
 for(let [u,v,s] of g.edges)link(u,v,s);for(let i=0;i<g.types.length;i++)if(g.types[i]==="E")for(let j=1;j<4;j++)link(4*i,4*i+j,0);
 let mins=new Map();for(let i=0;i<n;i++){let [r,z]=find(i);if(!mins.has(r))mins.set(r,[i,z])}let roots=[],signs=[];for(let i=0;i<n;i++){let [r,z]=find(i),[a,t]=mins.get(r);roots.push(a);signs.push(z^t)}
 let owner=new Set(),inside=new Set(),outer=new Set(),rowChecks=0,local=0;
 const actual=p=>[roots[p],signs[p]],sig=a=>a.map(x=>x.join(":")).sort().join(",");
 const verifyTerm=t=>{rowChecks++;if(t.r!==roots[t.p]||t.s!==signs[t.p])throw Error("term")};
 for(let row of item.rows){
   const [a,b,c]=row.input;for(let t of [a,b,c,row.z,row.u,row.v,row.anchor])verifyTerm(t);
   if(row.anchor.r!==item.anchor)throw Error("anchor");
   for(let t of [row.z,row.u,row.v]){if(inside.has(t.r))throw Error("private reuse");inside.add(t.r)}for(let t of row.input)outer.add(t.r);
   let f=sig([actual(a.p),actual(b.p),actual(row.z.p),actual(row.u.p)]),s=sig([ [row.z.r,row.z.s^1],actual(c.p),actual(row.anchor.p),actual(row.v.p)]);
   for(let [vs,expect] of [[row.first,f],[row.second,s]]){if(vs.length!==2)throw Error("copies");for(let v of vs){if(owner.has(v)||g.types[v]!=="B")throw Error("owner");owner.add(v);let q=sig([0,1,2,3].map(j=>actual(4*v+j)));rowChecks+=4;if(q!==expect)throw Error("balance semantics")}}
   if(JSON.stringify(row.clause)!==JSON.stringify(row.input.map(t=>[t.r,t.s^row.anchor.s])))throw Error("clause");
   // Complete local cost table including both gauges and every tag.
   for(let f=0;f<2;f++)for(let w=0;w<8;w++)for(let d=0;d<2;d++){let k=(w&1)+((w>>1)&1)+((w>>2)&1),x=(w&1)^f,y=((w>>1)&1)^f,z0=((w>>2)&1)^f,best=Infinity;for(let t=0;t<8;t++){local++;let z=t&1,u=(t>>1)&1,v=t>>2;if((u^v)!==d)continue;let cost=2*(+(x+y+z+u!==2)+ +(1-z+z0+f+v!==2));best=Math.min(best,cost)}if(best!==2*Number(k===0||d!==Number(k===2)))throw Error("local")}
 }
 if(owner.size!==g.types.filter(t=>t==="B").length||inside.has(item.anchor)||outer.has(item.anchor)||[...inside].some(x=>outer.has(x))||inside.size!==3*item.rows.length||JSON.stringify([...outer].sort((a,b)=>a-b))!==JSON.stringify(item.ext)||JSON.stringify([...inside].sort((a,b)=>a-b))!==JSON.stringify(item.internal))throw Error("cover");
 // Separate proof replay: direct partial-clause evaluation, full tree cover.
 let F=item.rows.map(r=>r.clause.map(([v,s])=>[v,s^1])),nodes=0,lits=0;
 function up(a){for(;;){let change=false;for(let c of F){let sat=false,free=new Map();for(let [v,b] of c){lits++;if(a.has(v)){if(a.get(v)===b)sat=true}else{if(free.has(v)&&free.get(v)!==b)sat=true;free.set(v,b)}}if(sat)continue;if(!free.size)return false;if(free.size===1){let [v,b]=free.entries().next().value;a.set(v,b);change=true}}if(!change)return true}}
 function replay(t,a){nodes++;if(!up(a))return true;if(!t||!outer.has(t[0]))return false;if(a.has(t[0]))return replay(t[a.get(t[0])+1],a);return replay(t[1],new Map([...a,[t[0],0]]))&&replay(t[2],new Map([...a,[t[0],1]]))}
 let result=item.decision.status,verified=false,witnessHash=null;
 if(result==="UNSAT")verified=replay(item.decision.proof,new Map());
 else if(result==="SAT"){let a=new Map(item.ext.map((v,i)=>[v,item.decision.word[i]]));a.set(item.anchor,0);for(let r of item.rows){let f=signs[r.anchor.p],x=r.input.map(t=>a.get(t.r)^t.s);let hit=false;for(let t=0;t<8;t++){let z=t&1,u=(t>>1)&1,v=t>>2;if(x[0]+x[1]+z+u===2&&1-z+x[2]+f+v===2){a.set(r.z.r,z^r.z.s);a.set(r.u.r,u^r.u.s);a.set(r.v.r,v^r.v.s);hit=true;break}}if(!hit)throw Error("lift")}
  let bits=roots.map((r,i)=>(a.get(r)??0)^signs[i]);verified=g.edges.every(([u,v,s])=>(bits[u]^bits[v])===s)&&g.types.every((t,i)=>{let q=bits.slice(4*i,4*i+4);return t==="E"?q.every(z=>z===q[0]):q.reduce((a,b)=>a+b,0)===2});witnessHash=sha(bits.join(""))}
 if(!verified)throw Error("decision");
 out.push({id:item.id,hash:id,N,result,verified,unions,findOps,rowChecks,local,nodes,lits,witnessHash,physicalVertices:g.types.length,physicalEdges:g.edges.length});
}
return out;
}
const fs=require('node:fs'); console.log(JSON.stringify(check({sha,compile},...process.argv.slice(2,5).map(p=>fs.readFileSync(p,'utf8'))),null,2));
