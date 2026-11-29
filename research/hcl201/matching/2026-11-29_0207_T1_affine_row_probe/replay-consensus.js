// node replay-consensus.js compile.js benchmarks.json instance-registry-v1.json consensus-results.json
const fs=require("node:fs");
function sha(s){
 const H=[],K=[];for(let n=2;K.length<64;n++){let p=true;for(let d=2;d*d<=n;d++)if(n%d===0){p=false;break}if(p){if(H.length<8)H.push((Math.sqrt(n)*4294967296)|0);K.push((Math.cbrt(n)*4294967296)|0)}}
 const len=s.length, buf=new Uint8Array(Math.ceil((len+9)/64)*64);for(let i=0;i<len;i++){if(s.charCodeAt(i)>127)throw Error("nonASCII");buf[i]=s.charCodeAt(i)}buf[len]=128;let bits=len*8;for(let i=0;i<8;i++){buf[buf.length-1-i]=bits%256;bits=Math.floor(bits/256)}
 const rr=(x,k)=>(x>>>k)|(x<<(32-k));let w=new Int32Array(64);
 for(let b=0;b<buf.length;b+=64){for(let i=0;i<16;i++){let p=b+4*i;w[i]=(buf[p]<<24)|(buf[p+1]<<16)|(buf[p+2]<<8)|buf[p+3]}for(let i=16;i<64;i++){let x=w[i-15],y=w[i-2];w[i]=(w[i-16]+(rr(x,7)^rr(x,18)^(x>>>3))+w[i-7]+(rr(y,17)^rr(y,19)^(y>>>10)))|0}let [a,c,d,e,f,g,h,j]=H;for(let i=0;i<64;i++){let t1=(j+(rr(f,6)^rr(f,11)^rr(f,25))+((f&g)^(~f&h))+K[i]+w[i])|0,t2=((rr(a,2)^rr(a,13)^rr(a,22))+((a&c)^(a&d)^(c&d)))|0;j=h;h=g;g=f;f=(e+t1)|0;e=d;d=c;c=a;a=(t1+t2)|0}let v=[a,c,d,e,f,g,h,j];for(let i=0;i<8;i++)H[i]=(H[i]+v[i])|0}
 return H.map(x=>(x>>>0).toString(16).padStart(8,"0")).join("");
}

function verifyNative(net,orig,p){
 let checks=0,joinChecks=0, n=4*net.types.length, par=Int32Array.from({length:n},(_,i)=>i),sz=new Int32Array(n).fill(1),off=new Uint8Array(n);
 function find(a){let s=0;while(par[a]!==a){s^=off[a];a=par[a];checks++}return [a,s]}
 function union(a,b,t){let [x,u]=find(a),[y,v]=find(b);checks++;if(x===y){if((u^v)!==t)throw Error("DSU conflict");return}if(sz[x]<sz[y]){[x,y]=[y,x];[u,v]=[v,u]}par[y]=x;off[y]=u^v^t;sz[x]+=sz[y]}
 for(let [a,b,t] of net.edges)union(a,b,t);
 net.types.forEach((t,i)=>{if(t==="E")for(let j=1;j<4;j++)union(4*i,4*i+j,0)});
 let base=new Map(),port=new Int32Array(n),sign=new Uint8Array(n),reps=[];
 for(let i=0;i<n;i++){let [x,s]=find(i);if(!base.has(x)){base.set(x,[base.size,s]);reps.push(i)}let [k,t]=base.get(x);port[i]=k;sign[i]=s^t}
 if(base.size!==orig.count)throw Error("count");
 let owners=new Set();
 for(let T of orig.R)for(let o of T.o){if(owners.has(o)||net.types[o]!=="B")throw Error("owner");owners.add(o);let ss=[...new Set([0,1,2,3].map(j=>port[4*o+j]))].sort((a,b)=>a-b);if(JSON.stringify(ss)!==JSON.stringify(T.s))throw Error("scope");
  let rr=[];for(let w=0;w<2**ss.length;w++){let k=0;for(let j=0;j<4;j++)k+=((w>>ss.indexOf(port[4*o+j]))&1)^sign[4*o+j];checks++;if(k===2)rr.push(w)}if(JSON.stringify(rr)!==JSON.stringify(T.r))throw Error("B table")}
 if(owners.size!==net.types.filter(t=>t==="B").length)throw Error("coverage");
 let cur=orig.R.slice(),key=t=>JSON.stringify(t),toMap=(t,w)=>new Map(t.s.map((v,i)=>[v,(w>>i)&1]));
 for(let l of p.ledger){let found=cur.filter(t=>t.s.includes(l.v));if(found.length!==l.old.length||JSON.stringify(found)!==JSON.stringify(l.old))throw Error("projection owners");
  let joined=new Map();
  let walk=(i,values)=>{if(i===found.length){let w=l.output.s.reduce((a,v,j)=>a|((values.get(v)||0)<<j),0);if(!joined.has(w))joined.set(w,new Set());joined.get(w).add(values.get(l.v));return}let t=found[i];for(let row of t.r){joinChecks++;let a=toMap(t,row),ok=true;for(let [v,b] of a)if(values.has(v)&&values.get(v)!==b)ok=false;if(ok)walk(i+1,new Map([...values,...a]))}};
  walk(0,new Map());let rr=[...joined.keys()].sort((a,b)=>a-b);
  if(JSON.stringify(rr)!==JSON.stringify(l.output.r)||rr.some((w,i)=>!joined.get(w).has(l.lift[i])))throw Error("join or lift");
  cur=cur.filter(t=>!t.s.includes(l.v));if(l.output.r.length!==2**l.output.s.length||!l.output.s.length)cur.push(l.output);
 }
 if(JSON.stringify(cur)!==JSON.stringify(p.R))throw Error("residual");
 return {checks,joinChecks,owners:owners.size,reps};
}
function replay(R,n,certificate){
 let count={tuples:0,maskTests:0,elimination:0,probes:0},B=1n<<BigInt(n),bits=Array.from({length:n+1},(_,i)=>1n<<BigInt(i)),ledger=[],facts=[];
 function filter(guard){let D=Array.from({length:n},()=>new Set([0,1]));if(guard)guard.s.forEach((v,j)=>D[v]=new Set([(guard.w>>j)&1]));let rows=[];
  for(;;){rows=R.map(t=>t.r.filter(w=>{count.tuples++;return t.s.every((v,j)=>D[v].has((w>>j)&1))}));if(rows.some(r=>!r.length))return null;let change=false;for(let i=R.length-1;i>=0;i--){let t=R[i];for(let j=0;j<t.s.length;j++){let v=t.s[j];for(let a of [...D[v]])if(!rows[i].some(w=>((w>>j)&1)===a)){D[v].delete(a);change=true;if(!D[v].size)return null}}}if(!change)return rows}
 }
 function parity(x){let p=0;while(x){p^=1;x&=x-1}return p}
 function equations(rows,guard){let a=facts.slice();if(guard)guard.s.forEach((v,j)=>a.push(bits[v]|(((guard.w>>j)&1)?B:0n)));for(let i=0;i<R.length;i++){let s=R[i].s,r=rows[i];for(let m=1;m<2**s.length;m++){let p=parity(m&r[0]),ok=true;for(let w of r){count.maskTests++;if(parity(m&w)!==p){ok=false;break}}if(ok){let x=p?B:0n;s.forEach((v,j)=>{if((m>>j)&1)x|=bits[v]});a.push(x)}}}return a}
 function inconsistent(A){let piv=new Array(n).fill(0n);for(let a of A){for(let k=n-1;k>=0;k--)if(a&bits[k]){if(piv[k]){a^=piv[k];count.elimination++}else{piv[k]=a;break}}if(a===B)return true}return false}
 let rootRows=filter(null);if(!rootRows)throw Error("unexpected root");
 facts=equations(rootRows,null);if(inconsistent(facts))throw Error("unexpected root affine");
 // Only stored productive covers are replayed. Nonproductive cover attempts did not change facts.
 for(let l of certificate.ledger){let t=R[l.i],want=rootRows[l.i];if(JSON.stringify(want)!==JSON.stringify(l.leaves.map(x=>x.w)))throw Error("cover incomplete");
 let target=l.newRows.map(x=>x==="CONTRADICTION"?null:BigInt("0x"+x));
 for(let w of want){count.probes++;let g={s:t.s,w},rows=filter(g);if(!rows)continue;let a=equations(rows,g);if(inconsistent(a))continue;for(let x of target){if(x===null||!inconsistent([...a,x^B]))throw Error("consensus invalid "+l.i+" "+w+" "+x)}}
 ledger.push({region:l.i,scope:t.s,owner:t.o,guards:want,newRows:l.newRows});for(let x of target)if(x!==null)facts.push(x);
 }
 return {count,ledger,terminal:certificate.ledger.some(l=>l.newRows.includes("CONTRADICTION"))?"NO":"UNKNOWN"};
}
function run(compile,sha,corpus,registry,cert){
 const pop=x=>{let p=0;while(x){p^=1;x&=x-1}return p}, bit=(x,i)=>(x>>i)&1;
 function native(net){
  const n=net.types.length*4, adj=Array.from({length:n},()=>[]);let checks=0;
  function e(a,b,s){adj[a].push([b,s]);adj[b].push([a,s])}
  for(const [a,b,s] of net.edges)e(a,b,s);
  net.types.forEach((t,i)=>{if(t==="E")for(let j=1;j<4;j++)e(4*i,4*i+j,0)});
  const id=new Int32Array(n).fill(-1),sg=new Uint8Array(n);let count=0;
  for(let i=0;i<n;i++)if(id[i]<0){id[i]=count++;let q=[i];for(let j=0;j<q.length;j++){let a=q[j];for(const [b,s] of adj[a]){checks++;if(id[b]<0){id[b]=id[a];sg[b]=sg[a]^s;q.push(b)}else if(id[b]!==id[a]||(sg[a]^sg[b])!==s)throw Error("signed conflict")}}}
  let R=[],seen=new Map();
  net.types.forEach((t,i)=>{if(t!=="B")return;let s=[...new Set([0,1,2,3].map(j=>id[4*i+j]))].sort((a,b)=>a-b),r=[];for(let w=0;w<2**s.length;w++){let k=0;for(let j=0;j<4;j++)k+=bit(w,s.indexOf(id[4*i+j]))^sg[4*i+j];if(k===2)r.push(w)}let key=JSON.stringify([s,r]);if(seen.has(key))R[seen.get(key)].o.push(i);else{seen.set(key,R.length);R.push({s,r,o:[i]})}});
  return {R,count,checks};
 }
 function project(R,n){
  R=R.map(x=>({...x,r:x.r.slice()}));let ledger=[],visits=0;
  for(;;){let inc=Array.from({length:n},()=>[]);R.forEach((t,i)=>t.s.forEach(v=>inc[v].push(i)));let v=-1,best=9,scope,idx;
   for(let j=0;j<n;j++){let a=inc[j];if(a.length===0||a.length>2)continue;let s=[...new Set(a.flatMap(i=>R[i].s))].filter(k=>k!==j).sort((a,b)=>a-b);if(s.length<best){v=j;best=s.length;scope=s;idx=a}}
   if(v<0)break;let old=idx.map(i=>R[i]),r=[],lift=[];
   for(let w=0;w<2**scope.length;w++)for(let b=0;b<2;b++){let ok=true;for(const t of old){let z=0;for(let j=0;j<t.s.length;j++)z|=(t.s[j]===v?b:bit(w,scope.indexOf(t.s[j])))<<j;visits++;if(!t.r.includes(z)){ok=false;break}}if(ok){r.push(w);lift.push(b);break}}
   let o=old.flatMap(t=>t.o).sort((a,b)=>a-b);ledger.push({v,old,output:{s:scope,r,o},lift});R=R.filter((_,i)=>!idx.includes(i));if(r.length!==2**scope.length||scope.length===0)R.push({s:scope,r,o}); // tautologies can be removed, but ledger keeps lifts
   if(r.length===0)break;
  }
  return {R,ledger,visits};
 }
 function closure(R,n,guard,aff,reverse=false,cap=40000000){
  let D=new Uint8Array(n).fill(3),rows=R.map(t=>t.r.slice()),ops=0,xors=0,rounds=0,rank=0;const bmask=Array.from({length:n},(_,i)=>1n<<BigInt(i)),constant=1n<<BigInt(n);
  if(guard)guard.s.forEach((v,j)=>D[v]=1<<bit(guard.w,j));
  const order=Array.from({length:R.length},(_,i)=>i);if(reverse)order.reverse();
  let changed=true;
  while(changed){changed=false;rounds++;for(const i of order){let t=R[i],s=t.s, support=new Uint8Array(s.length),keep=[];for(const w of rows[i]){ops++;if(s.every((v,j)=>D[v]&(1<<bit(w,j)))){keep.push(w);s.forEach((_,j)=>support[j]|=1<<bit(w,j))}}if(!keep.length)return {no:true,ops,xors,rounds,rank,reason:"empty"};if(keep.length!==rows[i].length){changed=true;rows[i]=keep}for(let j=0;j<s.length;j++){let v=s[j],d=D[v]&support[j];if(d!==D[v]){D[v]=d;changed=true}}}
   if(aff){let basis=new Array(n).fill(0n),bad=false;rank=0;
    function add(a){for(let k=0;k<n;k++)if(a&bmask[k]){if(basis[k]){a^=basis[k];xors++}else{basis[k]=a;rank++;return}}if(a&constant)bad=true}
    // Local affine hull: enumerate all parity masks over each bounded table scope; global elimination.
    for(const i of order){let s=R[i].s,r=rows[i];for(let m=1;m<2**s.length;m++){let b=pop(m&r[0]),ok=true;for(let j=1;j<r.length;j++){ops++;if(pop(m&r[j])!==b){ok=false;break}}if(ok){let a=b?constant:0n;for(let j=0;j<s.length;j++)if(bit(m,j))a|=bmask[s[j]];add(a);if(bad)return {no:true,ops,xors,rounds,rank,reason:"affine"}}}}
    // Reduced basis yields fixed values; emit only exact unit rows.
    for(let k=n-1;k>=0;k--)if(basis[k])for(let j=0;j<k;j++)if(basis[j]&bmask[k]){basis[j]^=basis[k];xors++}
    for(let k=0;k<n;k++)if((basis[k]&~constant)===bmask[k]){let d=D[k]&(basis[k]&constant?2:1);if(!d)return {no:true,ops,xors,rounds,rank,reason:"affine unit"};if(d!==D[k]){D[k]=d;changed=true}}
   }
   if(ops+xors>cap)return {no:false,capped:true,ops,xors,rounds,rank};
  }
  return {no:false,ops,xors,rounds,rank,rows};
 }
 function probe(R,n,aff,cap=15000000){
  let cur=R.map(t=>({...t,r:t.r.slice()})),records=[],cost=0,xors=0,verify=0,epochs=[],root=closure(cur,n,null,aff),affOnly=0,probes=0;cost+=root.ops;xors+=root.xors;
  if(root.no)return {status:"NO",root,records,cost,xors,verify,epochs,affOnly,probes};
  if(root.capped)return {status:"UNKNOWN",cost,xors,verify,epochs,affOnly,probes};
  for(let j=0;j<cur.length;j++)cur[j].r=root.rows[j];
  for(let ep=0;ep<10;ep++){
   let del=[];for(let i=0;i<cur.length;i++)for(const w of cur[i].r){if(cost+xors+verify>=cap)return {status:"UNKNOWN",cost,xors,verify,epochs,affOnly,probes,records};let g={s:cur[i].s,w},a=closure(cur,n,g,aff,false,cap-cost-xors-verify);cost+=a.ops;xors+=a.xors;probes++;if(a.no){let b=closure(cur,n,g,aff,true);verify+=b.ops+b.xors;if(!b.no)throw Error("reverse replay failed");if(a.reason.startsWith("affine"))affOnly++;del.push([i,w,a.reason]);}}
   if(!del.length)return {status:"UNKNOWN",cost,xors,verify,epochs,affOnly,probes,records};
   records.push(del);for(const [i,w] of del)cur[i].r=cur[i].r.filter(x=>x!==w);epochs.push(del.length);
   if(cur.some(t=>!t.r.length))return {status:"NO",cost,xors,verify,epochs,affOnly,probes,records};
   let a=closure(cur,n,null,aff);cost+=a.ops;xors+=a.xors;if(a.no){let b=closure(cur,n,null,aff,true);verify+=b.ops+b.xors;if(!b.no)throw Error("root replay");return {status:"NO",cost,xors,verify,epochs,affOnly,probes,records}}if(a.capped)return {status:"UNKNOWN",cost,xors,verify,epochs,affOnly,probes,records};for(let i=0;i<cur.length;i++)cur[i].r=a.rows[i];
  }return {status:"UNKNOWN",cost,xors,verify,epochs,affOnly,probes,records};
 }
 function feedback(dimacs,n){let C=dimacs.trim().split("\n").slice(1).map(x=>x.trim().split(/\s+/).map(Number).slice(0,-1));let out=[];for(let start=0;start<2;start++)for(let mode=0;mode<2;mode++){let x=Array(n+1).fill(start);function score(){let u=0,z=0;for(let c of C){let s=c.map(l=>x[Math.abs(l)]===(l>0?1:0)?Math.sign(l):0),k=s.reduce((a,b)=>a+b*b,0);u+=k===0?1:0;z+=k>0&&s.reduce((a,b)=>a+b,0)%3===0?1:0}return [u,z]}let first=score(),cur=first,flips=0;for(;;){let best=-1,v=cur;for(let j=1;j<=n;j++){x[j]^=1;let a=score();x[j]^=1;if(a[0]<cur[0]&&(best<0||a[0]<v[0]||(mode&&a[0]===v[0]&&a[1]<v[1]))){best=j;v=a}}if(best<0)break;x[best]^=1;cur=v;flips++}out.push({start,mode,first:first[0],final:cur[0],flips})}return out}
 let results=[];
 for(let name of ["JOINT-24","RANDOM-3CNF-40"]){
  const c=corpus.instances.find(t=>t.id===name),r=registry.instances.find(t=>t.alias==="EB-"+name),G=compile(c),bytes=JSON.stringify(G.network)+"\n",hash=sha(bytes),cnfhash=sha(c.dimacs);
  if(hash!==r.sha256||bytes.length*8!==r.N_bits||cnfhash!==r.source_cnf.sha256||c.dimacs.length*8!==r.source_cnf.N_bits)throw Error("auth mismatch "+name+" "+hash+" "+cnfhash);
  let orig=native(G.network),p=project(orig.R,orig.count);
  // Remap live coordinates (no loss; retain original component identifiers).
  let live=[...new Set(p.R.flatMap(t=>t.s))].sort((a,b)=>a-b),map=new Map(live.map((v,i)=>[v,i])),R=p.R.map(t=>({...t,s:t.s.map(v=>map.get(v))}));
  let baseline=verifyNative(G.network,orig,p),hybrid=replay(R,live.length,cert.results.find(x=>x.name===name).hybrid);baseline.liveRepresentativePorts=live.map(v=>baseline.reps[v]);delete baseline.reps;
  let rec={name,hash,N:r.N_bits,cnfhash,cnfN:r.source_cnf.N_bits,sourceMapHash:sha(JSON.stringify(G.source_map)+"\n"),normalization:{count:orig.count,physicalChecks:orig.checks,regions:orig.R.length},projection:{steps:p.ledger.length,visits:p.visits,regions:R.length,live:live.length,words:R.reduce((a,t)=>a+t.r.length,0),maxScope:Math.max(...R.map(t=>t.s.length))},baseline,hybrid,feedback:feedback(c.dimacs,c.nvars),chartHash:sha(JSON.stringify({live,R})),projectionHash:sha(JSON.stringify(p.ledger))};
  results.push(rec);
 }
 // Growing paired even parity cycle: each relation contains 000 and 111? use cubic ladder parity, plus opposite global XOR.
 let controls=[];for(let k of [4,8,16,32,64])for(let no of [0,1]){let edges=[];for(let j=0;j<k;j++){edges.push([j,(j+1)%k],[k+j,k+(j+1)%k],[j,k+j])}let R=Array.from({length:2*k},(_,i)=>({s:edges.map((e,j)=>e.includes(i)?j:-1).filter(j=>j>=0),r:Array.from({length:8},(_,w)=>w).filter(w=>pop(w)===(i===0?no:0))}));let a=closure(R,edges.length,null,false),b=closure(R,edges.length,null,true),c=closure(R,edges.length,null,true,true);if(b.no!==Boolean(no)||c.no!==b.no||a.no)throw Error("control");controls.push({k,no,plain:a.no,affine:b.no,ops:b.ops,xors:b.xors,zeroWitness:!no&&R.every(t=>t.r.includes(0))})}
 return {results,controls};
}

const raw=fs.readFileSync(process.argv[2],"utf8");const compile=new Function(raw.slice(raw.indexOf("function compile("),raw.indexOf("function auditLocal("))+"\nreturn compile;")();console.log(JSON.stringify(run(compile,sha,JSON.parse(fs.readFileSync(process.argv[3],"utf8")),JSON.parse(fs.readFileSync(process.argv[4],"utf8")),JSON.parse(fs.readFileSync(process.argv[5],"utf8"))),null,2));
