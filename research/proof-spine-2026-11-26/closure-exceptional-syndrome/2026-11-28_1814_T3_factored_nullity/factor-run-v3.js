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






// Pinned compiler implementation is already included above; native normalization/projection are from prior checked dependency.
function run(I,expected,helpers){
 const {sha,compile,normalize,project}=helpers;const start=Date.now(),C=compile(I),g=C.network,raw=JSON.stringify(g)+"\n",hash=sha(raw),N=raw.length*8;
 if(expected&&(hash!==expected.sha256||N!==expected.N_bits||sha(I.dimacs)!==expected.source_cnf.sha256||sha(JSON.stringify(C.source_map)+"\n")!==expected.source_map_sha256))throw Error("identity");
 const A=normalize(g),P=project(A.factors),F=P.fs,vars=[...new Set(F.flatMap(f=>f.vs))].sort((a,b)=>a-b),h=vars.length;
 const cost={checks:0,rows:0,xors:0,trans:0,order:0,peak:0,stored:0,bitSpan:0,limit:2000000};let d=new Map(vars.map(v=>[v,3]));
 const tick=(s,k,n=1)=>{s[k]+=n;if(s.checks+s.rows+s.xors+s.trans+s.order>s.limit)throw Error("CAP")};
 const mk=(limit=2000000)=>({...cost,checks:0,rows:0,xors:0,trans:0,order:0,peak:0,stored:0,bitSpan:0,limit});
 function gac(fs,pins,s){let d=new Map(vars.map(v=>[v,3]));for(let [v,b] of pins){d.set(v,(d.get(v)??3)&(1<<b));if(!d.get(v))return null}let rs=fs.map(f=>f.rows.slice()),changed=true;while(changed){changed=false;for(let i=0;i<fs.length;i++){let f=fs[i],a=rs[i].filter(w=>{tick(s,"rows");return f.vs.every((v,j)=>{tick(s,"checks");return d.get(v)&(1<<((w>>j)&1))})});if(!a.length)return null;if(a.length<rs[i].length){rs[i]=a;changed=true}for(let j=0;j<f.vs.length;j++){let m=0;for(let w of a){tick(s,"checks");m|=1<<((w>>j)&1)}let v=f.vs[j],b=d.get(v)&m;if(!b)return null;if(b!==d.get(v)){d.set(v,b);changed=true}}}}return {rs,d}}
 const s0=mk();const root=gac(F,[],s0);if(!root)return {id:I.id,N,hash,status:"UNSAT-GAC",s0};
 const occ=new Map(vars.map(v=>[v,[]])),cols=F.map(f=>f.vs.map(()=>0n));F.forEach((f,i)=>f.vs.forEach((v,j)=>occ.get(v).push([i,j])));let m=0;
 for(const o of occ.values())for(let k=1;k<o.length;k++){let [i,j]=o[0],[p,q]=o[k],b=1n<<BigInt(m++);cols[i][j]^=b;cols[p][q]^=b}
 const word=(i,w)=>cols[i].reduce((a,b,j)=>((w>>j)&1)?a^b:a,0n);
 function lift(choices){let z=new Map();for(let i=0;i<F.length;i++)for(let j=0;j<F[i].vs.length;j++){let v=F[i].vs[j],b=(choices[i]>>j)&1;if(z.has(v)&&z.get(v)!==b)throw Error("agreement");z.set(v,b)}
 for(let e of P.trace.slice().reverse()){let w=e.vs.reduce((a,v,j)=>{if(!z.has(v))z.set(v,0);return a|(z.get(v)<<j)},0),k=e.rows.indexOf(w);if(k<0)throw Error("lift");z.set(e.v,e.ext[k])}const port=A.rep.map((v,i)=>(z.get(v)??0)^A.sign[i]);if(!g.edges.every(([a,b,s])=>(port[a]^port[b])===s)||!g.types.every((t,i)=>t==="B"?port.slice(4*i,4*i+4).reduce((a,b)=>a+b,0)===2:port.slice(4*i,4*i+4).every(x=>x===port[4*i])))throw Error("native check");return sha(port.join("")+"\n")}
 function rankBasis(vs,s){let b=new Map();for(let v of vs){v=reduce(v,b,s);if(v)b.set(v.toString(2).length-1,v)}return b}
 const masks=new WeakMap();function reduce(v,b,s){let z=masks.get(b);if(!z||z.n!==b.size){let mask=0n;for(let k of b.keys()){tick(s,"checks");mask|=1n<<BigInt(k)}z={n:b.size,mask};masks.set(b,z)}let k;while((k=v&z.mask)!==0n){tick(s,"checks");let p=k.toString(2).length-1;v^=b.get(p);tick(s,"xors");s.bitSpan+=m}return v}
 function branch(pins,s){tick(s,"order");let z=gac(F,pins,s);if(!z)return false;let v=vars.filter(v=>z.d.get(v)===3).sort((a,b)=>occ.get(b).length-occ.get(a).length||a-b)[0];if(v===undefined)return z.rs.map(r=>r[0]);return branch([...pins,[v,0]],s)||branch([...pins,[v,1]],s)}
 let baseline={status:"UNKNOWN",cost:mk(15000000)};try{let x=branch([],baseline.cost);baseline.status=x?"SAT":"UNSAT";if(x)baseline.witness=lift(x)}catch(e){if(e.message!=="CAP")throw e}
 function pilot(mode){
  let s=mk(5000000),status="UNKNOWN",periods=[],fusion=[],components=[],witness=null;let B=new Map(),target=0n,groups=F.map((f,i)=>({ids:[i],rows:new Map(root.rs[i].map(w=>[word(i,w),[[i,w]]]))}));
  // Local period generators and witness correction: keep original row dictionaries. Never treat a projected collision as a verified period.
  let originals=groups.map(g=>new Map(g.rows)),periodList=[];
  function addPeriods(){
   for(let q of groups){let vals=[...q.rows.keys()];if(!vals.length)throw Error("empty");let a=vals[0];for(let x of vals.slice(1)){let p=x^a;if(!p)continue;let ok=true;for(let y of vals){tick(s,"checks");if(!q.rows.has(y^p)){ok=false;break}}if(ok){let r=reduce(p,B,s);if(r){B.set(r.toString(2).length-1,r);periodList.push({p,ids:q.ids.slice(),table:new Map(q.rows)});periods.push(p.toString(16))}}}}
  }
  // Avoid losing correction maps: local periods are acquired only from original single factors, not already quotiented/fused supports.
  if(mode.includes("P"))addPeriods();
  for(let q of groups){let nr=new Map();for(let [x,w] of q.rows){let y=reduce(x,B,s);if(!nr.has(y))nr.set(y,w)}q.rows=nr}
  // Merge exact small nonlinear sumsets when it decreases table count or exposes an affine set. No new period credit from quotiented groups.
  if(mode.includes("F")){
   for(let round=0;round<2;round++){let used=new Set(),ng=[];for(let i=0;i<groups.length;i++){if(used.has(i))continue;let a=groups[i],best=-1,bs=0;for(let j=i+1;j<groups.length;j++){tick(s,"order");if(used.has(j))continue;let b=groups[j];if(a.rows.size*b.rows.size>64)continue;let common=a.ids.some(x=>b.ids.some(y=>F[x].vs.some(v=>F[y].vs.includes(v))));if(!common)continue;let score=a.rows.size+b.rows.size;if(score>bs){best=j;bs=score}}if(best<0){ng.push(a);continue}let b=groups[best],map=new Map();for(let [x,wx] of a.rows)for(let [y,wy] of b.rows){tick(s,"trans");let z=x^y;if(!map.has(z))map.set(z,wx.concat(wy))}if(map.size<=a.rows.size+b.rows.size){used.add(best);ng.push({ids:a.ids.concat(b.ids),rows:map});fusion.push([a.ids,b.ids,map.size])}else ng.push(a)}groups=ng}
  }
  // Split factors by fundamental circuits in the global column matroid.
  function partition(){
   let n=groups.length,parent=Array.from({length:n},(_,i)=>i),find=x=>{while(parent[x]!==x)x=parent[x];return x},join=(a,b)=>{a=find(a);b=find(b);if(a!==b)parent[b]=a},basis=new Map(),owner=[],col=[];
   for(let i=0;i<n;i++){let a=[...groups[i].rows.keys()],anchor=a[0];target^=anchor;groups[i].rows=new Map([...groups[i].rows].map(([x,w])=>[x^anchor,w]));for(let x of a.slice(1)){let v=x^anchor,tag=0n;for(let k of [...basis.keys()].sort((a,b)=>b-a)){tick(s,"checks");if((v>>BigInt(k))&1n){let b=basis.get(k);v^=b.v;tag^=b.tag;tick(s,"xors");s.bitSpan+=m}}if(v){let t=1n<<BigInt(col.length);owner.push(i);col.push(x^anchor);basis.set(v.toString(2).length-1,{v,tag:tag^t})}else{for(let j=0;j<owner.length;j++){tick(s,"checks");if((tag>>BigInt(j))&1n)join(i,owner[j])}}}}
   let v=target,tag=0n;for(let k of [...basis.keys()].sort((a,b)=>b-a)){tick(s,"checks");if((v>>BigInt(k))&1n){let b=basis.get(k);v^=b.v;tag^=b.tag;tick(s,"xors")}}if(v)return null;
   let cs=new Map();for(let i=0;i<n;i++){let k=find(i);if(!cs.has(k))cs.set(k,{g:[],t:0n});cs.get(k).g.push(groups[i])}for(let j=0;j<owner.length;j++)if((tag>>BigInt(j))&1n)cs.get(find(owner[j])).t^=col[j];return [...cs.values()]
  }
  function solve(g,t){let order=g.slice();if(mode.includes("O")){let todo=order.slice(),out=[],left=new Map(),right=new Map();const carriers=q=>[...new Set(q.ids.flatMap(i=>F[i].vs))];for(let q of todo)for(let v of carriers(q))right.set(v,(right.get(v)||0)+1);while(todo.length){let best=0,bs=Infinity;for(let j=0;j<todo.length;j++){let a=new Set(carriers(todo[j])),sc=0;for(let v of right.keys()){tick(s,"order");let u=Number(a.has(v));if((left.get(v)||0)+u>0&&right.get(v)-u>0)sc++}if(sc<bs){best=j;bs=sc}}let q=todo.splice(best,1)[0];out.push(q);for(let v of carriers(q)){left.set(v,(left.get(v)||0)+1);right.set(v,right.get(v)-1)}}order=out}let suffix=Array(order.length+1);suffix[order.length]=new Map();for(let i=order.length-1;i>=0;i--){let b=new Map(suffix[i+1]);tick(s,"checks",b.size);for(let v of order[i].rows.keys()){v=reduce(v,b,s);if(v)b.set(v.toString(2).length-1,v)}suffix[i]=b}let layer=new Map([[0n,[]]]);for(let i=0;i<order.length;i++){let L=new Map();for(let [a,wa] of layer)for(let [b,wb] of order[i].rows){tick(s,"trans");let x=a^b;if(L.has(x))continue;if(reduce(x^t,suffix[i+1],s))continue;L.set(x,wa.concat(wb));if(L.size>4096)throw Error("CAP")}layer=L;s.peak=Math.max(s.peak,L.size);s.stored+=L.size;if(!layer.size)return null}return layer.get(t)??null}
  try {
   let cs;if(mode.includes("C"))cs=partition();else {cs=[{g:groups,t:0n}];for(let q of groups){let a=[...q.rows.keys()][0];cs[0].t^=a;q.rows=new Map([...q.rows].map(([x,w])=>[x^a,w]))}}
   if(!cs)status="UNSAT";else{components=cs.map(c=>c.g.length).sort((a,b)=>b-a);let w=[];for(let c of cs){let x=solve(c.g,c.t);if(x===null){w=null;break}w=w.concat(x)}if(w===null)status="UNSAT";else{
     let choice=Array(F.length);for(let [i,x] of w)choice[i]=x;let mismatch=choice.reduce((a,x,i)=>a^word(i,x),0n);
     // Independently solve correction coefficients using original period generators, then apply their shifts to original factor words.
     let pb=new Map();for(let j=0;j<periodList.length;j++){let v=periodList[j].p,tag=1n<<BigInt(j);for(let k of [...pb.keys()].sort((a,b)=>b-a))if((v>>BigInt(k))&1n){v^=pb.get(k).v;tag^=pb.get(k).tag;tick(s,"xors")}if(v)pb.set(v.toString(2).length-1,{v,tag})}
     let tag=0n;for(let k of [...pb.keys()].sort((a,b)=>b-a))if((mismatch>>BigInt(k))&1n){mismatch^=pb.get(k).v;tag^=pb.get(k).tag;tick(s,"xors")}if(mismatch)throw Error("correction");
     for(let j=0;j<periodList.length;j++)if((tag>>BigInt(j))&1n){let p=periodList[j],i=p.ids[0],z=originals[i].get(word(i,choice[i])^p.p);if(!z)throw Error("period lift");choice[i]=z[0][1]}witness=lift(choice);status="SAT";
   }}
  }catch(e){if(e.message!=="CAP")throw e}
  return {mode,status,periodCount:periods.length,periods,fusions:fusion.length,components,cost:s,witness}
 }
 let arms=[];for(let mode of ["raw","P","PO","PCO"]){try{arms.push(pilot(mode))}catch(e){if(e.message!=="CAP")throw e;arms.push({mode,status:"UNKNOWN",reason:"preparation cap"})}}
 return {id:I.id,N,hash,cnfHash:sha(I.dimacs),cnfN:I.dimacs.length*8,mapHash:sha(JSON.stringify(C.source_map)+"\n"),h,factors:F.length,ambient:m,originalRows:F.reduce((a,f)=>a+f.rows.length,0),closedRows:root.rs.reduce((a,f)=>a+f.length,0),chartHash:sha(JSON.stringify(F)+"\n"),liftHash:sha(JSON.stringify([A.rep,A.sign,P.trace])+"\n"),projection:{tests:P.tests,checks:P.checks,eliminations:P.trace.length,edgeVisits:A.edgeVisits,wordTests:A.wordTests},s0,baseline,arms,ms:Date.now()-start}
}
const fs=require('node:fs'),corp=JSON.parse(fs.readFileSync(process.argv[2])),reg=JSON.parse(fs.readFileSync(process.argv[3]));
const cases=['JOINT-24','RANDOM-3CNF-40'].map(id=>corp.instances.find(x=>x.id===id));cases.push({"id":"SAT-CONTROL","nvars":4,"dimacs":"p cnf 4 4\n1 2 3 0\n1 -2 4 0\n-1 3 4 0\n2 3 -4 0\n"});for(const I of cases)console.log(JSON.stringify(run(I,reg.instances.find(x=>x.alias==='EB-'+I.id),{sha,compile,normalize,project})));