/* node audit.js compile.js benchmarks.json registry.json indexed-interface.js */
function run(c,b,r,s){
const compile=Function(c.slice(c.indexOf("function compile("),c.indexOf("function auditLocal("))+";return compile")(),sha=Function(s.slice(0,s.indexOf("function experiment("))+";return sha")(),pre=Function(s.slice(s.indexOf("function experiment("),s.indexOf("const projected=F"))+"return {g,dig,N,cnfSha,mapSha,n,H,rows,roots:[...roots],F,steps,init,initialForced,wordChecks,joins,hops,projOps,verifyOps,scans,maxBucket};}\nreturn experiment")();
if(sha("abc")!=="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad")throw Error("hash");
const corpus=JSON.parse(b),reg=JSON.parse(r),out=[];
for(const id of ["JOINT-24","RANDOM-3CNF-40","SAT-3CLAUSE-PERIOD"]){
 const control=id.startsWith("SAT"),x=control?{id,nvars:3,dimacs:"p cnf 3 3\n1 2 3 0\n1 -2 3 0\n-1 2 3 0\n"}:corpus.instances.find(x=>x.id===id),q=pre(x,reg.instances.find(x=>x.alias==="EB-"+id),compile,sha);if(control&&q.dig!=="70c65894edfd043dcb6e783445435a01d4a425184720a97b3fb46282d1dc5880")throw Error("SAT auth");
 let events=0,cap=3000000;function tick(){if(++events>cap)throw Error("cap "+id)}
 const by=new Map(q.rows.map(f=>[f.id,[f]]));for(let s of q.steps)by.set(s.out.id,s.parents.flatMap(i=>by.get(i)));
 const root=new Map(q.roots.map(([p,v])=>[v,p])),pair=q.H.slice(0,2),raw=q.F.map(f=>({...f,owners:by.get(f.id).flatMap(r=>r.owners),A:by.get(f.id).map(r=>f.v.map(v=>r.ports.filter(([x])=>x===v).reduce((a,[x,s])=>a+(s?-1:1),0)))}));
 const occ=new Map();raw.forEach((f,i)=>f.v.forEach((v,j)=>{if(!occ.has(v))occ.set(v,[]);occ.get(v).push([i,j])}));
 const tags=raw.map(f=>f.v.map(()=>0n));let t=0;for(let l of occ.values())for(let i=1;i<l.length;i++){let[a,b]=l[0],[d,e]=l[i],m=1n<<BigInt(t++);tags[a][b]^=m;tags[d][e]^=m}
 const tag=(i,w)=>tags[i].reduce((t,m,j)=>t^((w>>j&1)?m:0n),0n);
 function add(B,v){while(v){tick();let k=v.toString(2).length-1;if(!B.has(k)){B.set(k,v);break}v^=B.get(k)}}
 function profile(ls){let pre=[0],suf=[0],B=new Map();for(let l of ls){for(let v of l)add(B,v);pre.push(B.size)}let all=B.size;B=new Map();for(let i=ls.length-1;i>=0;i--){for(let v of ls[i])add(B,v);suf.push(B.size)}suf.reverse();return pre.map((v,i)=>v+suf[i]-all)}
 function arm(bit){
  const guard=(f,w)=>bit===null||pair.length<2||!pair.every(v=>f.v.includes(v))||(((w>>f.v.indexOf(pair[0]))^(w>>f.v.indexOf(pair[1])))&1)===bit;
  if(bit!==null&&pair.length===2&&!raw.some(f=>pair.every(v=>f.v.includes(v))))throw Error("guard not localized");
  const K=new Map(),details=[],ss=raw.map((f,i)=>{
   let support=f.a.filter(w=>guard(f,w)),domain=Array.from({length:2**f.v.length},(_,w)=>w).filter(w=>guard(f,w)),dm=new Map(domain.map(w=>[w,f.A.map(row=>row.reduce((s,a,j)=>s+a*(w>>j&1),0)).join(",")])),set=new Set(support),active=f.v.map((_,j)=>f.A.some(r=>r[j]));
   for(let u=1;u<2**f.v.length;u++){if(!active.some((a,j)=>a&&(u>>j&1)))continue;let ok=true;for(let[w,d]of dm){tick();if(dm.get(w^u)!==d){ok=false;break}}if(!ok)continue;for(let w of domain){tick();if(set.has(w)!==set.has(w^u))throw Error("support changed")}let k=tag(i,u);add(K,k);details.push({factor:f.id,owners:f.owners,ports:f.v.map(v=>root.get(v)),A:f.A,domain,support,shift:u,flippedPorts:f.v.flatMap((v,j)=>u>>j&1?[root.get(v)]:[]),tag:k.toString(16)})}
   return support;
  });
  if(ss.some(s=>!s.length))return{status:"local contradiction"};
  const rem=v=>{for(let[k,m]of [...K].sort((a,b)=>b[0]-a[0])){tick();if(v>>BigInt(k)&1n)v^=m}return v};
  const dirs=ss.map((s,i)=>s.map(w=>tag(i,w^s[0]))),before=profile(dirs),after=profile(dirs.map(a=>a.map(rem)));if(before.some((x,i)=>after[i]>x))throw Error("cut increase");
  let native=null;if(control&&q.H.length<=12){
   let a=null;for(let w=0;w<2**q.H.length;w++){tick();if(bit!==null&&pair.length===2&&((w^(w>>1))&1)!==bit)continue;let b=Array(q.n).fill(-1);q.H.forEach((v,j)=>b[v]=w>>j&1);if(raw.every((f,i)=>ss[i].includes(f.v.reduce((z,v,j)=>z|(b[v]<<j),0)))){a=b;break}}
   if(a){let all=new Map([...q.rows,...q.steps.map(s=>s.out)].map(f=>[f.id,f]));for(let s of q.steps.slice().reverse()){let hit=false;for(let bit=0;bit<2;bit++){a[s.x]=bit;if(s.parents.every(i=>{let f=all.get(i);return f.a.includes(f.v.reduce((z,v,j)=>z|((a[v]<0?0:a[v])<<j),0))})){hit=true;break}}if(!hit)throw Error("lift")}
    let n=q.g.types.length*4,adj=Array.from({length:n},()=>[]);function link(a,b,s){adj[a].push([b,s]);adj[b].push([a,s])}for(let[a,b,s]of q.g.edges)link(a,b,s);q.g.types.forEach((t,i)=>{if(t==="E")for(let j=1;j<4;j++)link(4*i,4*i+j,0)});
    let v=Array(n).fill(-1);function bfs(p,b){v[p]=b;let Q=[p];for(let i=0;i<Q.length;i++)for(let[k,s]of adj[Q[i]]){tick();let z=v[Q[i]]^s;if(v[k]<0){v[k]=z;Q.push(k)}else if(v[k]!==z)throw Error("sign lift")}}for(let[p,j]of q.roots)bfs(p,a[j]<0?0:a[j]);for(let i=0;i<n;i++)if(v[i]<0)bfs(i,0);
    if(!q.g.edges.every(([a,b,s])=>(v[a]^v[b])===s)||!q.g.types.every((t,i)=>{let a=v.slice(4*i,4*i+4);return t==="E"?a.every(b=>b===a[0]):a.reduce((a,b)=>a+b,0)===2}))throw Error("native");if(bit!==null&&pair.length===2&&(v[root.get(pair[0])]^v[root.get(pair[1])])!==bit)throw Error("guard");native={status:"SAT",witness:v.join(""),vertices:q.g.types.length,edges:q.g.edges.length};
   }else native={status:"NO by full small chart enumeration"};
  }
  return{guard:bit===null?null:[...pair.map(v=>root.get(v)),bit],rank:K.size,details,words:ss.reduce((n,s)=>n+s.length,0),quotientTags:ss.reduce((n,s,i)=>n+new Set(s.map(w=>rem(tag(i,w)).toString())).size,0),cuts:{beforeMax:Math.max(...before),afterMax:Math.max(...after),improved:before.filter((x,i)=>after[i]<x).length,total:before.length},native};
 }
 let evidence={model:"STRICT-EB4-v1",instance:q.dig,N:q.N,cnf:q.cnfSha,cnfN:x.dimacs.length*8,sourceMap:q.mapSha,source:"compiler 21b9d53fb8166c819b24e708656c742cd3c24f10 corpus e315349cd6c1fe3fa696504859f28312f6aab69a registry 0c14cdc57925788cf7a451dcd5aa171dce860f2c",regions:raw.length,tagBits:t,initialForced:q.initialForced,sourceCounters:{joins:q.joins,hops:q.hops,wordChecks:q.wordChecks,projOps:q.projOps,verifyOps:q.verifyOps,scans:q.scans},root:arm(null),guard0:arm(0),guard1:arm(1),events,cap};
 out.push({id,evidence,hash:sha(JSON.stringify(evidence)+"\n")});
}
return out;
}
const fs=require('node:fs');for(const x of run(...process.argv.slice(2).map(p=>fs.readFileSync(p,'utf8'))))fs.writeFileSync(x.id+'.json',JSON.stringify(x.evidence)+'\n');
