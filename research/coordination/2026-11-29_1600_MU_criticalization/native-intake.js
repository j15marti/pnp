function sha(s){
 const p=[];for(let i=2;p.length<64;i++){if(p.every(q=>i%q!==0))p.push(i)}
 const K=p.map(x=>Math.floor((Math.cbrt(x)%1)*4294967296)>>>0),H=p.slice(0,8).map(x=>Math.floor((Math.sqrt(x)%1)*4294967296)>>>0);
 const a=new Uint8Array(Math.ceil((s.length+9)/64)*64);for(let i=0;i<s.length;i++){if(s.charCodeAt(i)>127)throw Error("non-ASCII");a[i]=s.charCodeAt(i)}a[s.length]=128;
 const d=new DataView(a.buffer);d.setUint32(a.length-8,Math.floor(s.length/536870912));d.setUint32(a.length-4,(s.length*8)>>>0);
 const ro=(x,n)=>(x>>>n)|(x<<(32-n));const w=new Uint32Array(64);
 for(let i=0;i<a.length;i+=64){for(let j=0;j<16;j++)w[j]=d.getUint32(i+4*j);
 for(let j=16;j<64;j++){let x=w[j-15],y=w[j-2];w[j]=(w[j-16]+(ro(x,7)^ro(x,18)^(x>>>3))+w[j-7]+(ro(y,17)^ro(y,19)^(y>>>10)))>>>0}
 let [aa,bb,c,dd,e,f,g,h]=H;
 for(let j=0;j<64;j++){let t=(h+(ro(e,6)^ro(e,11)^ro(e,25))+((e&f)^((~e)&g))+K[j]+w[j])>>>0;
 let u=((ro(aa,2)^ro(aa,13)^ro(aa,22))+((aa&bb)^(aa&c)^(bb&c)))>>>0;
 h=g;g=f;f=e;e=(dd+t)>>>0;dd=c;c=bb;bb=aa;aa=(t+u)>>>0}
 for(let j=0;j<8;j++)H[j]=(H[j]+[aa,bb,c,dd,e,f,g,h][j])>>>0}
 return H.map(x=>x.toString(16).padStart(8,"0")).join("");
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
 const seen=new Set(),ports=new Set();for(const [a,b,s] of edges){let u=Math.floor(a/4),v=Math.floor(b/4),key=Math.min(u,v)+":"+Math.max(u,v);if(u===v||seen.has(key)||ports.has(a)||ports.has(b)||![0,1].includes(s))throw Error("not simple signed 4-regular");seen.add(key);ports.add(a);ports.add(b)}
 if(used.some(x=>x!==4)||ports.size!==4*types.length)throw Error("degree");
 const network={format:"STRICT-EB4-v1",types,edges};
 return {network,source_map:{original_n:n,ternary_clauses:F,original_clause_ids:parents,representative_ports:reps,vertex_provenance:owners}};
}
function closure(net){
 let n=4*net.types.length,p=Array.from({length:n},(_,i)=>i),z=new Uint8Array(n),sz=new Uint32Array(n).fill(1),reads=0,merges=0,unions=0;
 function find(i){reads++;if(p[i]===i)return [i,0];let [j,s]=find(p[i]);z[i]^=s;p[i]=j;return [j,z[i]]}
 function add(a,b,s){unions++;let [i,x]=find(a),[j,y]=find(b);if(i===j){if((x^y)!==s)throw Error("parity conflict");return}if(sz[i]<sz[j]){[i,j]=[j,i]}p[j]=i;z[j]=x^y^s;sz[i]+=sz[j];merges++}
 for(let [a,b,s] of net.edges)add(a,b,s);
 net.types.forEach((t,i)=>{if(t==="E")for(let k=1;k<4;k++)add(i*4,i*4+k,0)});
 const roots=new Map(),factors=[];let localRows=0,nonempty=0;
 net.types.forEach((t,i)=>{if(t==="B"){let q=Array.from({length:4},(_,k)=>find(i*4+k)).map(([r,s])=>{if(!roots.has(r))roots.set(r,roots.size);return [roots.get(r),s]});const u=[...new Set(q.map(x=>x[0]))];let rows=[];for(let a=0;a<2**u.length;a++){localRows++;if(q.reduce((v,[r,s])=>v+(((a>>u.indexOf(r))&1)^s),0)===2)rows.push(a)}if(rows.length)nonempty++;factors.push({owner:i,ports:q,u,rows})}});
 const basis=new Map();let xors=0,parityContradictions=0;
 for(let f of factors){let m=0n,b=0;for(let [i,s] of f.ports){m^=1n<<BigInt(i);b^=s}while(m){let i=m.toString(2).length-1;if(!basis.has(i)){basis.set(i,[m,b]);break}let [v,t]=basis.get(i);m^=v;b^=t;xors++}if(!m&&b)parityContradictions++}
 return {chartSha:sha(JSON.stringify(factors)),carrierCount:roots.size,balanceFactors:factors.length,nonemptyFactors:nonempty,localRows,unions,merges,findCalls:reads,parityRank:basis.size,parityRowXors:xors,parityContradictions,status:nonempty<factors.length||parityContradictions?"CONTRADICTION":"UNKNOWN"}
}
function run(reg,corpus){
 if(sha("abc")!=="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"||sha("")!=="e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855")throw Error("hash vector");
 return reg.instances.filter(x=>/EB-(JOINT-24|RANDOM-3CNF-40)/.test(x.alias)).sort((a,b)=>a.alias.localeCompare(b.alias)).map(e=>{
 const src=corpus.instances.find(x=>x.id===e.source_cnf.alias);const g=compile(src);let s=JSON.stringify(g.network)+"\n",map=JSON.stringify(g.source_map)+"\n";
 const hashes={native:sha(s),source:sha(src.dimacs),map:sha(map)};
 if(hashes.native!==e.sha256||s.length*8!==e.N_bits||hashes.source!==e.source_cnf.sha256||hashes.map!==e.source_map_sha256)throw Error("mismatch "+e.alias);
 return {alias:e.alias,instance:e.instance_id,guard:"EMPTY",residual:"ROOT",N:e.N_bits,sourceN:e.source_cnf.N_bits,hashes,vertices:g.network.types.length,edges:g.network.edges.length,closure:closure(g.network)};
 })
}
const fs=require('fs'); console.log(JSON.stringify(run(JSON.parse(fs.readFileSync(process.argv[2],'utf8')),JSON.parse(fs.readFileSync(process.argv[3],'utf8'))),null,2));
