// Run node runner.js benchmarks.json instance-registry-v1.json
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






// Independently fetched compiler body replaces the copy above.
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

function audit(I,expected,r,q,helpers){
 const {sha,compile,normalize,project}=helpers;
 const C=compile(I),g=C.network,raw=JSON.stringify(g)+"\n",hash=sha(raw);if(hash!==expected.sha256||raw.length*8!==expected.N_bits)throw Error("source");if(expected.source_cnf&&sha(I.dimacs)!==expected.source_cnf.sha256)throw Error("CNF");
 const n=4*g.types.length,uf=new Int32Array(n),parity=new Uint8Array(n);for(let i=0;i<n;i++)uf[i]=i;let merges=0,findSteps=0,tupleChecks=0,projectionChecks=0;
 function find(p){let x=p,b=0;while(uf[x]!==x){b^=parity[x];x=uf[x];findSteps++}while(uf[p]!==p){let j=uf[p],e=parity[p];uf[p]=x;parity[p]=b;b^=e;p=j}return x}
 function unite(p,q,s){let a=find(p),b=find(q),v=parity[p]^parity[q]^s;if(a===b){if(v)throw Error("conflict");return}let lo=Math.min(a,b),hi=Math.max(a,b);uf[hi]=lo;parity[hi]=v;merges++}
 for(let v=0;v<g.types.length;v++)if(g.types[v]==="E")for(let j=1;j<4;j++)unite(4*v,4*v+j,0);for(let [a,b,s] of g.edges)unite(a,b,s);
 let rep=Array.from({length:n},(_,i)=>find(i)),sign=Array.from(parity),F=[],seen=new Set();for(let v=0;v<g.types.length;v++)if(g.types[v]==="B"){let ps=[4*v,4*v+1,4*v+2,4*v+3],vs=[...new Set(ps.map(p=>rep[p]))].sort((a,b)=>a-b),rows=[];for(let w=0;w<2**vs.length;w++){tupleChecks++;let sum=0;for(let p of ps)sum+=((w>>vs.indexOf(rep[p]))&1)^sign[p];if(sum===2)rows.push(w)}let key=JSON.stringify([vs,rows]);if(!seen.has(key)){seen.add(key);F.push({vs,rows})}}
 let A=normalize(g),P=project(A.factors);if(JSON.stringify(rep)!==JSON.stringify(A.rep)||JSON.stringify(sign)!==JSON.stringify(A.sign)||JSON.stringify(F)!==JSON.stringify(A.factors))throw Error("UF");
 for(let e of P.trace){let parents=F.filter(f=>f.vs.includes(e.v));if(!parents.length)throw Error("projection parents");let scope=[...new Set(parents.flatMap(f=>f.vs))].filter(x=>x!==e.v).sort((a,b)=>a-b);if(JSON.stringify(scope)!==JSON.stringify(e.vs))throw Error("scope");
 let kept=[],lift=[];for(let w=0;w<2**scope.length;w++){let valid=[];for(let b of [0,1]){let yes=true;for(let f of parents){let val=0;for(let j=0;j<f.vs.length;j++){let x=f.vs[j],z=x===e.v?b:(w>>scope.indexOf(x))&1;val+=z*2**j}projectionChecks++;if(!f.rows.includes(val))yes=false}if(yes)valid.push(b)}if(valid.length){kept.push(w);lift.push(valid[0])}}
 if(JSON.stringify(kept)!==JSON.stringify(e.rows)||JSON.stringify(lift)!==JSON.stringify(e.ext))throw Error("projection response");F=F.filter(f=>!f.vs.includes(e.v));if(kept.length!==2**scope.length)F.push({vs:scope,rows:kept})}
 const chartHash=sha(JSON.stringify(F)+"\n"),mapHash=sha(JSON.stringify([rep,sign,P.trace])+"\n");if(chartHash!==r.chartHash||mapHash!==r.mapHash||chartHash!==q.chartHash||mapHash!==q.mapHash)throw Error("chart hash");
 const vars=[...new Set(F.flatMap(f=>f.vs))].sort((a,b)=>a-b),h=vars.length,ix=new Map(vars.map((v,i)=>[v,i+1])),pin=sign[10]===0?-ix.get(rep[10]):ix.get(rep[10]),cnf=[];
 for(let f of F){let allowed=new Set(f.rows);for(let w=0;w<2**f.vs.length;w++)if(!allowed.has(w))cnf.push(f.vs.map((v,j)=>((w>>j)&1)?-ix.get(v):ix.get(v)))}
 const costs=()=>({visits:0,nodes:0,leaves:0,cap:15000000});const tick=s=>{if(++s.visits>s.cap)throw Error("CAP")};
 function prop(cs,pins,s,reverse=false){let a=new Int8Array(h+1);for(let lit of pins){let v=Math.abs(lit),z=lit>0?1:-1;if(a[v]&&a[v]!==z)return null;a[v]=z}let change=true;
 while(change){change=false;let pending=new Map();for(let k=0;k<cs.length;k++){let c=cs[reverse?cs.length-1-k:k],sat=false,u=0,unit=0;for(let lit of c){tick(s);let z=a[Math.abs(lit)]*(lit>0?1:-1);if(z===1){sat=true;break}if(!z){u++;unit=lit}}if(sat)continue;if(!u)return null;if(u===1){let v=Math.abs(unit),z=unit>0?1:-1;if(pending.has(v)&&pending.get(v)!==z)return null;pending.set(v,z)}}for(let [v,z] of pending){if(a[v]&&a[v]!==z)return null;if(!a[v]){a[v]=z;change=true}}}return a}
 function dpll(cs,pins,s){s.nodes++;let a=prop(cs,pins,s);if(!a){s.leaves++;return {no:true}}let scores=Array(h+1).fill(0),done=true;for(let c of cs){let sat=false;for(let l of c){tick(s);if(a[Math.abs(l)]*(l>0?1:-1)===1){sat=true;break}}if(sat)continue;done=false;for(let l of c)if(!a[Math.abs(l)])scores[Math.abs(l)]++}if(done)return {yes:[...a]};let v=0;for(let j=1;j<=h;j++)if(!a[j]&&scores[j]>scores[v])v=j;if(!v)throw Error("branch");let l=dpll(cs,pins.concat([-v]),s);if(l.yes)return l;let rr=dpll(cs,pins.concat([v]),s);if(rr.yes)return rr;return {v,l,rr}}
 function check(cs,pins,t,s){s.nodes++;let a=prop(cs,pins,s,true);if(!a){s.leaves++;return true}if(t.no||t.yes||!t.v||a[t.v])return false;return check(cs,pins.concat([-t.v]),t.l,s)&&check(cs,pins.concat([t.v]),t.rr,s)}
 function prove(cs,pins){let d=costs(),c=costs(),t=dpll(cs,pins,d);if(t.yes)return {status:"SAT",discovery:d,assignment:t.yes};if(!check(cs,pins,t,c))throw Error("proof check");return {status:"UNSAT",discovery:d,checking:c,tree:t}}
 let base=prove(cnf,[pin]);if(base.status!==r.base)throw Error("baseline mismatch");
 let replay=[];for(let arm of [...r.arms,...q.arms])if(arm.status==="UNSAT"){let cs=cnf.slice(),steps=[];for(let [pa,pb,a,b] of arm.seq){let la=(a?1:-1)*ix.get(pa),lb=(b?1:-1)*ix.get(pb),p=prove(cs,[pin,la,lb]);if(p.status!=="UNSAT")throw Error("false learned exclusion");steps.push(p);cs.push([-la,-lb])}let terminal=prove(cs,[pin]);if(terminal.status!=="UNSAT")throw Error("terminal");replay.push({mode:arm.mode,seq:arm.seq,steps,terminal})}
 let witness=null;if(base.status==="SAT"){let z=q.witness;if(z.length!==n||z[10]!==0||!z.every(x=>x===0||x===1)||!g.edges.every(([a,b,s])=>(z[a]^z[b])===s)||!g.types.every((t,i)=>{let b=z.slice(4*i,4*i+4);return t==="B"?b.reduce((a,x)=>a+x,0)===2:b.every(x=>x===b[0])}))throw Error("SAT witness");witness=z}
 return {I:I.id,hash,N:raw.length*8,chartHash,mapHash,guard:[[10,0]],vars,merges,findSteps,tupleChecks,projectionChecks,clauses:cnf.length,base,replay,witness};
}
const fs=require("node:fs"),corp=JSON.parse(fs.readFileSync(process.argv[2])),reg=JSON.parse(fs.readFileSync(process.argv[3])),data=JSON.parse(fs.readFileSync(process.argv[4])),basis=JSON.parse(fs.readFileSync(process.argv[5]));const cases=corp.instances.filter(x=>["JOINT-24","RANDOM-3CNF-40"].includes(x.id));cases.push({id:"SAT-CONTROL",nvars:4,dimacs:"p cnf 4 4\n1 2 3 0\n1 -2 4 0\n-1 3 4 0\n2 3 -4 0\n"});for(let i=0;i<cases.length;i++){let I=cases[i],ex=reg.instances.find(x=>x.alias==="EB-"+I.id)||{sha256:"b11ee1c2d8733e1ec694ad0c34f8485e1bfb2a09ebea18ca77f6def37d130508",N_bits:78792};console.log(JSON.stringify(audit(I,ex,data[i],basis[i],{sha,compile,normalize,project})));}
