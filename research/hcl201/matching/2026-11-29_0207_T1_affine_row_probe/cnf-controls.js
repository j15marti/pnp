// node cnf-controls.js compile.js benchmarks.json instance-registry-v1.json
const fs=require("node:fs");
function sha(s){
 const H=[],K=[];for(let n=2;K.length<64;n++){let p=true;for(let d=2;d*d<=n;d++)if(n%d===0){p=false;break}if(p){if(H.length<8)H.push((Math.sqrt(n)*4294967296)|0);K.push((Math.cbrt(n)*4294967296)|0)}}
 const len=s.length, buf=new Uint8Array(Math.ceil((len+9)/64)*64);for(let i=0;i<len;i++){if(s.charCodeAt(i)>127)throw Error("nonASCII");buf[i]=s.charCodeAt(i)}buf[len]=128;let bits=len*8;for(let i=0;i<8;i++){buf[buf.length-1-i]=bits%256;bits=Math.floor(bits/256)}
 const rr=(x,k)=>(x>>>k)|(x<<(32-k));let w=new Int32Array(64);
 for(let b=0;b<buf.length;b+=64){for(let i=0;i<16;i++){let p=b+4*i;w[i]=(buf[p]<<24)|(buf[p+1]<<16)|(buf[p+2]<<8)|buf[p+3]}for(let i=16;i<64;i++){let x=w[i-15],y=w[i-2];w[i]=(w[i-16]+(rr(x,7)^rr(x,18)^(x>>>3))+w[i-7]+(rr(y,17)^rr(y,19)^(y>>>10)))|0}let [a,c,d,e,f,g,h,j]=H;for(let i=0;i<64;i++){let t1=(j+(rr(f,6)^rr(f,11)^rr(f,25))+((f&g)^(~f&h))+K[i]+w[i])|0,t2=((rr(a,2)^rr(a,13)^rr(a,22))+((a&c)^(a&d)^(c&d)))|0;j=h;h=g;g=f;f=(e+t1)|0;e=d;d=c;c=a;a=(t1+t2)|0}let v=[a,c,d,e,f,g,h,j];for(let i=0;i<8;i++)H[i]=(H[i]+v[i])|0}
 return H.map(x=>(x>>>0).toString(16).padStart(8,"0")).join("");
}

function solveCNF(dimacs,n,limit=100000){
 const C=dimacs.trim().split("\n").slice(1).map(x=>x.trim().split(/\s+/).map(Number).slice(0,-1));let nodes=0,visits=0,replayVisits=0,replayNodes=0;
 function rec(a){if(++nodes>limit)return {k:"UNKNOWN"};while(true){let ch=false;for(let c of C){let free=[],sat=false;for(let l of c){visits++;let v=a[Math.abs(l)];if(v<0)free.push(l);else if(v===Number(l>0)){sat=true;break}}if(sat)continue;if(!free.length)return {k:"NO"};if(free.length===1){let l=free[0];a[Math.abs(l)]=Number(l>0);ch=true}}if(!ch)break}
  let scores=new Array(n+1).fill(0);for(let c of C)if(!c.some(l=>a[Math.abs(l)]===Number(l>0)))for(let l of c)if(a[Math.abs(l)]<0)scores[Math.abs(l)]++;
  let v=0;for(let i=1;i<=n;i++)if(scores[i]>scores[v])v=i;if(!v)return {k:"YES",a:a.map(x=>Math.max(x,0))};let a0=a.slice();a0[v]=0;let z=rec(a0);if(z.k==="YES")return z;let a1=a.slice();a1[v]=1;let y=rec(a1);if(y.k==="YES")return y;return z.k==="NO"&&y.k==="NO"?{k:"NO",v,left:z,right:y}:{k:"UNKNOWN"};
 }
 let proof=rec(new Array(n+1).fill(-1));
 // Replay on restricted clauses using reverse order and one unit per scan.
 function verify(a,p){replayNodes++;while(true){let unit=null;for(let i=C.length-1;i>=0;i--){let c=C[i];replayVisits+=c.length;if(c.some(l=>a[Math.abs(l)]===Number(l>0)))continue;let u=c.filter(l=>a[Math.abs(l)]<0);if(!u.length)return true;if(u.length===1){unit=u[0];break}}if(unit===null)break;a[Math.abs(unit)]=Number(unit>0)}
 if(!p.v||a[p.v]>=0)return false;let x=a.slice(),y=a.slice();x[p.v]=0;y[p.v]=1;return verify(x,p.left)&&verify(y,p.right)}
 let checked=proof.k==="NO"?verify(new Array(n+1).fill(-1),proof):proof.k==="YES"?C.every(c=>c.some(l=>proof.a[Math.abs(l)]===Number(l>0))):false;
 if(proof.k!=="UNKNOWN"&&!checked)throw Error("CNF replay");
 return {decision:proof.k,checked,nodes,visits,replayVisits,replayNodes,proof};
}
function control(net,native,project,closure){
 let orig=native(net),p=project(orig.R,orig.count),live=[...new Set(p.R.flatMap(t=>t.s))].sort((a,b)=>a-b),map=new Map(live.map((v,i)=>[v,i])),R=p.R.map(t=>({...t,s:t.s.map(v=>map.get(v))}));
 // exact branch solver with propagation; guard stored as partial assignment on live coords.
 let visits=0,nodes=0;function rec(guard){if(++nodes>20000)return null;let a=closure(R,live.length,guard,false);visits+=a.ops;if(a.no)return false;
 let known=new Map(guard.s.map((v,j)=>[v,(guard.w>>j)&1]));for(let i=0;i<R.length;i++){let t=R[i];for(let j=0;j<t.s.length;j++){let vs=new Set(a.rows[i].map(w=>(w>>j)&1));if(vs.size===1)known.set(t.s[j],[...vs][0])}}
 if(known.size===live.length)return live.map((_,i)=>known.get(i));let v=live.findIndex((_,i)=>!known.has(i));for(let b=0;b<2;b++){let g={s:[...guard.s,v],w:guard.w|(b<<guard.s.length)},x=rec(g);if(x===null)return null;if(x!==false)return x}return false}
 // Guard uses JS bit masks. The selected SAT control has fewer than 31 live variables.
 if(live.length>=31)throw Error("too large");
 let a=rec({s:[],w:0});if(a===null)return {status:"UNKNOWN",nodes,visits};
 if(a===false)return {status:"NO",nodes,visits};let vals=new Uint8Array(orig.count);live.forEach((v,i)=>vals[v]=a[i]);
 for(let k=p.ledger.length-1;k>=0;k--){let l=p.ledger[k],w=l.output.s.reduce((z,v,i)=>z|(vals[v]<<i),0),i=l.output.r.indexOf(w);if(i<0)throw Error("lift");vals[l.v]=l.lift[i]}
 // Independently reconstruct port coordinates by traversal in physical graph.
 let m=net.types.length*4,adj=Array.from({length:m},()=>[]);function edge(a,b,s){adj[a].push([b,s]);adj[b].push([a,s])}net.edges.forEach(e=>edge(...e));net.types.forEach((t,i)=>{if(t==="E")for(let j=1;j<4;j++)edge(4*i,4*i+j,0)});
 let ports=new Int8Array(m).fill(-1),cid=0;for(let i=0;i<m;i++)if(ports[i]<0){ports[i]=vals[cid++];let q=[i];for(let j=0;j<q.length;j++)for(let [v,s] of adj[q[j]]){let x=ports[q[j]]^s;if(ports[v]<0){ports[v]=x;q.push(v)}else if(ports[v]!==x)throw Error("edge reconstruction")}}
 let verified=0;net.edges.forEach(([a,b,s])=>{if((ports[a]^ports[b])!==s)throw Error("edge");verified++});net.types.forEach((t,i)=>{let w=[...ports.slice(i*4,i*4+4)];if(t==="B"?w.reduce((a,b)=>a+b,0)!==2:!w.every(x=>x===w[0]))throw Error("vertex");verified++});
 return {status:"YES",nodes,visits,verified,ports:[...ports],live:live.length};
}
function run(compile,sha,corpus,registry){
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
 for(let name of ["JOINT-24","RANDOM-3CNF-40"]){let c=corpus.instances.find(t=>t.id===name),r=registry.instances.find(t=>t.alias==="EB-"+name);if(sha(c.dimacs)!==r.source_cnf.sha256)throw Error("CNF authentication");results.push({name,sha256:sha(c.dimacs),N:c.dimacs.length*8,...solveCNF(c.dimacs,c.nvars)})}
 let controls=[];
 for(let size of [1,2,4])for(let no of [false,true]){
 let C=[];for(let i=0;i<size;i++)for(let j=0;j<8;j++){let a=(j===7&&(!no||i>0))?6:j;C.push([0,1,2].map(k=>(3*i+k+1)*(((a>>k)&1)?-1:1)))}
 let c={id:"PAIRED-CUBE-"+size+"-"+Number(no),nvars:3*size,dimacs:"p cnf "+3*size+" "+C.length+"\n"+C.map(x=>x.join(" ")+" 0").join("\n")+"\n"},G=compile(c),b=JSON.stringify(G.network)+"\n",d=solveCNF(c.dimacs,c.nvars),p=control(G.network,native,project,closure);if(d.decision!==(no?"NO":"YES")||p.status!==(no?"NO":"YES"))throw Error("control mismatch");controls.push({id:c.id,sha256:sha(b),N:b.length*8,cnfsha:sha(c.dimacs),cnfN:c.dimacs.length*8,cnf:d,native:p})}
 return {results,controls};}
const raw=fs.readFileSync(process.argv[2],"utf8");const compile=new Function(raw.slice(raw.indexOf("function compile("),raw.indexOf("function auditLocal("))+"\nreturn compile;")();console.log(JSON.stringify(run(compile,sha,JSON.parse(fs.readFileSync(process.argv[3],"utf8")),JSON.parse(fs.readFileSync(process.argv[4],"utf8"))),null,2));
