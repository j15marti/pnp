function sha256(s){
 const K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
 let H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19],n=s.length,b=new Uint8Array(Math.ceil((n+9)/64)*64);for(let i=0;i<n;i++){if(s.charCodeAt(i)>127)throw Error("non ASCII");b[i]=s.charCodeAt(i)}b[n]=128;let dv=new DataView(b.buffer);dv.setUint32(b.length-4,n*8>>>0);dv.setUint32(b.length-8,Math.floor(n*8/2**32));const R=(x,k)=>(x>>>k)|(x<<(32-k));let w=new Int32Array(64);
 for(let i=0;i<b.length;i+=64){for(let j=0;j<16;j++)w[j]=dv.getInt32(i+4*j);for(let j=16;j<64;j++){let x=w[j-15],y=w[j-2];w[j]=(w[j-16]+(R(x,7)^R(x,18)^(x>>>3))+w[j-7]+(R(y,17)^R(y,19)^(y>>>10)))|0}let [a,c,d,e,f,g,h,k]=H;for(let j=0;j<64;j++){let t=(k+(R(f,6)^R(f,11)^R(f,25))+((f&g)^((~f)&h))+K[j]+w[j])|0,u=((R(a,2)^R(a,13)^R(a,22))+((a&c)^(a&d)^(c&d)))|0;k=h;h=g;g=f;f=(e+t)|0;e=d;d=c;c=a;a=(t+u)|0}H=H.map((v,j)=>(v+[a,c,d,e,f,g,h,k][j])|0)}
 return H.map(x=>(x>>>0).toString(16).padStart(8,"0")).join("")
}
function experiment(compile,corpus,registry,sha) {
 const parity=x=>{x^=x>>>16;x^=x>>>8;x^=x>>>4;return (0x6996>>(x&15))&1};
 const uniq=x=>[...new Set(x)].sort((a,b)=>a-b);
 const rowsum=F=>F.reduce((a,f)=>a+f.r.length,0);
 function normalize(G,C){
  const n=4*G.types.length,p=Int32Array.from({length:n},(_,i)=>i),s=new Uint8Array(n);
  function find(i){let j=i,t=0;while(p[j]!==j){t^=s[j];j=p[j];C.dsu++}let k=i,v=0;while(p[k]!==k){let q=p[k],z=s[k];p[k]=j;s[k]=t^v;v^=z;k=q;C.dsu++}return [j,t]}
  function join(a,b,z){let [i,u]=find(a),[j,v]=find(b);if(i===j){if((u^v)!==z)throw Error("parity contradiction");return}if(i>j){[i,j]=[j,i]}p[j]=i;s[j]=u^v^z}
  for(let i=0;i<G.types.length;i++)if(G.types[i]==="E")for(let j=1;j<4;j++)join(4*i,4*i+j,0);
  for(const [a,b,z] of G.edges)join(a,b,z);
  let F=[],map=new Map(),roots=new Set(),owners=0;
  for(let i=0;i<G.types.length;i++)if(G.types[i]==="B"){
   const t=[0,1,2,3].map(j=>find(4*i+j)),v=uniq(t.map(z=>z[0]));v.forEach(z=>roots.add(z));
   let r=[];for(let w=0;w<2**v.length;w++){C.local++;if(t.reduce((a,[id,z])=>a+(((w>>v.indexOf(id))&1)^z),0)===2)r.push(w)}
   const key=v.join(",")+":"+r.join(",");if(map.has(key))map.get(key).o.push(i);else{let f={v,r,o:[i]};map.set(key,f);F.push(f)}owners++;
  }
  const gauge=Math.min(...roots);F.push({v:[gauge],r:[0],o:[]});
  return {F,roots:roots.size,owners,gauge,find}
 }
 function gac(F,guard,C){
  const d=new Map(guard);let R=F.map(f=>f.r.slice()),change=true;
  while(change){change=false;for(let i=0;i<F.length;i++){
    let v=F[i].v,a=R[i],b=[];for(const w of a){C.scan++;if(v.every((x,j)=>!d.has(x)||d.get(x)===((w>>j)&1)))b.push(w)}
    R[i]=b;if(!b.length)return null;
    let z=0,o=0;for(let w of b){z|=w;o|=(~w)&((1<<v.length)-1)}
    for(let j=0;j<v.length;j++){let q=(z>>j)&1,r=(o>>j)&1;if(q!==r){let x=v[j];if(d.has(x)&&d.get(x)!==q)return null;if(!d.has(x)){d.set(x,q);change=true}}}
  }}
  return {R,d}
 }
 function eliminate(F,C,cap=5){
  let steps=[];
  while(true){
   let M=new Map();F.forEach((f,i)=>f.v.forEach(x=>{if(!M.has(x))M.set(x,[]);M.get(x).push(i)}));
   let best=null;
   for(const [x,ii] of M){let v=uniq(ii.flatMap(i=>F[i].v));C.agenda++;if(v.length<=cap&&(!best||v.length<best.v.length||(v.length===best.v.length&&(ii.length<best.ii.length||(ii.length===best.ii.length&&x<best.x)))))best={x,ii,v}}
   if(!best)break;
   let {x,ii,v}=best,fs=ii.map(i=>F[i]),u=v.filter(z=>z!==x),r=[],allowed=fs.map(f=>new Set(f.r)),witness=[];
   const proj=(w,src,dst)=>dst.reduce((a,z,j)=>a|(((w>>src.indexOf(z))&1)<<j),0);
   for(let w=0;w<2**u.length;w++){let good=[];for(let b=0;b<2;b++){let full=v.reduce((a,z,j)=>a|((z===x?b:((w>>u.indexOf(z))&1))<<j),0);let yes=fs.every((f,j)=>{C.join++;return allowed[j].has(proj(full,v,f.v))});if(yes)good.push(b)}
    if(good.length){r.push(w);witness.push(good[0])}}
   // Independent direction: enumerate complete words and project every feasible word.
   let ref=new Set();for(let w=0;w<2**v.length;w++){let ok=fs.every(f=>{C.joinReplay++;return f.r.some(a=>f.v.every((z,j)=>((a>>j)&1)===((w>>v.indexOf(z))&1)))});if(ok)ref.add(proj(w,v,u))}
   if(JSON.stringify(uniq(ref))!==JSON.stringify(r))throw Error("projection replay");
   let f={v:u,r,o:fs.flatMap(f=>f.o)};steps.push({x,inputs:fs,output:f,witness});let ids=new Set(ii);F=F.filter((_,i)=>!ids.has(i));if(!u.length&&r.length){F.push(f);breakIfNone();}else F.push(f);
   function breakIfNone(){}
   if(!r.length)break;
  }
  return {F,steps}
 }
 function makeAffine(F){
  const vars=uniq(F.flatMap(f=>f.v)),pos=new Map(vars.map((x,i)=>[x,i])),rhs=1n<<BigInt(vars.length),cache=new Map();
  function equations(v,r,C){
   let key=v.join(",")+":"+r.join(",");if(cache.has(key))return cache.get(key);
   let result=[];for(let m=1;m<2**v.length;m++){let b=parity(r[0]&m);let ok=r.every(w=>{C.hull++;return parity(w&m)===b});if(ok){let a=b?rhs:0n;v.forEach((x,j)=>{if((m>>j)&1)a|=1n<<BigInt(pos.get(x))});result.push(a)}}cache.set(key,result);return result
  }
  function bad(R,C,reverse=false){
   let basis=new Map();for(let i=0;i<F.length;i++){let r=R[i];if(!r.length)return true;for(let a of equations(F[i].v,r,C)){while((a&(rhs-1n))!==0n){let v=a&(rhs-1n),p=reverse?1n<<BigInt(v.toString(2).length-1):v&(-v);C.xor++;if(basis.has(p))a^=basis.get(p);else{basis.set(p,a);a=0n;break}}if(a===rhs)return true}}return false
  }
  return bad
 }
 function replayGAC(F,guard,C){
  let R=F.map(f=>f.r.filter(w=>f.v.every((x,j)=>!guard.has(x)||guard.get(x)===((w>>j)&1))));let changed=true;
  while(changed){changed=false;let dom=new Map();
   for(let i=0;i<F.length;i++){if(!R[i].length)return null;for(let j=0;j<F[i].v.length;j++){let x=F[i].v[j],m=0;for(let w of R[i]){C.replay++;m|=1<<((w>>j)&1)}dom.set(x,(dom.get(x)??3)&m);if(!dom.get(x))return null}}
   for(let i=0;i<F.length;i++){let b=R[i].filter(w=>{C.replay++;return F[i].v.every((x,j)=>dom.get(x)&(1<<((w>>j)&1)))});if(b.length!==R[i].length)changed=true;R[i]=b}
  }return R
 }
 function run(F,mode,cap=15000000){
  let C={scan:0,hull:0,xor:0,replay:0},rounds=[],trace=[],start=rowsum(F),initial=start;
  const init=gac(F,new Map(),C);if(!init)return {decision:"UNSAT",reason:"initial GAC",C,rounds,trace};
  F=F.map((f,i)=>({...f,r:init.R[i]}));initial=rowsum(F);
  for(let round=0;round<8;round++){
   let bad=makeAffine(F),drop=F.map(()=>new Set()),probes=0,gacDrop=0,affDrop=0;
   if(mode==="affine"&&bad(F.map(f=>f.r),C)){if(!bad(F.map(f=>f.r),C,true))throw Error("affine replay");return {decision:"UNSAT",reason:"root hull",start,initial,C,rounds,trace}}
   for(let i=0;i<F.length;i++)for(let w of F[i].r){
    if(C.scan+C.hull+C.xor+C.replay>=cap)return {decision:"UNKNOWN",reason:"cap (between probes)",start,initial,C,rounds,trace};
    let guard=new Map(F[i].v.map((x,j)=>[x,(w>>j)&1])),p=gac(F,guard,C);probes++;
    let why=!p?"GAC":mode==="affine"&&bad(p.R,C)?"AFFINE":null;
    if(why){let rp=replayGAC(F,guard,C);if(why==="GAC"?rp!==null:rp===null||!bad(rp,C,true))throw Error("probe replay mismatch");drop[i].add(w);trace.push({round,i,w,why});if(why==="GAC")gacDrop++;else affDrop++}
   }
   F=F.map((f,i)=>({...f,r:f.r.filter(w=>!drop[i].has(w))}));
   rounds.push({round,probes,gacDrop,affDrop,remaining:rowsum(F)});
   if(F.some(f=>!f.r.length))return {decision:"UNSAT",reason:"empty region",start,initial,C,rounds,trace};
   if(!gacDrop&&!affDrop)return {decision:"UNKNOWN",reason:"fixed point",start,initial,C,rounds,trace};
  }
  return {decision:"UNKNOWN",reason:"round cap",start,initial,C,rounds,trace}
 }
 function feedback(dimacs){
  const clauses=dimacs.trim().split("\n").slice(1).map(l=>l.trim().split(/\s+/).map(Number).slice(0,-1)),n=+dimacs.split(/\s+/)[2];
  function arm(start,mod){let x=Array(n).fill(start),visits=0,moves=[];function score(){let bad=0,res=0;for(const c of clauses){let k=0,s=0;for(let l of c){visits++;if(x[Math.abs(l)-1]===(l>0?1:0)){k++;s+=l>0?1:-1}}if(!k)bad++;else if(s%3===0)res++}return [bad,res]}
   let sc=score(),initial=sc[0];while(sc[0]){let best=null;for(let i=0;i<n;i++){x[i]^=1;let y=score();x[i]^=1;if(y[0]<sc[0]&&(!best||y[0]<best.y[0]||(y[0]===best.y[0]&&mod&&y[1]<best.y[1])))best={i,y}}if(!best)break;x[best.i]^=1;sc=best.y;moves.push(best.i+1)}return {initial,final:sc[0],moves,visits}}
  return [0,1].map(s=>({start:s,table:arm(s,false),mod3:arm(s,true)}))
 }
 let out=[];
 for(const id of ["JOINT-24","RANDOM-3CNF-40","CONTROL-SAT","CONTROL-UNSAT"]){
  let instance=corpus.instances.find(x=>x.id===id),reg=registry.instances.find(x=>x.alias==="EB-"+id);
  if(!instance){let d=id.endsWith("UNSAT")?"p cnf 2 2\n1 0\n-1 0\n":"p cnf 2 2\n1 0\n-1 2 0\n";instance={id,nvars:2,dimacs:d}}
  let {network,source_map}=compile(instance),native=JSON.stringify(network)+"\n",map=JSON.stringify(source_map)+"\n";
  let auth={sha:sha(native),N:native.length*8,cnf:sha(instance.dimacs),map:sha(map)};
  if(reg&&(auth.sha!==reg.sha256||auth.N!==reg.N_bits||auth.cnf!==reg.source_cnf.sha256||auth.map!==reg.source_map_sha256))throw Error("authentication "+id+JSON.stringify(auth));
  let C={dsu:0,local:0,scan:0,agenda:0,join:0,joinReplay:0},norm=normalize(network,C);
  let init=gac(norm.F,new Map(),C),baseline=null,hybrid=null,projection=null;
  if(init){
   let before=norm.F.map((f,i)=>({...f,r:init.R[i]}));projection=eliminate(before,C,5);
   if(projection.F.some(f=>!f.r.length))baseline=hybrid={decision:"UNSAT",reason:"exact projection"};
   else {baseline=run(projection.F,"plain");hybrid=run(projection.F,"affine")}
  }else baseline=hybrid={decision:"UNSAT",reason:"native GAC"};
  out.push({id,auth,roots:norm.roots,owners:norm.owners,gauge:norm.gauge,initialFactors:norm.F.length,initialRows:rowsum(norm.F),earlyForced:init?.d.size??null,C,projection:projection?{steps:projection.steps.length,variables:uniq(projection.F.flatMap(f=>f.v)).length,factors:projection.F.length,rows:rowsum(projection.F),chart:projection.F,trace:projection.steps}:null,baseline,hybrid,feedback:feedback(instance.dimacs)})
 }
 return out
}
const fs=require("fs"); const c=fs.readFileSync(process.argv[2],"utf8"); const compile=Function(c.slice(c.indexOf("function compile("),c.indexOf("function auditLocal("))+";return compile")(); console.log(JSON.stringify(experiment(compile,JSON.parse(fs.readFileSync(process.argv[3],"utf8")),JSON.parse(fs.readFileSync(process.argv[4],"utf8")),sha256)));