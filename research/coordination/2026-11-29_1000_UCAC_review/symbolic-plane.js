function sha256(s){
 const rr=(x,n)=>(x>>>n)|(x<<(32-n)), k=[],h=[];for(let p=2;k.length<64;p++){let prime=true;for(let q=2;q*q<=p;q++)if(p%q===0){prime=false;break}if(prime){if(h.length<8)h.push((Math.sqrt(p)%1*4294967296)|0);k.push((Math.cbrt(p)%1*4294967296)|0)}}
 const len=s.length, a=Array.from(s,c=>c.charCodeAt(0)); if(a.some(x=>x>127))throw Error("ASCII only");a.push(128);while(a.length%64!==56)a.push(0);for(let i=7;i>=0;i--)a.push(Math.floor(len*8/2**(8*i))%256);
 for(let i=0;i<a.length;i+=64){let w=[];for(let j=0;j<16;j++)w.push((a[i+4*j]<<24)|(a[i+4*j+1]<<16)|(a[i+4*j+2]<<8)|a[i+4*j+3]);for(let j=16;j<64;j++){let x=w[j-15],y=w[j-2];w[j]=(w[j-16]+(rr(x,7)^rr(x,18)^(x>>>3))+w[j-7]+(rr(y,17)^rr(y,19)^(y>>>10)))|0}let [A,B,C,D,E,F,G,H]=h;for(let j=0;j<64;j++){let t=(H+(rr(E,6)^rr(E,11)^rr(E,25))+((E&F)^(~E&G))+k[j]+w[j])|0,u=((rr(A,2)^rr(A,13)^rr(A,22))+((A&B)^(A&C)^(B&C)))|0;H=G;G=F;F=E;E=(D+t)|0;D=C;C=B;B=A;A=(t+u)|0}h.forEach((v,j)=>h[j]=(v+[A,B,C,D,E,F,G,H][j])|0)}return h.map(v=>(v>>>0).toString(16).padStart(8,"0")).join("");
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

function pilot(F,A,records,reserve,{bit,dot,clean,digest}){
 let scored=[],seen=new Set(),counts={scored:0,duplicate:0,scoreFactorVisits:0,products:0,queries:0,assignments:0};for(let r of records.filter(r=>r.w!==null)){let v=r.v.reduce((s,j)=>s|bit(j),0n),w=BigInt(r.w),key=[v,w,v^w].sort((a,b)=>a<b?-1:1).join(",");if(seen.has(key)){counts.duplicate++;continue}seen.add(key);
 let piv=[],old=0;for(let j of A){let c=Number(!!(v&bit(j)))+2*Number(!!(w&bit(j)));if(c&&c!==old){piv.push(j);old=c;if(piv.length===2)break}}let clear=~(bit(piv[0])|bit(piv[1])),G=[[],[],[],[]],untouched=[],affected=[];
 for(let f of F){counts.scoreFactorVisits++;let a=0,p=null;for(let r of f){let c=dot(r,v)+2*dot(r,w);if(c){if(a&&a!==c)throw Error("rank");a=c;p=r}}if(!a){untouched.push(f.map(r=>r&clear));continue}affected.push(f);G[a].push({g:f.filter(r=>r!==p).map(r=>((dot(r,v)||dot(r,w))?r^p:r)&clear),p:p&clear})}
 let sizes=G.slice(1).map(g=>g.length),raw=sizes.reduce((s,n)=>s+n*(n-1)/2,0)+sizes.reduce((s,n)=>s*n,1);scored.push({v,w,piv,G,untouched,affected,sizes,raw});counts.scored++}
 scored.sort((a,b)=>a.raw-b.raw);let tested=[],best=null;
 for(let d of scored.slice(0,24)){if(counts.products+d.raw>500000)break;counts.products+=d.raw;let L=[],G=d.G;
 for(let a=1;a<=3;a++)for(let i=0;i<G[a].length;i++)for(let j=i+1;j<G[a].length;j++){let p=G[a][i],q=G[a][j];L.push([...p.g,...q.g,p.p^q.p^1n])}
 for(let p of G[1])for(let q of G[2])for(let r of G[3])L.push([...p.g,...q.g,...r.g,p.p^q.p^r.p]);
 L=clean(L);let out=clean([...d.untouched,...L]),rows=out.reduce((s,f)=>s+f.length,0),info={v:String(d.v),w:String(d.w),pivot:d.piv,groups:d.sizes,raw:d.raw,rows,factors:out.length,hash:digest(out),admitted:rows<=reserve&&out.length<=reserve};tested.push(info);if(!best||rows<best.info.rows)best={d,L,out,info}}
 if(!best)return {reserve,counts,tested,status:"UNKNOWN"};
 const {d,L,out,info}=best,val=(f,x)=>f.every(r=>(dot(r,x)^Number(r&1n))===0);let seed=1919,localFeasible=0;
 for(let j=0;j<512;j++){let y=0n;for(let k of A){seed=(Math.imul(seed,1664525)+1013904223)>>>0;if(!d.piv.includes(k)&&((seed>>>16)&1))y|=bit(k)}let local=j<256,orig=local?d.affected:F,dest=local?L:out,a=!dest.some(f=>val(f,y)),b=false;for(let x of [y,y^d.v,y^d.w,y^d.v^d.w]){counts.assignments++;if(!orig.some(f=>val(f,x)))b=true}counts.queries++;let g=[0,0,0,0];for(let i=1;i<=3;i++)for(let t of d.G[i])if(val(t.g,y))g[i]|=1<<(1^(dot(t.p,y)^Number(t.p&1n)));let symbolic=!g.includes(3)&&!(g[1]&&g[2]&&g[3]&&((g[1]===2)^(g[2]===2)^(g[3]===2)));if(!local)symbolic=symbolic&&!d.untouched.some(f=>val(f,y));if(a!==b||!!symbolic!==b)throw Error("projection mismatch");;if(local&&a)localFeasible++}
 return {reserve,counts,tested,best:info,localFeasible,symbolicDescriptor:{groups:d.G.map(g=>g.map(t=>({g:t.g.map(String),p:String(t.p)}))),untouched:d.untouched.map(f=>f.map(String)),touched:d.affected.map(f=>f.map(String))},finalChart:out.map(f=>f.map(String)),status:info.admitted?"SCOPED CONTRACTION":"SYMBOLIC QUERY VERIFIED; FLAT RESERVE REFUSED"};
}
function experiment(reg,corpus,cert,compile,sha){
 const stats={xor:0,pivotVisits:0,anchorScans:0,parityCalls:0,projectPairs:0,physicalEdgeChecks:0,bruteChecks:0};const X=(a,b)=>{stats.xor++;return a^b},bit=j=>1n<<BigInt(j+1),hi=x=>x.toString(2).length-1,par=x=>{stats.parityCalls++;let p=0;while(x){x&=x-1n;p^=1}return p},dot=(a,b)=>par(a&b&~1n);
 function basis(rows){const B=new Map();for(let r of rows){while(r>1n){stats.pivotVisits++;let p=hi(r);if(B.has(p))r=X(r,B.get(p));else{B.set(p,r);break}}if(r===1n)return null}return B}
 function canonical(rows){let B=basis(rows);if(!B)return null;let keys=[...B.keys()].sort((a,b)=>a-b);for(let p of keys)for(let q of keys)if(q>p&&(B.get(q)&(1n<<BigInt(p))))B.set(q,X(B.get(q),B.get(p)));return keys.map(p=>B.get(p))}
 const cmp=(a,b)=>{for(let i=0;i<Math.min(a.length,b.length);i++){if(a[i]<b[i])return -1;if(a[i]>b[i])return 1}return a.length-b.length};
 function clean(F){let M=new Map();for(let f of F){let c=canonical(f);if(c!==null)M.set(c.join(","),c)}return [...M.values()].sort(cmp)}
 function chart(G){let n=G.types.length*4,p=Int32Array.from({length:n},(_,i)=>i),s=new Uint8Array(n),size=new Int32Array(n).fill(1);function find(x){let a=0;while(p[x]!==x){a^=s[x];x=p[x]}return [x,a]}function join(x,y,c){let [a,u]=find(x),[b,v]=find(y);if(a===b){if((u^v)!==c)throw Error("edge");return}if(size[a]<size[b])[a,b]=[b,a];p[b]=a;s[b]=u^v^c;size[a]+=size[b]}
 let seen=new Set(),pairs=new Set();for(let [a,b,c] of G.edges){stats.physicalEdgeChecks++;let u=a>>2,v=b>>2,k=Math.min(u,v)+":"+Math.max(u,v);if(u===v||seen.has(a)||seen.has(b)||pairs.has(k)||a<0||b<0||a>=n||b>=n||![0,1].includes(c))throw Error("physical");seen.add(a);seen.add(b);pairs.add(k);join(a,b,c)}if(seen.size!==n)throw Error("ports");G.types.forEach((t,v)=>{if(t==="E")for(let k=1;k<4;k++)join(4*v,4*v+k,0);else if(t!=="B")throw Error("type")});
 let reps=new Map(),phase=new Map(),original=[],port=[];for(let x=0;x<n;x++){let [a,b]=find(x);if(!reps.has(a)){reps.set(a,reps.size);phase.set(a,b);original.push(x)}port.push([reps.get(a),b^phase.get(a)])}
 let rows=[],freq=new Array(original.length).fill(0);G.types.forEach((t,v)=>{if(t==="B"){let f=port.slice(4*v,4*v+4);rows.push(f);for(let [i,s] of f)freq[i]++}});let gauge=0;for(let i=1;i<freq.length;i++)if(freq[i]>freq[gauge])gauge=i;
 let R=canonical([bit(gauge),...rows.map(f=>f.reduce((r,[i,s])=>X(r,bit(i)|BigInt(s)),0n))]);if(!R)throw Error("parity");
 let piv=new Map(R.map(r=>[hi(r)-1,r])),free=original.map((_,i)=>i).filter(i=>!piv.has(i)),forms=new Map(free.map((i,k)=>[i,bit(k)]));for(let [i,r] of piv){let a=r&1n;for(let j of free)if(r&bit(j))a=X(a,forms.get(j));forms.set(i,a)}
 let F=clean(rows.map(f=>{let a=f.map(([i,s])=>forms.get(i)^BigInt(s));return [a[0]^a[1],a[0]^a[2]]}));return {F,h:free.length,gauge:original[gauge],carriers:original.length};
 }
 function project(F,j){let q=bit(j),A=F.filter(f=>f.some(r=>r&q)),G=F.filter(f=>!f.some(r=>r&q));if(A.length>2)throw Error("parent touch");let P=[];for(let f of A)for(let g of A){stats.projectPairs++;P.push([...f.map(r=>r&~q),...g.map(r=>(r&~q)^BigInt(!!(r&q)))])}P=clean(P);if(P.length>2)throw Error("parent outputs");if(P.length===1)G.push(P[0]);if(P.length===2){let [U,V]=P;if(U.length!==V.length||U.some((r,i)=>(r>>1n)!==(V[i]>>1n)))throw Error("coset");let i=U.findIndex((r,k)=>r!==V[k]);G.push(U.map((r,k)=>r^(r!==V[k]?U[i]:0n)).filter((_,k)=>k!==i))}return clean(G)}
 const digest=F=>sha("["+F.map(f=>"["+f.join(",")+"]").join(",")+"]");
 function anchor(F,A,v){stats.anchorScans++;let gauge=v&-v,eq=[gauge],hit=[],unhit=[];for(let f of F){let p=f.find(r=>dot(r,v));if(p===undefined){unhit.push(...f.map(r=>r&~1n));continue}p&=~1n;hit.push(p);for(let r of f){r&=~1n;eq.push(r^(dot(r,v)?p:0n))}}
 // Restrict w to the active coordinates and fix one bit to kill the v gauge.
 let all=A.reduce((s,j)=>s|bit(j),0n);eq=eq.map(r=>r&all);let B=basis(eq);if(!B)throw Error("homogeneous");const red=r=>{r&=all;for(let p of [...B.keys()].sort((a,b)=>b-a))if(r&(1n<<BigInt(p)))r=X(r,B.get(p));return r};
 let hitforms=[...new Set(hit.map(r=>red(r).toString()))].map(BigInt),L=hitforms.length>1?hitforms[0]^hitforms[1]:0n,R=unhit.map(red).find(r=>r!==0n)??0n;
 let w=null,patterns=[];if(L&&R){let W=canonical([...eq,L|1n,R|1n]);if(!W)throw Error("two nonzero equations incompatible");w=W.reduce((s,r)=>s|((r&1n)?1n<<BigInt(hi(r)):0n),0n);let set=new Set();for(let f of F){let masks=new Set(f.map(r=>dot(r,v)+2*dot(r,w)).filter(Boolean));if(masks.size>1)throw Error("private rank2");for(let m of masks)set.add(m)}patterns=[...set].sort();if(patterns.join(",")!=="1,2,3")throw Error("not dependent")}
 return {hit:hit.length,rank:B.size,distinctHitForms:hitforms.length,unhitNonzero:!!R,w:w===null?null:String(w),patterns};
 }
 if(sha("")!=="e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"||sha("abc")!=="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad")throw Error("sha");
 const native=[];for(let [alias,key] of [["JOINT-24","joint"],["RANDOM-3CNF-40","random"]]){let I=corpus.instances.find(i=>i.id===alias),R=reg.instances.find(r=>r.alias==="EB-"+alias),G=compile(I),raw=JSON.stringify(G.network)+"\n";if(sha(raw)!==R.sha256||raw.length*8!==R.N_bits||sha(I.dimacs)!==R.source_cnf.sha256||sha(JSON.stringify(G.source_map)+"\n")!==R.source_map_sha256)throw Error("auth");let C=chart(G.network),A=Array.from({length:C.h},(_,i)=>i),F=C.F;
 // protected source-only root probes; parent trace only afterwards.
 let root=[];for(let j of A.slice(0,8))root.push({j,...anchor(F,A,bit(j))});
 let P=cert[key];if(C.h!==P.h0||C.gauge!==P.gauge_original_port)throw Error("gauge");
 for(let j of P.steps){if(!A.includes(j))throw Error("reuse");F=project(F,j);A=A.filter(i=>i!==j)}if(digest(F)!==P.final_sha256)throw Error("parent digest "+digest(F));
 let records=[],weights={};for(let weight of [1,2]){let vs=weight===1?A.map(j=>[j]):A.flatMap((j,i)=>A.slice(i+1).map(k=>[j,k]));let t={tested:0,uniqueHit:0,noHit:0,noUnhit:0,dependent:0};for(let v of vs){let a=v.reduce((s,j)=>s|bit(j),0n),r=anchor(F,A,a);t.tested++;if(r.distinctHitForms===1)t.uniqueHit++;if(!r.hit)t.noHit++;if(!r.unhitNonzero)t.noUnhit++;if(r.w!==null)t.dependent++;records.push({v,...r})}weights[weight]=t}
 let projection=pilot(F,A,records,2*(alias==='JOINT-24'?788:736),{bit,dot,clean,digest});native.push({projection,alias,hash:R.sha256,N:R.N_bits,sourceMapHash:R.source_map_sha256,rootH:C.h,rootFactors:C.F.length,carriers:C.carriers,gauge:C.gauge,rootProbes:root,parentHash:P.final_sha256,remaining:A,rows:F.reduce((a,f)=>a+f.length,0),factors:F.length,weights,records,decision:"UNKNOWN (new module)"})
 }
 let seed=51342;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};let controls={systems:0,anchors:0,dependent:0,uniqueHit:0,checks:0,coordinateSubsets:0};
 for(let t=0;t<140;t++){let h=2+rand(5),A=Array.from({length:h},(_,j)=>j),F=clean(Array.from({length:1+rand(8)},()=>Array.from({length:1+rand(3)},()=>BigInt(2*rand(2**h-1)+2+rand(2)))));controls.systems++;for(let a=1;a<2**h;a++){let v=BigInt(2*a),r=anchor(F,A,v),exists=false;for(let b=1;b<2**h;b++){let w=BigInt(2*b);if(w===v)continue;controls.checks++;let patterns=new Set(),ok=true;for(let f of F){let s=new Set(f.map(q=>dot(q,v)+2*dot(q,w)).filter(Boolean));if(s.size>1){ok=false;break}for(let m of s)patterns.add(m)}if(ok&&patterns.size===3)exists=true}if(exists!==(r.w!==null))throw Error("anchor differential");controls.anchors++;if(exists)controls.dependent++;if(r.distinctHitForms===1)controls.uniqueHit++}
 for(let a=1;a<2**h;a++){let K=BigInt(2*a),masks=new Set(),eligible=true;for(let f of F){let s=new Set(f.map(r=>String(r&K)).filter(r=>r!=="0"));if(s.size>1){eligible=false;break}for(let s0 of s)masks.add(s0)}if(!eligible)continue;let good=A.filter(j=>K&bit(j)).every(j=>anchor(F,A,bit(j)).distinctHitForms<=1);if(good){controls.coordinateSubsets++;let B=basis([...masks].map(BigInt));if(B.size!==masks.size)throw Error("coloop theorem")}}
 }
 return {native,controls,stats};
}
const fs=require('node:fs');const [r,c,p]=process.argv.slice(2);console.log(JSON.stringify(experiment(JSON.parse(fs.readFileSync(r)),JSON.parse(fs.readFileSync(c)),JSON.parse(fs.readFileSync(p)),compile,sha256),null,2));
