function solve(F,n,cap=16){
 const A=Array.from({length:n+1},()=>[]), abs=Math.abs;
 F.forEach((r,i)=>r.forEach(l=>A[abs(l)].push(i)));
 const vars=r=>[...new Set(r.map(abs))].sort((a,b)=>a-b), used=new Set, removed=new Set, factors=[];
 const ev=(r,x)=>r.some(l=>x.get(abs(l))!==Number(l<0));
 let rows=0, blocks=0, tried=0, localMin=0, zeroBlocks=0;
 function table(v,p,cs){let t=Array(2**v.length).fill(0n),x=new Map;for(let w=0;w<t.length;w++){v.forEach((a,i)=>x.set(a,w>>i&1));for(let j=0;j<2**p.length;j++){p.forEach((a,i)=>x.set(a,j>>i&1));if(cs.every(r=>ev(r,x)))t[w]++;rows++}}return t}
 for(let r of F){const p=vars(r);if(p.length!==3||p.some(v=>used.has(v)))continue;tried++;
 const ids=[...new Set(p.flatMap(v=>A[v]))];if(ids.length!==5||ids.some(i=>removed.has(i)))continue;
 const cs=ids.map(i=>F[i]),v=vars(cs.flat()).filter(a=>!p.includes(a));if(v.length>3)continue;
 const t=table(v,p,cs);factors.push({v,t});p.forEach(a=>used.add(a));ids.forEach(i=>removed.add(i));blocks++;
 if(t.some(x=>x>0n)&&t.every(x=>x===0n||x>=2n))localMin++;if(t.every(x=>x===0n))zeroBlocks++;
 }
 F.forEach((r,i)=>{if(!removed.has(i)){let v=vars(r);factors.push({v,t:table(v,[],[r])})}});

 let preForced=0,sccMerged=0,preWork=0,prePasses=0;
 function replaceFactors(a){factors.length=0;for(let f of a)factors.push(f)}
 function combine(a){let by=new Map;for(let f of a){let k=f.v.join(","),g=by.get(k);if(!g){by.set(k,{v:f.v,t:f.t.slice()});continue}for(let i=0;i<f.t.length;i++){g.t[i]*=f.t[i];preWork++}}return [...by.values()]}
 function reindex(f,map){let targets=f.v.map(map),v=[...new Set(targets.filter(t=>t[0]>0).map(t=>t[0]))].sort((a,b)=>a-b);let t=Array(2**v.length),inds=targets.map(([j,b])=>[j?v.indexOf(j):-1,b]);for(let w=0;w<t.length;w++){let z=0;for(let i=0;i<inds.length;i++){let [j,b]=inds[i];z|=(b^(j<0?0:w>>j&1))<<i}t[w]=f.t[z];preWork++}return {v,t}}
 const zero=reason=>({status:"OK",n,count:"0",bits:0,blocks,localMin,rows,tried,steps:0,forced:0,width:0,work:0,peak:0,preForced,sccMerged,preWork,prePasses,zeroBy:reason});
 for(;;){prePasses++;replaceFactors(combine(factors));let pins=new Map;
  for(let f of factors){let supports=f.v.map(()=>0),any=false;for(let w=0;w<f.t.length;w++)if(f.t[w]>0n){any=true;supports.forEach((_,i)=>supports[i]|=1<<(w>>i&1));preWork++}if(!any)return zero("factor");
   for(let i=0;i<f.v.length;i++)if(supports[i]!==3){let a=f.v[i],b=Number(supports[i]===2);if(pins.has(a)&&pins.get(a)!==b)return zero("conflicting pins");pins.set(a,b)}}
  if(!pins.size)break;preForced+=pins.size;for(let v of pins.keys())used.add(v);replaceFactors(factors.map(f=>reindex(f,v=>pins.has(v)?[0,pins.get(v)]:[v,0])));
 }
 let graph=Array.from({length:2*n+2},()=>[]),rev=Array.from({length:2*n+2},()=>[]);
 function edge(a,b){graph[a].push(b);rev[b].push(a)}
 for(let f of factors)if(f.v.length===2){let [a,b]=f.v;for(let w=0;w<4;w++)if(f.t[w]===0n){let x=w&1,y=w>>1;edge(2*a+x,2*b+(1-y));edge(2*b+y,2*a+(1-x));}}
 let seen=new Uint8Array(2*n+2),order=[];
 for(let v=1;v<=n;v++)if(!used.has(v))for(let b=0;b<2;b++){let a=2*v+b;if(seen[a])continue;let stack=[a];while(stack.length){let u=stack.pop();if(u<0){order.push(~u);continue}if(seen[u])continue;seen[u]=1;stack.push(~u);for(let w of graph[u])if(!seen[w])stack.push(w)}}
 let comp=new Int32Array(2*n+2).fill(-1),nc=0;
 for(let i=order.length-1;i>=0;i--){let u=order[i];if(comp[u]>=0)continue;comp[u]=nc;let stack=[u];while(stack.length){let a=stack.pop();for(let b of rev[a])if(comp[b]<0){comp[b]=nc;stack.push(b)}}nc++}
 let pairs=new Map,mapping=new Map;
 for(let v=1;v<=n;v++)if(!used.has(v)){let a=comp[2*v],b=comp[2*v+1];if(a===b)return zero("SCC");let k=Math.min(a,b)+","+Math.max(a,b);if(!pairs.has(k)){pairs.set(k,[v,a]);mapping.set(v,[v,0])}else{let [r,c]=pairs.get(k);mapping.set(v,[r,Number(a!==c)]);used.add(v);sccMerged++}}
 replaceFactors(combine(factors.map(f=>reindex(f,v=>mapping.get(v)))));
 const adj=Array.from({length:n+1},()=>new Set),live=new Set;let scalar=1n,work=0,peak=0,width=0,steps=0;
 function add(f){if(!f.v.length){scalar*=f.t[0];return}live.add(f);f.v.forEach(v=>adj[v].add(f));}
 function del(f){live.delete(f);f.v.forEach(v=>adj[v].delete(f));}
 factors.forEach(add);let remaining=new Set(Array.from({length:n},(_,i)=>i+1).filter(v=>!used.has(v)));
 const activeNeighbors=v=>[...new Set([...adj[v]].flatMap(f=>f.v).filter(w=>w!==v))].sort((a,b)=>a-b);
 const fixed=v=>{for(let f of adj[v])if(f.v.length===1){if(f.t[0]===0n&&f.t[1]===0n)return -2;if(f.t[0]===0n)return 1;if(f.t[1]===0n)return 0;}return -1};
 // Lazy priority buckets. Priority -1 for forced, otherwise degree. Recompute on all affected variables.
 const buckets=Array.from({length:n+2},()=>new Set),priority=new Int32Array(n+1).fill(-1);
 function refresh(v){if(!remaining.has(v))return;if(priority[v]>=0)buckets[priority[v]].delete(v);let p=fixed(v)!==-1?0:activeNeighbors(v).length+1;priority[v]=p;buckets[p].add(v)}
 remaining.forEach(refresh);let forced=0;
 while(remaining.size&&scalar){let b=buckets.findIndex(s=>s.size);if(b<0)throw Error("no bucket");let v=buckets[b].values().next().value;buckets[b].delete(v);priority[v]=-1;
  let fx=fixed(v);if(fx===-2){scalar=0n;break}let near=activeNeighbors(v),fs=[...adj[v]],w=near.length;
  if(fx>=0){forced++;steps++;fs.forEach(del);remaining.delete(v);fs.forEach(f=>add(reindex(f,a=>a===v?[0,fx]:[a,0])));near.forEach(refresh);peak=Math.max(peak,live.size);continue}
  if(w>cap)return {status:"width-cap",n,blocks,steps,width,w,remaining:remaining.size,tried,localMin,preForced,sccMerged,preWork,prePasses};
  width=Math.max(width,w);if(fx>=0)forced++;
  let out=Array(2**w).fill(0n),maps=fs.map(f=>f.v.map(a=>a===v?-1:near.indexOf(a)));
  for(let z=0;z<out.length;z++)for(let u of fx>=0?[fx]:[0,1]){let prod=1n;for(let j=0;j<fs.length;j++){let i=0;for(let h=0;h<maps[j].length;h++){let k=maps[j][h];i|=(k<0?u:(z>>k&1))<<h}prod*=fs[j].t[i];work++;if(!prod)break}out[z]+=prod;}
  fs.forEach(del);remaining.delete(v);steps++;add({v:near,t:out});near.forEach(refresh);peak=Math.max(peak,live.size); 
 }
 return {status:"OK",n,count:scalar.toString(),bits:scalar===0n?0:scalar.toString(2).length,blocks,localMin,zeroBlocks,rows,tried,steps,forced,width,work,peak,preForced,sccMerged,preWork,prePasses}
}
function gen(extra,sat){
 let F=Array.from({length:8},(_,k)=>[1,2,3].map(v=>k>>(v-1)&1?-v:v));if(sat)F[7]=F[0].slice();
 let n=3;for(let i=0;i<extra;i++){F.push([1,n+1,n+2]);n+=2}
 let sn=n,s=n+1,p=n+2,q=n+3;n+=3;let C=[];
 for(let [a,b,c] of F)for(let i=0;i<2;i++){n++;C.push([s,a,n],[-n,b,c])}
 for(let u of [p,-p])for(let v of [q,-q])C.push([-s,u,v]);
 let B=[],id=0,groups=Array.from({length:n+1},()=>[]),ports=[];
 const fresh=()=>++id;
 const S=(l,a,b,c)=>[[l[0],-a,b],[l[1],-b,c],[l[2],a,-c],[a,b,c],[-a,-b,-c]];
 const P=(l,a,b,c)=>[[l[0],a,-b],[l[1],b,c],[l[2],-a,c],[a,-b,-c],[-a,b,-c]];
 for(let cl of C){let c=[];for(let l of cl){let a=fresh();groups[Math.abs(l)].push(a);c.push(l>0?a:-a);ports.push(l>0?-a:a)}B.push(c)}
 for(let g of groups)for(let j=0;j<g.length;j++){let u=g[j],v=g[(j+1)%g.length],a=fresh(),z=fresh();B.push([-u,v,-a]);ports.push(-a);for(let l of [[a,z,z],[a,-z,-z]])B.push(...S(l,fresh(),fresh(),fresh()))}
 for(let i=0;i<ports.length;i+=3)B.push(...P(ports.slice(i,i+3),fresh(),fresh(),fresh()));
 return {F,sn,B,n:id}
}
module.exports={solve,gen};
if(require.main===module){const crypto=require('crypto');for(let g of [0,4,16,64,256])for(let sat of [false,true]){const {B,n,F,sn}=gen(g,sat);const dimacs=(a,v)=>'p cnf '+v+' '+a.length+'\n'+a.map(r=>r.join(' ')+' 0\n').join('');const raw=dimacs(B,n);const sha=s=>crypto.createHash('sha256').update(s).digest('hex');let r=solve(B,n);console.log(JSON.stringify({g,sat,N:8*raw.length,sha:sha(raw),sourceSHA:sha(dimacs(F,sn)),...r}));}}
