// Run node pilot.js /path/to/pinned/benchmarks.json
const fs=require("node:fs");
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
function sha256(s){const K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];let H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];let n=s.length,len=Math.ceil((n+9)/64)*64,w=new Int32Array(64);let rr=(x,k)=>(x>>>k)|(x<<(32-k));for(let o=0;o<len;o+=64){for(let j=0;j<16;j++){let v=0;for(let k=0;k<4;k++){let i=o+j*4+k,b=i<n?s.charCodeAt(i):i===n?128:i>=len-4?((n*8)>>>((len-1-i)*8))&255:0;v=(v<<8)|b}w[j]=v}for(let j=16;j<64;j++){let a=w[j-15],b=w[j-2];w[j]=(w[j-16]+(rr(a,7)^rr(a,18)^(a>>>3))+w[j-7]+(rr(b,17)^rr(b,19)^(b>>>10)))|0}let [a,b,c,d,e,f,g,h]=H;for(let j=0;j<64;j++){let t=(h+(rr(e,6)^rr(e,11)^rr(e,25))+((e&f)^(~e&g))+K[j]+w[j])|0;let u=((rr(a,2)^rr(a,13)^rr(a,22))+((a&b)^(a&c)^(b&c)))|0;h=g;g=f;f=e;e=(d+t)|0;d=c;c=b;b=a;a=(t+u)|0}H=H.map((v,i)=>(v+[a,b,c,d,e,f,g,h][i])|0)}return H.map(v=>(v>>>0).toString(16).padStart(8,"0")).join("")}

function zero(net,cap=1000){
 const n=net.types.length*4,p=new Int32Array(n),s=new Uint8Array(n);for(let i=0;i<n;i++)p[i]=i;
 function find(a){if(a!==p[a]){let t=p[a];p[a]=find(t);s[a]^=s[t]}return p[a]}
 function join(a,b,k){let u=find(a),v=find(b),d=s[a]^s[b]^k;if(u===v){if(d)throw Error("hard contradiction");return}if(u>v){p[u]=v;s[u]=d}else{p[v]=u;s[v]=d}}
 net.edges.forEach(([a,b,k])=>join(a,b,k));net.types.forEach((t,v)=>{if(t==="E")for(let j=1;j<4;j++)join(4*v,4*v+j,0)});
 let root=Array.from({length:n},(_,i)=>find(i)),F=[],work={initialRows:0,earlyRows:0,elimRows:0,elimScan:0,verifyElim:0,solveRows:0,checkRows:0,nodes:0,checkerNodes:0},trace=[],m=new Map();
 net.types.forEach((t,v)=>{if(t!=="B")return;let ports=[4*v,4*v+1,4*v+2,4*v+3],scope=[...new Set(ports.map(i=>root[i]))].sort((a,b)=>a-b),rows=[];for(let w=0;w<1<<scope.length;w++){work.initialRows++;if(ports.reduce((a,i)=>a+(((w>>scope.indexOf(root[i]))&1)^s[i]),0)===2)rows.push(w)}let key=scope.join(",")+":"+rows.join(",");if(m.has(key))m.get(key).owners.push(v);else{let f={id:"b"+v,scope,rows,owners:[v]};m.set(key,f);F.push(f)}});
 let duplicateEven=F.every(f=>f.owners.length%2===0),allvars=[...new Set(F.flatMap(f=>f.scope))].sort((a,b)=>a-b),initial=F.length;
 function close(F,d,reverse,key){let changed=true;while(changed){changed=false;for(let ii=0;ii<F.length;ii++){let f=F[reverse?F.length-1-ii:ii],ok=false,mask=f.scope.map(()=>0);for(let w of f.rows){work[key]++;if(f.scope.every((v,k)=>d[v]&(1<<((w>>k)&1)))){ok=true;f.scope.forEach((v,k)=>mask[k]|=1<<((w>>k)&1))}}if(!ok)return false;for(let i=0;i<f.scope.length;i++){let v=f.scope[i],a=d[v]&mask[i];if(a!==d[v]){d[v]=a;changed=true}}}}return true}
 let dom=new Uint8Array(n).fill(3),early=close(F,dom,false,"earlyRows"),earlyForced=allvars.filter(v=>dom[v]!==3).map(v=>[v,dom[v]===2?1:0]);
 // Keep original constraints, record the early forced result; exact source-only elimination.
 let live=new Set(allvars),peak=F.reduce((a,f)=>a+f.rows.length,0);
 function getword(scope,union,w){return scope.reduce((a,v,k)=>a|(((w>>union.indexOf(v))&1)<<k),0)}
 while(true){let selected=null;
  for(let v of live){let fs=F.filter(f=>{work.elimScan++;return f.scope.includes(v)}),scope=[...new Set(fs.flatMap(f=>f.scope))].filter(x=>x!==v).sort((a,b)=>a-b);if(scope.length<=3&&(!selected||scope.length<selected.scope.length||scope.length===selected.scope.length&&v<selected.v))selected={v,fs,scope}}
  if(!selected)break;let {v,fs,scope}=selected,un=[...scope,v],rows=[],lift=[];
  for(let a=0;a<1<<scope.length;a++){let opts=[];for(let b=0;b<2;b++){let w=a|(b<<scope.length),ok=true;for(let f of fs){work.elimRows++;if(!f.rows.includes(getword(f.scope,un,w))){ok=false;break}}if(ok)opts.push(b)}if(opts.length){rows.push(a);lift.push([a,opts[0]])}}
  // independent direct compatibility enumeration, no getword use
  for(let a=0;a<1<<scope.length;a++){let ok=false;for(let b=0;b<2;b++){let d=new Map(scope.map((x,k)=>[x,(a>>k)&1]));d.set(v,b);let good=true;for(let f of fs){work.verifyElim++;let match=f.rows.some(w=>f.scope.every((x,k)=>d.get(x)===((w>>k)&1)));if(!match){good=false;break}}if(good)ok=true}if(ok!==rows.includes(a))throw Error("elimination mismatch")}
  let out={id:"q"+trace.length,scope,rows,owners:fs.flatMap(f=>f.owners)};trace.push({v,parents:fs.map(f=>f.id),out,lift});let set=new Set(fs);F=F.filter(f=>!set.has(f));if(rows.length!==1<<scope.length)F.push(out);live.delete(v);peak=Math.max(peak,F.reduce((a,f)=>a+f.rows.length,0))
 }
 let vv=[...live],inc=new Map(vv.map(v=>[v,F.filter(f=>f.scope.includes(v)).length]));
 function dfs(d){if(++work.nodes>cap)return {type:"UNKNOWN"};if(!close(F,d,false,"solveRows"))return {type:"NO"};let v=vv.filter(v=>d[v]===3).sort((a,b)=>inc.get(b)-inc.get(a)||a-b)[0];if(v===undefined)return {type:"YES",ones:vv.filter(v=>d[v]===2)};let a=d.slice(),b=d.slice();a[v]=1;b[v]=2;let l=dfs(a);if(l.type==="YES"||l.type==="UNKNOWN")return l;let r=dfs(b);if(r.type==="YES"||r.type==="UNKNOWN")return r;return {type:"BRANCH",v,l,r}}
 let proof=dfs(new Uint8Array(n).fill(3)),decision=proof.type==="NO"||proof.type==="BRANCH"?"UNSAT":proof.type==="YES"?"SAT":"UNKNOWN",witness=null;
 function replay(t,d){work.checkerNodes++;let ok=close(F,d,true,"checkRows");if(t.type==="NO")return !ok;if(!ok)return true;if(t.type!=="BRANCH"||!live.has(t.v))return false;let a=d.slice(),b=d.slice();a[t.v]&=1;b[t.v]&=2;return replay(t.l,a)&&replay(t.r,b)}
 if(decision==="UNSAT"&&!replay(proof,new Uint8Array(n).fill(3)))throw Error("replay");
 if(decision==="SAT"){let a=new Uint8Array(n);proof.ones.forEach(v=>a[v]=1);for(let i=trace.length-1;i>=0;i--){let t=trace[i],w=t.out.scope.reduce((x,v,k)=>x|(a[v]<<k),0),r=t.lift.find(r=>r[0]===w);if(!r)throw Error("lift");a[t.v]=r[1]}let bits=root.map((r,i)=>a[r]^s[i]);for(let [u,v,k] of net.edges)if((bits[u]^bits[v])!==k)throw Error("edge check");net.types.forEach((t,i)=>{let b=bits.slice(4*i,4*i+4);if(t==="E"?!b.every(v=>v===b[0]):b.reduce((x,y)=>x+y)!==2)throw Error("vertex check")});witness=allvars.filter(v=>a[v])}
 return {decision,lower:decision==="UNSAT"?(duplicateEven?2:1):0,early,earlyForced,initialFactors:initial,initialCarriers:allvars.length,remainingCarriers:vv.length,remainingFactors:F.length,duplicateEven,peakLiveRows:peak,work,trace,remaining:F,proof,witness};
}
const corpus=JSON.parse(fs.readFileSync(process.argv[2],"utf8"));for(const id of ["JOINT-24","RANDOM-3CNF-40","SAT-control","UNSAT-control"]){let inst=corpus.instances.find(x=>x.id===id)||(id==="SAT-control"?{nvars:3,dimacs:"p cnf 3 1\n1 2 3 0\n"}:{nvars:1,dimacs:"p cnf 1 2\n1 0\n-1 0\n"});let net=compile(inst).network,raw=JSON.stringify(net)+"\n";console.log(JSON.stringify({id,hash:sha256(raw),N:raw.length*8,...zero(net)}))}
