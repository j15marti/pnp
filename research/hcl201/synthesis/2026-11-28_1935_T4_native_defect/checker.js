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

function sha(s){const K=[],H=[];for(let p=2;K.length<64;p++){let ok=true;for(let d=2;d*d<=p;d++)if(p%d===0){ok=false;break}if(ok){if(H.length<8)H.push((Math.sqrt(p)%1*4294967296)>>>0);K.push((Math.cbrt(p)%1*4294967296)>>>0)}}const n=s.length,b=new Uint8Array(Math.ceil((n+9)/64)*64);for(let i=0;i<n;i++){if(s.charCodeAt(i)>127)throw Error("ASCII");b[i]=s.charCodeAt(i)}b[n]=128;const v=new DataView(b.buffer);v.setUint32(b.length-8,Math.floor(n*8/4294967296));v.setUint32(b.length-4,n*8>>>0);const R=(x,n)=>(x>>>n)|(x<<(32-n)),w=new Uint32Array(64);for(let j=0;j<b.length;j+=64){for(let i=0;i<16;i++)w[i]=v.getUint32(j+4*i);for(let i=16;i<64;i++){let x=w[i-15],y=w[i-2];w[i]=w[i-16]+(R(x,7)^R(x,18)^(x>>>3))+w[i-7]+(R(y,17)^R(y,19)^(y>>>10))}let [a,c,d,e,f,g,h,k]=H;for(let i=0;i<64;i++){let t=(k+(R(f,6)^R(f,11)^R(f,25))+((f&g)^(~f&h))+K[i]+w[i])|0,u=((R(a,2)^R(a,13)^R(a,22))+((a&c)^(a&d)^(c&d)))|0;[a,c,d,e,f,g,h,k]=[(t+u)|0,a,c,d,(e+t)|0,f,g,h]}[a,c,d,e,f,g,h,k].forEach((x,i)=>H[i]=(H[i]+x)>>>0)}return H.map(x=>x.toString(16).padStart(8,"0")).join("")}

function normalize(net){
 const n=net.types.length*4,adj=Array.from({length:n},()=>[]);let arcs=0,rows=0;
 const edge=(a,b,s)=>{adj[a].push([b,s]);adj[b].push([a,s])};for(const [a,b,s] of net.edges)edge(a,b,s);
 net.types.forEach((t,i)=>{if(t==="E")for(let j=1;j<4;j++)edge(4*i,4*i+j,0)});
 const rep=new Int32Array(n).fill(-1),sg=new Uint8Array(n);let count=0;const original=[];
 for(let i=0;i<n;i++)if(rep[i]<0){original.push(i);rep[i]=count++;const q=[i];for(let j=0;j<q.length;j++){const u=q[j];for(const [v,s] of adj[u]){arcs++;if(rep[v]<0){rep[v]=rep[u];sg[v]=sg[u]^s;q.push(v)}else if(rep[v]!==rep[u]||sg[v]!== (sg[u]^s))throw Error("parity")}}}
 const fs=[],dict=new Map();net.types.forEach((t,i)=>{if(t!=="B")return;const ps=[0,1,2,3].map(j=>4*i+j),vs=[...new Set(ps.map(p=>rep[p]))].sort((a,b)=>a-b),R=[];for(let x=0;x<2**vs.length;x++){rows++;if(ps.reduce((a,p)=>a+(((x>>vs.indexOf(rep[p]))&1)^sg[p]),0)===2)R.push(x)}const key=JSON.stringify([vs,R]);if(dict.has(key))fs[dict.get(key)].owners.push(i);else{dict.set(key,fs.length);fs.push({vs,R,owners:[i]})}});return {count,original,rep,sg,fs,arcs,rows}
}

function project(chart,reverse=false){
 const fs=chart.fs.map(f=>({...f})),logs=[];let checks=0,passes=0;
 const sub=(x,all,vs)=>vs.reduce((a,v,i)=>a|(((x>>all.indexOf(v))&1)<<i),0);
 while(true){passes++;const inc=Array.from({length:chart.count},()=>[]);fs.forEach((f,i)=>f.vs.forEach(v=>inc[v].push(i)));let did=false;
 const order=Array.from({length:chart.count},(_,i)=>i);if(reverse)order.reverse();
 for(const v of order){const ids=inc[v];if(!ids.length||ids.length>2)continue;const parts=ids.map(i=>fs[i]),all=[...new Set(parts.flatMap(f=>f.vs))].sort((a,b)=>a-b);if(all.length>8)continue;const vs=all.filter(x=>x!==v),R=[],lift={};for(let x=0;x<2**vs.length;x++){for(let bit=0;bit<2;bit++){const z=all.reduce((a,w,i)=>a|((w===v?bit:(x>>vs.indexOf(w))&1)<<i),0);let ok=true;for(const f of parts){checks++;if(!f.R.includes(sub(z,all,f.vs))){ok=false;break}}if(ok){R.push(x);lift[x]=bit;break}}}
 logs.push({v,vs,lift,parents:parts.map(f=>f.owners),rows:R});for(const i of [...ids].sort((a,b)=>b-a))fs.splice(i,1);fs.push({vs,R,owners:parts.flatMap(f=>f.owners)});did=true;break}
 if(!did)break;
 }
 const vars=[...new Set(fs.flatMap(f=>f.vs))].sort((a,b)=>a-b);return {fs,vars,logs,checks,passes};
}

function exact(fs,vars,cap=10000000,reverse=false,proof=undefined){
 let visits=0,nodes=0,forced=0,peak=0,rootForced=0;const max=Math.max(-1,...vars)+1,F=reverse?[...fs].reverse():fs;const weight=new Map(vars.map(v=>[v,fs.filter(f=>f.vs.includes(v)).length]));
 function close(D){let changed=true;while(changed){changed=false;for(const f of F){const sup=f.vs.map(()=>0);let live=0;for(const row of f.R){if(++visits>cap)throw Error("cap");if(f.vs.every((v,i)=>D[v]&(1<<((row>>i)&1)))){live++;f.vs.forEach((v,i)=>sup[i]|=1<<((row>>i)&1))}}if(!live)return false;for(let i=0;i<f.vs.length;i++){const v=f.vs[i],z=D[v]&sup[i];if(z!==D[v]){D[v]=z;changed=true;forced++}}}}return true}
 function go(D,t,depth){nodes++;peak=Math.max(peak,depth);if(!close(D))return 0;if(depth===0)rootForced=forced;if(t===0)throw Error("unverified leaf");let v=t!==undefined?t[0]:vars.filter(v=>D[v]===3).sort((a,b)=>weight.get(b)-weight.get(a)||a-b)[0];if(v===undefined)return {sat:vars.map(v=>D[v]===2?1:0)};if(t!==undefined&&D[v]!==3)return go(D,t[D[v]===2?2:1],depth+1);const kids=[];for(let b=0;b<2;b++){let e=D.slice();e[v]=1<<b;let z=go(e,t===undefined?undefined:t[b+1],depth+1);if(z&&z.sat)return z;kids.push(z)}return [v,...kids]}
 let result;try{result=go(new Uint8Array(max).fill(3),proof,0)}catch(e){if(String(e).includes("cap"))return {label:"UNKNOWN",visits,nodes,forced,peak,rootForced};throw e}return {label:result&&result.sat?"SAT":"UNSAT",tree:result,visits,nodes,forced,peak,rootForced}
}

function cnfFactors(C){return C.map(c=>{const vs=[...new Set(c.map(l=>Math.abs(l)-1))].sort((a,b)=>a-b),R=[];for(let x=0;x<2**vs.length;x++)if(c.some(l=>Boolean((x>>vs.indexOf(Math.abs(l)-1))&1)===(l>0)))R.push(x);return {vs,R}})}

function bridge(chart,G,C,pack){
 const sm=G.source_map,{rep,sg}=chart;const expr=(p,s=0)=>[rep[p],sg[p]^s];const group=name=>expr(...sm.representative_ports[name]);const same=(a,b)=>a[0]===b[0]&&a[1]===b[1];let mapChecks=0,localChecks=0;const rows=[];
 for(let j=0;j<C.length;j++){if(C[j].length!==3||sm.original_clause_ids[j]!==j+1||String(sm.ternary_clauses[j])!==String(C[j]))throw Error("not direct");const a=C[j].map(l=>{const e=group("x"+Math.abs(l));return [e[0],e[1]^Number(l<0)]}),f=group("f"),z=group("z"+j),w0=group("w"+j+"_0"),w1=group("w"+j+"_1");const expected=[[a[0],a[1],z,w0],[[z[0],z[1]^1],a[2],f,w1]],owners=[];
 for(let i=0;i<4;i++){const v=4*j+i;owners.push(v);if(G.network.types[v]!=="B")throw Error("owner");for(let k=0;k<4;k++){mapChecks++;if(!same(expr(4*v+k),expected[i>>1][k]))throw Error("port map")}}
 for(let x=0;x<128;x++){const [a,b,c,f,z,w0,w1]=Array.from({length:7},(_,i)=>(x>>i)&1);localChecks++;if(a+b+z+w0!==2||1-z+c+f+w1!==2)continue;const k=(a^f)+(b^f)+(c^f);if(!k|| (w0^w1)!==(1^(k&1))||k+(w0^f)+(w1^f)!==3)throw Error("local identity")}
 rows.push({clause:j+1,owners,privatePorts:[chart.original[w0[0]],chart.original[w1[0]]],defectSign:w0[1]^w1[1],boundary:[...a,f].map(([v,s])=>[chart.original[v],s])})}
 const used=new Set(),out=[];for(const g of pack){let parity=0;const S=new Set();for(const id of g){if(used.has(id)||!rows[id-1])throw Error("packing disjoint");used.add(id);parity^=1;for(const [v,s] of rows[id-1].boundary){parity^=s;if(S.has(v))S.delete(v);else S.add(v)}}if(S.size||parity!==1)throw Error("native dependency");out.push({clauses:g,owners:g.flatMap(id=>rows[id-1].owners),privatePorts:g.flatMap(id=>rows[id-1].privatePorts),sign:g.reduce((a,id)=>a^rows[id-1].defectSign,0)})}
 return {groups:out,rows,mapChecks,localChecks,lower:out.length,covered:used.size};
}

function feedback(C,n,residue){let x=Array(n).fill(0),visits=0,moves=[];const score=y=>{let bad=0,z=0;for(const c of C){let k=0,s=0;for(const l of c){visits++;if(Boolean(y[Math.abs(l)-1])===(l>0)){k++;s+=l>0?1:-1}}if(k===0)bad++;else if((s%3+3)%3===0)z++}return [bad,z]};let initial=score(x)[0];while(true){let old=score(x),best=null;for(let i=0;i<n;i++){x[i]^=1;let a=score(x);x[i]^=1;if(a[0]<old[0]&&(!best||a[0]<best[0]||(residue&&a[0]===best[0]&&a[1]<best[1])))best=[...a,i]}if(!best)break;x[best[2]]^=1;moves.push(best[2]+1)}return {initial,final:score(x)[0],visits,moves}}

function run(corpus,reg,peer){
 const data=JSON.parse(corpus),registry=JSON.parse(reg),p=JSON.parse(peer);if(sha("abc")!=="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad")throw Error("sha");const evidence=[];
 for(const id of ["JOINT-24","RANDOM-3CNF-40","SAT-CONTROL"]){
 const I=id==="SAT-CONTROL"?{nvars:4,dimacs:"p cnf 4 3\n1 2 3 0\n-1 -2 4 0\n-3 -4 2 0\n"}:data.instances.find(x=>x.id===id);
 const G=compile(I),native=JSON.stringify(G.network)+"\n",map=JSON.stringify(G.source_map)+"\n",hash=sha(native),N=native.length*8,cnfHash=sha(I.dimacs),mapHash=sha(map);
 if(id!=="SAT-CONTROL"){const r=registry.instances.find(x=>x.alias==="EB-"+id);if(hash!==r.sha256||N!==r.N_bits||mapHash!==r.source_map_sha256||cnfHash!==r.source_cnf.sha256||I.dimacs.length*8!==r.source_cnf.N_bits)throw Error("auth "+id)}
 const chart=normalize(G.network),proj=project(chart);const F=proj.fs;
 const nativeResult=exact(F,proj.vars),replay=nativeResult.label==="UNSAT"?exact(F,proj.vars,10000000,true,nativeResult.tree):null;
 let witnessChecks=0;if(nativeResult.label==="SAT"){let v=Array(chart.count).fill(0);proj.vars.forEach((h,i)=>v[h]=nativeResult.tree.sat[i]);for(const f of [...proj.logs].reverse()){let x=f.vs.reduce((a,h,i)=>a|(v[h]<<i),0),y=f.lift[x];if(y===undefined)throw Error("lift");v[f.v]=y}const bits=Array.from(chart.rep,(r,i)=>v[r]^chart.sg[i]);for(const [a,b,s] of G.network.edges){witnessChecks++;if((bits[a]^bits[b])!==s)throw Error("edge witness")}G.network.types.forEach((t,i)=>{witnessChecks++;let a=bits.slice(4*i,4*i+4);if(t==="B"?a.reduce((x,y)=>x+y,0)!==2:!a.every(x=>x===a[0]))throw Error("vertex witness")})}
 const C=I.dimacs.trim().split("\n").slice(1).map(s=>s.split(" ").map(Number).slice(0,-1));const cf=cnfFactors(C),cr=exact(cf,Array.from({length:I.nvars},(_,i)=>i)),cv=cr.label==="UNSAT"?exact(cf,Array.from({length:I.nvars},(_,i)=>i),10000000,true,cr.tree):null;
 const b=id==="RANDOM-3CNF-40"?bridge(chart,G,C,p.packing.cert):null;
 // Independent projection order is a differential control; not a checker of each primary elimination.
 const alt=project(chart,true),altResult=exact(alt.fs,alt.vars);
 evidence.push({id,hash,N,mapHash,cnfHash,carriers:chart.count,rawFactors:G.network.types.filter(t=>t==="B").length,dedupFactors:chart.fs.length,remaining:proj.vars.length,regions:F.length,maxBoundary:Math.max(...F.map(f=>f.vs.length)),normalizationArcs:chart.arcs,normalizationRows:chart.rows,projectionChecks:proj.checks,projectionPasses:proj.passes,projectionLog:proj.logs,nativeResult,replay,witnessChecks,alternate:{remaining:alt.vars.length,projectionChecks:alt.checks,result:altResult},companion:cr,companionReplay:cv,bridge:b,feedback:[feedback(C,I.nvars,false),feedback(C,I.nvars,true)]});
 }return evidence
}
const fs=require('node:fs');const [corpus,reg,peer]=process.argv.slice(2).map(p=>fs.readFileSync(p,'utf8'));console.log(JSON.stringify(run(corpus,reg,peer),null,2));
