function sha(s){
 let P=[],H=[],K=[];for(let x=2;P.length<64;x++)if(P.every(p=>x%p)){P.push(x);if(H.length<8)H.push((Math.sqrt(x)%1*2**32)|0);K.push((Math.cbrt(x)%1*2**32)|0)}
 const R=(x,n)=>(x>>>n)|(x<<(32-n));let n=s.length,bytes=new Uint8Array(Math.ceil((n+9)/64)*64);for(let i=0;i<n;i++){if(s.charCodeAt(i)>127)throw Error("nonASCII");bytes[i]=s.charCodeAt(i)}bytes[n]=128;let l=n*8;for(let j=0;j<8;j++){bytes[bytes.length-1-j]=l%256;l=Math.floor(l/256)}
 let w=new Int32Array(64);for(let o=0;o<bytes.length;o+=64){for(let i=0;i<16;i++)w[i]=(bytes[o+4*i]<<24)|(bytes[o+4*i+1]<<16)|(bytes[o+4*i+2]<<8)|bytes[o+4*i+3];for(let i=16;i<64;i++){let a=w[i-15],b=w[i-2];w[i]=(w[i-16]+(R(a,7)^R(a,18)^(a>>>3))+w[i-7]+(R(b,17)^R(b,19)^(b>>>10)))|0}let [a,b,c,d,e,f,g,h]=H;for(let i=0;i<64;i++){let t=(h+(R(e,6)^R(e,11)^R(e,25))+((e&f)^(~e&g))+K[i]+w[i])|0,u=((R(a,2)^R(a,13)^R(a,22))+((a&b)^(a&c)^(b&c)))|0;h=g;g=f;f=e;e=(d+t)|0;d=c;c=b;b=a;a=(t+u)|0}H=H.map((v,i)=>(v+[a,b,c,d,e,f,g,h][i])|0)}return H.map(x=>(x>>>0).toString(16).padStart(8,"0")).join("")
}

function compile(instance){
 const lines=instance.dimacs.trimEnd().split("\n"),h=lines.shift().split(" ").map((s,i)=>i>=2?Number(s):s);
 if(h[0]!=="p"||h[1]!=="cnf"||h[2]!==instance.nvars||h[3]!==lines.length)throw Error("header");
 const n=instance.nvars,F=[],parents=[];let next=n;const add=(a,id)=>{F.push(a);parents.push(id)};
 lines.forEach((line,i)=>{const a=line.split(/\s+/).map(Number);if(a.pop()!==0||a.some(l=>!Number.isInteger(l)||!l||Math.abs(l)>n))throw Error("bad clause");const id=i+1;if(a.length===0){let v=++next;add([v,v,v],id);add([-v,-v,-v],id)}else if(a.length<=3){while(a.length<3)a.push(a[a.length-1]);add(a,id)}else{let prev=++next;add([a[0],a[1],prev],id);for(let j=2;j<a.length-2;j++){let t=++next;add([-prev,a[j],t],id);prev=t}add([-prev,a[a.length-2],a[a.length-1]],id)}});
 const types=[],used=[],edges=[],groups=new Map(),reps={},owners=[];
 const V=(t,owner)=>{types.push(t);used.push(0);owners.push(owner);return types.length-1};const P=v=>{if(used[v]>=4)throw Error("port overflow");return 4*v+used[v]++};const E=(a,b,s=0)=>edges.push([a,b,s]);
 const wire=(a,b,s)=>{const v=Array.from({length:5},()=>V("E",["wire",a,b]));for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)if(i!==0||j!==1)E(P(v[i]),P(v[j]));E(a,P(v[0]),s);E(b,P(v[1]),0)};
 const occ=(id,s,p)=>{if(!groups.has(id))groups.set(id,[]);groups.get(id).push([p,s])};
 F.forEach(([a,b,c],i)=>{const L=x=>["x"+Math.abs(x),Number(x<0)],z="z"+i,T=[[L(a),L(b),[z,0]],[[z,1],L(c),["f",0]]];for(let j=0;j<2;j++)for(let k=0;k<2;k++){let v=V("B",["clause",parents[i],i,j,k]);for(const [id,s] of T[j])occ(id,s,P(v));occ("w"+i+"_"+j,0,P(v))}});
 for(const [id,O] of groups){if(O.length%2||O.length<2)throw Error("occurrence parity");reps[id]=O[0];if(O.length===2){wire(O[0][0],O[1][0],O[0][1]^O[1][1]);continue}const a=Array.from({length:(O.length-2)/2},()=>V("E",["carrier",id]));for(let i=1;i<a.length;i++)wire(P(a[i-1]),P(a[i]),0);let k=0;for(const v of a)while(used[v]<4){const [p,s]=O[k++];wire(P(v),p,s)}if(k!==O.length)throw Error("fanout")}
 const seen=new Set(),ports=new Set();for(const [a,b,s] of edges){let u=Math.floor(a/4),v=Math.floor(b/4),key=Math.min(u,v)+":"+Math.max(u,v);if(u===v||seen.has(key)||ports.has(a)||ports.has(b)||![0,1].includes(s))throw Error("not simple signed 4-regular");seen.add(key);ports.add(a);ports.add(b)}if(used.some(x=>x!==4)||ports.size!==4*types.length)throw Error("degree");
 return {network:{format:"STRICT-EB4-v1",types,edges},source_map:{original_n:n,ternary_clauses:F,original_clause_ids:parents,representative_ports:reps,vertex_provenance:owners}}
}

function run(G){
 const {types,edges}=G, n=4*types.length;let P=Array.from({length:n},(_,i)=>i),S=new Uint8Array(n),size=new Int32Array(n).fill(1),unions=0,work=0;
 function find(a){let s=0;while(P[a]!==a){s^=S[a];a=P[a];work++}return [a,s]}
 function union(a,b,s){let [x,u]=find(a),[y,v]=find(b);unions++;if(x===y){if((u^v)!==s)throw Error("inconsistent equality");return}if(size[x]<size[y])[x,y]=[y,x];P[y]=x;S[y]=u^v^s;size[x]+=size[y]}
 for(let i=0;i<types.length;i++)if(types[i]==="E")for(let j=1;j<4;j++)union(4*i,4*i+j,0);
 for(const [a,b,s] of edges)union(a,b,s);
 const root=Array.from({length:n},(_,i)=>find(i));let F=[],map=new Map(),next=0;const key=r=>r.v.join(",");
 function mergeEqual(F){let M=new Map();for(const f of F){let k=key(f),g=M.get(k);if(g){let a=new Set(f.w);g.w=g.w.filter(x=>a.has(x));g.ids.push(...f.ids)}else M.set(k,{v:f.v.slice(),w:f.w.slice(),ids:f.ids.slice()})}return [...M.values()]}
 for(let i=0;i<types.length;i++)if(types[i]==="B"){let rr=root.slice(4*i,4*i+4).map(([r,s])=>{if(!map.has(r))map.set(r,next++);return [map.get(r),s]});let v=[...new Set(rr.map(x=>x[0]))].sort((a,b)=>a-b),w=[];for(let x=0;x<2**v.length;x++){work++;if(rr.reduce((a,[r,s])=>a+(((x>>v.indexOf(r))&1)^s),0)===2)w.push(x)}F.push({v,w,ids:[i]})}
 const n0=next, raw=F.length;F=mergeEqual(F);const dedup=F.length;
 const trace=[];let joinChecks=0;
 function project(x,from,to){let y=0;for(let j=0;j<to.length;j++)y|=((x>>from.indexOf(to[j]))&1)<<j;return y}
 // Exhaust degree-1/2 exact elimination, smallest bucket first, no source map.
 for(;;){let inc=new Map();F.forEach((f,i)=>f.v.forEach(v=>{if(!inc.has(v))inc.set(v,[]);inc.get(v).push(i)}));let best=null;for(const [v,ii] of inc)if(ii.length<=2){let u=[...new Set(ii.flatMap(i=>F[i].v))].sort((a,b)=>a-b);if(u.length<=9&&(!best||u.length<best.u.length||(u.length===best.u.length&&v<best.v)))best={v,ii,u}}if(!best)break;
 let {v,ii,u}=best,B=ii.map(i=>F[i]),out=u.filter(a=>a!==v),allowed=B.map(f=>new Set(f.w)),W=new Set(),lift={};for(let x=0;x<2**u.length;x++){joinChecks++;if(B.every((f,i)=>allowed[i].has(project(x,u,f.v)))){let y=project(x,u,out);W.add(y);lift[y]=(x>>u.indexOf(v))&1}}
 trace.push({v,out,lift,owners:B.flatMap(f=>f.ids)});F=F.filter((_,i)=>!ii.includes(i));F.push({v:out,w:[...W].sort((a,b)=>a-b),ids:B.flatMap(f=>f.ids)});F=mergeEqual(F);if(F.some(f=>!f.w.length))break
 }
 const vars=[...new Set(F.flatMap(f=>f.v))].sort((a,b)=>a-b),idx=new Map(vars.map((v,i)=>[v,i])),D=vars.length;F=F.map(f=>({v:f.v.map(v=>idx.get(v)),w:f.w,ids:f.ids}));const rootF=F.map(f=>({v:f.v,w:f.w.slice(),ids:f.ids}));
 // Affine shadow of local words and optional full semijoins; all masks local, exact.
 const parity=x=>{let s=0;while(x){s^=1;x&=x-1}return s};
 const bit=i=>1n<<BigInt(i),C=bit(D), maskrow=(f,a)=>f.v.reduce((x,v,j)=>x^((a>>j)&1?bit(v):0n),0n);
 const scopeMasks=F.map(f=>Array.from({length:2**f.v.length},(_,a)=>maskrow(f,a)));
 const pairs=[];for(let i=0;i<F.length;i++)for(let j=i+1;j<F.length;j++){let ov=F[i].v.filter(v=>F[j].v.includes(v));if(ov.length)pairs.push([i,j,ov])}
 let ledger={visits:0,xors:0,rounds:0,probes:0}, cap=12000000;
 function close(start,seed,semi=true,aff=true){
  let W=start.map(w=>w.slice()),B=new Map(),bad=false;
  function red(x){for(let i=D-1;i>=0;i--)if((x&bit(i))&&B.has(i)){x^=B.get(i);ledger.xors++}return x}
  function add(x){x=red(x);if(x===C){bad=true;return false}if(!x)return false;let i=D-1;while(!(x&bit(i)))i--;B.set(i,x);return true}
  seed.forEach(add);let change=true;while(change&&!bad){if(ledger.visits+ledger.xors>cap)return {status:"CAP"};change=false;ledger.rounds++;
   if(W.some(w=>!w.length))return {status:"NO"};
   if(aff){for(let i=0;i<F.length;i++)for(let a=1;a<scopeMasks[i].length;a++){let p=parity(W[i][0]&a),ok=true;for(const w of W[i]){ledger.visits++;if(parity(w&a)!==p){ok=false;break}}if(ok&&add(scopeMasks[i][a]^(p?C:0n)))change=true}
    if(bad)return {status:"NO"};
    for(let i=0;i<F.length;i++){let eq=[];for(let a=1;a<scopeMasks[i].length;a++){let z=red(scopeMasks[i][a]);if(z===0n||z===C)eq.push([a,Number(z===C)])}let old=W[i];W[i]=old.filter(w=>eq.every(([a,p])=>{ledger.visits++;return parity(w&a)===p}));if(old.length!==W[i].length)change=true}
   }else{ // apply seed literals directly in semijoin-only baseline
    for(const s of seed){let a=s& (C-1n);if(a===0n||(a&(a-1n))!==0n)continue;let v=a.toString(2).length-1,p=Number(Boolean(s&C));for(let i=0;i<F.length;i++){let k=F[i].v.indexOf(v);if(k<0)continue;let old=W[i];W[i]=old.filter(w=>{ledger.visits++;return ((w>>k)&1)===p});if(old.length!==W[i].length)change=true}}
   }
   if(semi)for(const [i,j,ov] of pairs){let a=new Set(W[i].map(w=>{ledger.visits++;return project(w,F[i].v,ov)})),b=new Set(W[j].map(w=>{ledger.visits++;return project(w,F[j].v,ov)}));let wi=W[i].filter(w=>{ledger.visits++;return b.has(project(w,F[i].v,ov))}),wj=W[j].filter(w=>{ledger.visits++;return a.has(project(w,F[j].v,ov))});if(wi.length!==W[i].length||wj.length!==W[j].length)change=true;W[i]=wi;W[j]=wj;if(!wi.length||!wj.length)return {status:"NO"}}
  }
  if(bad||W.some(w=>!w.length))return {status:"NO"};
  return {status:"OPEN",W,rows:[...B.values()],rank:B.size};
 }
 function compare(){let arms={};const seed=D?[bit(0)]:[];for(const [name,s,a] of [["semijoin",true,false],["affine",false,true],["hybrid",true,true]]){ledger={visits:0,xors:0,rounds:0,probes:0};let z=close(rootF.map(f=>f.w),seed,s,a);arms[name]={status:z.status,rank:z.rank,words:z.W?.reduce((a,b)=>a+b.length,0),...ledger}}
 // Guarded union of local surviving supports. A single failed guard yields the opposite pin.
 ledger={visits:0,xors:0,rounds:0,probes:0};let z=close(rootF.map(f=>f.w),seed),rows=seed.slice(),admissions=[],pinned=new Set(D?[0]:[]);if(z.status==="OPEN")for(let v=1;v<D;v++){if(pinned.has(v))continue;ledger.probes++;let a=close(z.W,[...rows,bit(v)]),b=close(z.W,[...rows,bit(v)^C]);if(a.status==="CAP"||b.status==="CAP"){z={status:"CAP"};break}if(a.status==="NO"&&b.status==="NO"){admissions.push({guard:vars[v],both:"NO"});z={status:"NO"};break}let w;if(a.status==="NO"||b.status==="NO"){let p=Number(a.status==="NO");rows.push(bit(v)^(p?C:0n));pinned.add(v);w=(p?b:a).W}else w=a.W.map((x,i)=>[...new Set([...x,...b.W[i]])].sort((a,b)=>a-b));let removed=z.W.reduce((s,x,i)=>s+x.length-w[i].length,0);if(removed||a.status==="NO"||b.status==="NO"){admissions.push({guard:vars[v],branch:[a.status,b.status],removed,rank:[a.rank,b.rank]});z=close(w,rows);if(z.status!=="OPEN")break}}
 arms.guardUnion={status:z.status,rank:z.rank,words:z.W?.reduce((a,b)=>a+b.length,0),...ledger,admissions};
 return arms}
 const arms=compare();return {ports:n,unionCalls:unions,findStepsAndTableChecks:work,n0,raw,dedup,eliminated:trace.length,joinChecks,remaining:D,factors:F.length,words:F.reduce((a,f)=>a+f.w.length,0),maxWidth:Math.max(...F.map(f=>f.v.length)),arms,chartHash:sha(JSON.stringify(rootF)),symmetryPin:vars[0],traceHash:sha(JSON.stringify(trace))}
}

const fs=require('node:fs'); const data=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));const reg=JSON.parse(fs.readFileSync(process.argv[3],'utf8'));for(const id of ['JOINT-24','RANDOM-3CNF-40']){const x=data.instances.find(x=>x.id===id),r=reg.instances.find(x=>x.alias==='EB-'+id),g=compile(x),bytes=JSON.stringify(g.network)+'\n';if(sha(bytes)!==r.sha256||bytes.length*8!==r.N_bits||sha(x.dimacs)!==r.source_cnf.sha256||sha(JSON.stringify(g.source_map)+'\n')!==r.source_map_sha256)throw Error('authentication');console.log(JSON.stringify({id,...run(g.network)}))}
