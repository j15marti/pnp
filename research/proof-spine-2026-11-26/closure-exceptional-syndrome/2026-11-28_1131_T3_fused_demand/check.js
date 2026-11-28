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
function normalize(g){const n=4*g.types.length,adj=Array.from({length:n},()=>[]);let edgeVisits=0;const add=(a,b,s)=>{adj[a].push([b,s]);adj[b].push([a,s])};for(const [a,b,s] of g.edges)add(a,b,s);for(let v=0;v<g.types.length;v++)if(g.types[v]==="E")for(let k=1;k<4;k++)add(4*v,4*v+k,0);const rep=new Int32Array(n).fill(-1),sign=new Uint8Array(n);for(let p=0;p<n;p++)if(rep[p]<0){rep[p]=p;let Q=[p];for(let i=0;i<Q.length;i++){let a=Q[i];for(const [b,s] of adj[a]){edgeVisits++;let z=sign[a]^s;if(rep[b]<0){rep[b]=p;sign[b]=z;Q.push(b)}else if(rep[b]!==p||sign[b]!==z)throw Error("signed conflict")}}}let factors=[],seen=new Set(),wordTests=0;for(let v=0;v<g.types.length;v++)if(g.types[v]==="B"){let ps=[0,1,2,3].map(j=>4*v+j),vs=[...new Set(ps.map(p=>rep[p]))].sort((a,b)=>a-b),rows=[];for(let w=0;w<2**vs.length;w++){wordTests++;if(ps.reduce((a,p)=>a+(((w>>vs.indexOf(rep[p]))&1)^sign[p]),0)===2)rows.push(w)}let key=JSON.stringify([vs,rows]);if(!seen.has(key)){seen.add(key);factors.push({vs,rows})}}return {factors,rep:[...rep],sign:[...sign],edgeVisits,wordTests}}

function project(factors){let fs=factors.slice(),trace=[],tests=0,checks=0;while(true){let idx=new Map();for(let i=0;i<fs.length;i++)for(const v of fs[i].vs){checks++;if(!idx.has(v))idx.set(v,[]);idx.get(v).push(i)}let chosen;for(let [v,ids] of [...idx].sort((a,b)=>a[0]-b[0]))if(ids.length<=2){const scope=[...new Set(ids.flatMap(i=>fs[i].vs))].sort((a,b)=>a-b);if(scope.length<=10){chosen={v,ids,scope};break}}if(!chosen)break;let {v,ids,scope}=chosen,vs=scope.filter(x=>x!==v),parents=ids.map(i=>fs[i]),rows=[],ext=[];for(let w=0;w<2**vs.length;w++){let lift=-1;for(let b=0;b<2;b++){tests++;if(parents.every(f=>f.rows.includes(f.vs.reduce((a,x,j)=>a|((x===v?b:(w>>vs.indexOf(x))&1)<<j),0)))){lift=b;break}}if(lift>=0){rows.push(w);ext.push(lift)}}trace.push({v,vs,rows,ext});fs=fs.filter((_,i)=>!ids.includes(i));if(rows.length!==2**vs.length)fs.push({vs,rows});}return {fs,trace,tests,checks}}




function verify(I,q){
 const G=compile(I),shaN=sha(JSON.stringify(G.network)+"\n");if(shaN!==q.id||8*(JSON.stringify(G.network)+"\n").length!==q.N)throw Error("hash");
 const A=normalize(G.network),P=project(A.factors);if(sha(JSON.stringify(P.fs)+"\n")!==q.chartHash||sha(JSON.stringify([A.rep,A.sign,P.trace])+"\n")!==q.mapHash)throw Error("chart");
 const vs=q.vs,n=vs.length,idx=new Map(vs.map((v,i)=>[v,i])),base=P.fs.map(f=>({v:f.vs.map(x=>idx.get(x)),r:f.rows})),g=idx.get(A.rep[10]),guard=[[g,A.sign[10]]];
 function close(fs,pins,s){let d=Array.from({length:n},()=>[0,1]);for(const [i,b] of pins){d[i]=d[i].filter(x=>x===b);if(!d[i].length)return false}let change=true;
 while(change){change=false;for(let j=fs.length-1;j>=0;j--){let f=fs[j],r=f.r.filter(w=>{if(++s.rows>10000000)throw Error("cap");return f.v.every((i,k)=>d[i].includes((w>>k)&1))});if(!r.length)return false;for(let k=0;k<f.v.length;k++){let i=f.v[k],v=d[i].filter(b=>r.some(w=>((w>>k)&1)===b));if(v.length<d[i].length){d[i]=v;change=true}}}}return true}
 function replay(seq,omit=-1){let s={rows:0},mask=new Map(),fs=base.slice(),accepted=[],rejected=[],terminal=null;for(let j=0;j<seq.length;j++){if(j===omit)continue;let [pa,pb,a,b]=seq[j],x=idx.get(A.rep[pa]),y=idx.get(A.rep[pb]);a^=A.sign[pa];b^=A.sign[pb];if(x>y){[x,y]=[y,x];[a,b]=[b,a]}if(close(fs,[...guard,[x,a],[y,b]],s)){rejected.push(j+1);continue}let k=x+","+y,w=a+2*b;mask.set(k,(mask.get(k)??15)&~(1<<w));accepted.push(j+1);fs=base.concat([...mask].map(([k,m])=>({v:k.split(",").map(Number),r:[0,1,2,3].filter(w=>m&(1<<w))})));if(!close(fs,guard,s)){terminal=j+1;break}}
 return {accepted,rejected,terminal,rows:s.rows}}
 if(q.base.status==="SAT"){let z=q.base.port;let ok=z.length===4*G.network.types.length&&z[10]===0&&G.network.edges.every(([a,b,s])=>(z[a]^z[b])===s)&&G.network.types.every((t,i)=>{let b=z.slice(4*i,4*i+4);return t==="B"?b.reduce((a,x)=>a+x,0)===2:b.every(x=>x===b[0])});if(!ok)throw Error("SAT");return {sat:ok,ports:z.length,constraints:G.network.types.length+G.network.edges.length,arms:q.arms.map(a=>({mode:a.mode,replay:replay(a.learned)}))}}
 let out={};for(const a of q.arms.filter(a=>["lex","overlap","peer"].includes(a.mode))){let r=replay(a.learned);if(r.rejected.length||!r.terminal)throw Error("replay");out[a.mode]=r;}
 let a=q.arms.find(a=>a.mode==="peer");out.consumedParentAblations=a.learned.map((_,i)=>({omit:i+1,...replay(a.learned,i)}));return out
}

const fs=require('node:fs'),corpus=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));let q=JSON.parse(fs.readFileSync(process.argv[3],'utf8'));let I=q.I==='SAT-CONTROL'?{id:q.I,nvars:4,dimacs:'p cnf 4 4\n1 2 3 0\n1 -2 4 0\n-1 3 4 0\n2 3 -4 0\n'}:corpus.instances.find(x=>x.id===q.I);console.log(JSON.stringify(verify(I,q),null,2));
