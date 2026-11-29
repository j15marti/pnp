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


function audit({sha,compile,normalize,project},registry,corpus,packingRaw){
 const R=JSON.parse(registry),C=JSON.parse(corpus),P=JSON.parse(packingRaw);
 if(sha("abc")!=="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"||sha("")!=="e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855")throw Error("sha");
 const dist=(d,a,b)=>Math.max(0,a-d,d-b);
 let localChecks=0,table=[];
 function local(a,b,c,f,d){let best=Infinity,aux=null;for(let z=0;z<2;z++)for(let u=0;u<2;u++)for(let v=0;v<2;v++){localChecks++;if((u^v)!==d)continue;const e=2*(Number(a+b+z+u!==2)+Number(1-z+c+f+v!==2));if(e<best){best=e;aux=[z,u,v]}}return {best,aux}}
 for(let f=0;f<2;f++)for(let w=0;w<8;w++){const a=(w&1)^f,b=((w>>1)&1)^f,c=((w>>2)&1)^f,k=(w&1)+((w>>1)&1)+((w>>2)&1);let row=[];for(let d=0;d<2;d++){let v=local(a,b,c,f,d);if(v.best!==2*Number(k===0||d!==Number(k===2)))throw Error("local formula");row.push(v.best)}table.push({f,w,k,row})}
 function native(ins,entry){
  const G=compile(ins),src=G.source_map,net=G.network,hash=sha(JSON.stringify(net)+"\n"),N=8*(JSON.stringify(net)+"\n").length,map=sha(JSON.stringify(src)+"\n"),cnf=sha(ins.dimacs);
  if(entry&&(hash!==entry.sha256||N!==entry.N_bits||map!==entry.source_map_sha256||cnf!==entry.source_cnf.sha256))throw Error("auth");
  const n=normalize(net),pr=project(n.factors),V=[...new Set(pr.fs.flatMap(f=>f.vs))].sort((a,b)=>a-b),residual=sha(JSON.stringify(pr.fs)+"\n");
  // Independent projection replay: use every touched factor, direct row tests and reverse bit order.
  let F=n.factors.slice(),verifyWords=0,verifyRowChecks=0;
  for(const t of pr.trace){let ps=F.filter(f=>f.vs.includes(t.v));let S=[...new Set(ps.flatMap(f=>f.vs))].filter(v=>v!==t.v).sort((a,b)=>a-b);if(S.join()!==t.vs.join())throw Error("scope");let ok=[];for(let w=0;w<2**S.length;w++){let a=new Map(S.map((v,j)=>[v,(w>>j)&1]));let ext=[];for(let b=1;b>=0;b--){verifyWords++;a.set(t.v,b);if(ps.every(f=>f.rows.some(r=>{verifyRowChecks++;return f.vs.every((v,j)=>a.get(v)===((r>>j)&1))})))ext.push(b)}if(ext.length){let j=t.rows.indexOf(w);if(j<0||!ext.includes(t.ext[j]))throw Error("lift");ok.push(w)}}if(ok.join()!==t.rows.join())throw Error("projection");F=F.filter(f=>!ps.includes(f));if(ok.length!==2**S.length)F.push({vs:S,rows:ok})}
  if(JSON.stringify(F)!==JSON.stringify(pr.fs))throw Error("chart");
  const ref=src.representative_ports,logical=(p,s)=>[n.rep[p],n.sign[p]^s],A=logical(...ref.f),seen=new Set();let portChecks=0;
  for(const [name,pair] of Object.entries(ref)){let x=logical(...pair)[0];if(seen.has(x))throw Error("non-private carrier "+name);seen.add(x)}
  if(seen.size!==new Set(n.rep).size)throw Error("unmapped carrier");
  const F3=src.ternary_clauses,m=F3.length;
  for(let i=0;i<m;i++){let [a,b,c]=F3[i],L=x=>{let [p,s]=ref["x"+Math.abs(x)];return logical(p,s^Number(x<0))},Z=logical(...ref["z"+i]),U=logical(...ref["w"+i+"_0"]),W=logical(...ref["w"+i+"_1"]);let ex=[[L(a),L(b),Z,U],[[Z[0],Z[1]^1],L(c),A,W]];for(let j=0;j<2;j++)for(let d=0;d<2;d++){let v=4*i+2*j+d;if(net.types[v]!=="B")throw Error("type");for(let k=0;k<4;k++){portChecks++;if(JSON.stringify(logical(4*v+k,0))!==JSON.stringify(ex[j][k]))throw Error("port map")}}}
  if(net.types.filter(t=>t==="B").length!==4*m)throw Error("B coverage");
  let cases=[],vertexChecks=0,edgeChecks=0,wordTests=0;
  let max=Math.max(...F3.flat().map(Math.abs));for(let seed=0;seed<4;seed++){let x=Array.from({length:max+1},(_,j)=>seed===0?0:seed===1?1:seed===2?j%2:((Math.imul(j,2654435761)>>>19)&1));let ks=F3.map(cl=>cl.reduce((s,l)=>s+(x[Math.abs(l)]^Number(l<0)),0)),U=ks.filter(k=>k===0).length,D2=ks.filter(k=>k===2).length;
   for(let D of new Set([0,m,Math.floor(m/2),D2,D2+U]))for(let f=0;f<2;f++){let d=ks.map(k=>Number(k===2)),cnt=D2;if(D<cnt){for(let i=0;i<m&&cnt>D;i++)if(d[i]){d[i]=0;cnt--}}else{for(let i=0;i<m&&cnt<D;i++)if(ks[i]===0){d[i]=1;cnt++}for(let i=0;i<m&&cnt<D;i++)if(!d[i]){d[i]=1;cnt++}}if(cnt!==D)throw Error("target");
    const root=new Map(),set=(tag,val)=>{const [r,s]=logical(...ref[tag]);if(root.has(r)&&root.get(r)!==(val^s))throw Error("carrier");root.set(r,val^s)};
    set("f",f);for(let tag of Object.keys(ref))if(/^x\d+$/.test(tag))set(tag,x[+tag.slice(1)]^f);
    for(let i=0;i<m;i++){let [a,b,c]=F3[i].map(l=>x[Math.abs(l)]^Number(l<0)^f),res=local(a,b,c,f,d[i]);set("z"+i,res.aux[0]);set("w"+i+"_0",res.aux[1]);set("w"+i+"_1",res.aux[2]);wordTests+=8}
    let bits=n.rep.map((r,i)=>{if(!root.has(r))throw Error("missing root");return root.get(r)^n.sign[i]});let B=0,DD=0;
    for(let v=0;v<net.types.length;v++){vertexChecks++;let a=bits.slice(4*v,4*v+4);if(net.types[v]==="E"){if(a.some(b=>b!==a[0]))throw Error("E")}else B+=Number(a.reduce((s,b)=>s+b,0)!==2)}
    for(let [a,b,s] of net.edges){edgeChecks++;if((bits[a]^bits[b])!==s)throw Error("edge")}
    for(let i=0;i<m;i++)DD+=bits[4*(4*i)+3]^bits[4*(4*i+2)+3];
    if(DD!==D||B!==2*(U+dist(D,D2,D2+U)))throw Error("native lift");
    cases.push({seed,f,U,D2,D,B,witnessHash:sha(bits.join(""))});
   }
  }
  return {id:ins.id,hash,N,map,cnf,m,residual,reconstruction:sha(JSON.stringify([n.rep,n.sign,pr.trace])+"\n"),remaining:V.length,factors:pr.fs.length,graphVisits:n.edgeVisits,projectionTests:pr.tests,projectionIncidence:pr.checks,verifyWords,verifyRowChecks,portChecks,vertexChecks,edgeChecks,wordTests,cases}
 }
 let roots=[];for(let id of ["JOINT-24","RANDOM-3CNF-40"]){roots.push(native(C.instances.find(x=>x.id===id),R.instances.find(x=>x.alias==="EB-"+id)))}
 // Exact local cost profiles; disjoint cost owners, shared variables relaxed between blocks.
 function profile(clauses,groups,pins=[]){
   let used=new Set(),gchecks=0;for(let G of groups){let a=0n,b=0;for(let id of G){if(used.has(id))throw Error("owner");used.add(id);for(let l of clauses[id-1]){a^=1n<<BigInt(Math.abs(l)-1);b^=Number(l<0);gchecks++}b^=1}if(a!==0n||b!==1)throw Error("parity parent")}
   let blocks=groups.concat(clauses.map((_,i)=>i+1).filter(i=>!used.has(i)).map(i=>[i])),global=[0],words=0,lits=0,updates=0,convolutions=0,profiles=[];
   for(let ids of blocks){let S=[...new Set(ids.flatMap(i=>clauses[i-1].map(Math.abs)))].sort((a,b)=>a-b);if(S.length>20)throw Error("paid cap");let G=ids.map(i=>clauses[i-1].map(l=>[S.indexOf(Math.abs(l)),Number(l<0)])),Q=Array(ids.length+1).fill(Infinity);
    for(let w=0;w<2**S.length;w++){words++;if(pins.some(([v,b])=>S.includes(v)&&((w>>S.indexOf(v))&1)!==b))continue;let U=0,D2=0;for(let cl of G){let k=0;for(let [j,s] of cl){lits++;k+=((w>>j)&1)^s}U+=Number(k===0);D2+=Number(k===2)}for(let d=0;d<Q.length;d++){updates++;Q[d]=Math.min(Q[d],2*(U+dist(d,D2,D2+U)))}}
    let next=Array(global.length+Q.length-1).fill(Infinity);for(let i=0;i<global.length;i++)for(let j=0;j<Q.length;j++){convolutions++;next[i+j]=Math.min(next[i+j],global[i]+Q[j])}global=next;profiles.push({ids,S,Q});
   }
   return {pins,groupCount:groups.length,words,lits,updates,convolutions,gchecks,global,profiles}
 }
 const ins=C.instances.find(x=>x.id==="RANDOM-3CNF-40"),clauses=ins.dimacs.trim().split("\n").slice(1).map(l=>l.trim().split(/\s+/).map(Number).slice(0,-1));if(clauses.some(c=>c.length!==3))throw Error("not 3");
 let groups=P.packing.cert,peer=profile(clauses,groups),singleton=profile(clauses,[]);let controls=[],exactWords=0;
 // All 36 provided small controls, exact global enumeration is independent of block grouping.
 for(let c of P.controls){let prof=profile(c.clauses,c.cert),exact=Array(c.clauses.length+1).fill(Infinity);for(let w=0;w<2**c.n;w++){exactWords++;let U=0,D2=0;for(let cl of c.clauses){let k=cl.reduce((s,l)=>s+(((w>>(Math.abs(l)-1))&1)^Number(l<0)),0);U+=Number(k===0);D2+=Number(k===2)}for(let d=0;d<exact.length;d++)exact[d]=Math.min(exact[d],2*(U+dist(d,D2,D2+U)))}if(prof.global.some((a,i)=>a>exact[i]))throw Error("unsound profile");controls.push({n:c.n,rep:c.rep,points:exact.length,exactMin:Math.min(...exact),relaxedMin:Math.min(...prof.global),strictPoints:prof.global.filter((a,i)=>a<exact[i]).length,words:prof.words})}
 return {table,localChecks,roots,packingHash:sha(packingRaw),peer,singleton,controls,exactWords};
}
const fs=require('node:fs'); const out=audit({sha,compile,normalize,project},...process.argv.slice(2,5).map(p=>fs.readFileSync(p,'utf8'))); console.log(JSON.stringify(out,null,2));
