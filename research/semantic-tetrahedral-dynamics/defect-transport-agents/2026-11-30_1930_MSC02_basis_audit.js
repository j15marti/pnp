// Standalone Node.js; deterministic audit, no dependencies.
function audit(){
 const bit=i=>1n<<BigInt(i), low=n=>bit(n)-1n, range=n=>Array.from({length:n},(_,i)=>i);
 const parity=x=>{let p=0;while(x){p^=1;x&=x-1n}return p};
 function reduce(n, rows){
  const a=rows.slice();let t=0, piv=[];
  for(let j=0;j<n;j++){let k=a.findIndex((v,i)=>i>=t&&!!(v&bit(j)));if(k<0)continue;[a[t],a[k]]=[a[k],a[t]];for(let i=0;i<a.length;i++)if(i!==t&&(a[i]&bit(j)))a[i]^=a[t];piv.push(j);t++}
  if(a.slice(t).some(x=>x===bit(n)))return null;
  return {rows:a.slice(0,t),piv};
 }
 function affine(n,rows){
  const R=reduce(n,rows);if(!R)return null;
  const free=range(n).filter(i=>!R.piv.includes(i)), h=free.length,f=Array(n).fill(0n);
  free.forEach((j,i)=>f[j]=bit(i));
  R.piv.forEach((j,i)=>{let a=(R.rows[i]&bit(n))?bit(h):0n;free.forEach((v,k)=>{if(R.rows[i]&bit(v))a^=bit(k)});f[j]=a});
  return {h,f};
 }
 function sub(row,n,f,h){let a=(row&bit(n))?bit(h):0n;for(let i=0;i<n;i++)if(row&bit(i))a^=f[i];return a}
 function normalize(n,events,lift){
  let rounds=0;
  for(;;){
   let forced=[],groups=new Map();
   for(const E of events){const R=reduce(n,E);if(!R)continue;if(!R.rows.length)return null;
    if(R.rows.length===1){forced.push(R.rows[0]^bit(n));continue}
    if(R.rows.length!==2)throw Error("not rank two");
    const [a,b]=R.rows.map(x=>x&low(n)),v=Number(!!(R.rows[0]&bit(n)))+2*Number(!!(R.rows[1]&bit(n))),key=a+","+b;
    if(!groups.has(key))groups.set(key,{a,b,mask:0});groups.get(key).mask|=1<<v;
   }
   let next=[];
   for(const {a,b,mask} of groups.values()){
    const allowed=range(4).filter(v=>!(mask&(1<<v)));if(!allowed.length)return null;
    if(allowed.length===3){const v=range(4).find(v=>mask&(1<<v));next.push([a^((v&1)?bit(n):0n),b^((v&2)?bit(n):0n)])}
    else if(allowed.length===1){const v=allowed[0];forced.push(a^((v&1)?bit(n):0n),b^((v&2)?bit(n):0n))}
    else {const [u,v]=allowed,d=u^v,c=d===1?2:d===2?1:3;forced.push(((c&1)?a:0n)^((c&2)?b:0n)^(parity(BigInt(c&u))?bit(n):0n))}
   }
   if(!forced.length)return {n,events:next,lift,rounds};
   const U=affine(n,forced);if(!U)return null;if(U.h>=n)throw Error("nondecreasing");
   events=next.map(E=>E.map(x=>sub(x,n,U.f,U.h)));lift=lift.map(x=>sub(x,n,U.f,U.h));n=U.h;rounds++;
  }
 }
 function basis(vs){
  const p=new Map(), chosen=[];
  for(const v of vs){let x=v,c=bit(chosen.length);while(x){let j=x.toString(2).length-1;if(!p.has(j)){p.set(j,[x,c]);chosen.push(v);break}const [y,z]=p.get(j);x^=y;c^=z}}
  function coord(v){let x=v,c=0n;while(x){const q=p.get(x.toString(2).length-1);if(!q)throw Error("outside span");x^=q[0];c^=q[1]}return c}
  return {chosen,coord};
 }
 function plan(n,events){
  const weights=new Map(),planes=events.map(E=>{const [a,b]=E.map(x=>x&low(n)),v=Number(!!(E[0]&bit(n)))+2*Number(!!(E[1]&bit(n)));const lines=[a,b,a^b];for(const x of lines)weights.set(x,(weights.get(x)||0)+1);return {lines,v}});
  const sorted=[...weights.keys()].sort((a,b)=>weights.get(b)-weights.get(a)||(a<b?-1:a>b?1:0)),B=basis([...sorted,...range(n).map(bit)]),index=new Map(B.chosen.map((v,i)=>[v,i]));
  let score=0,extras=[], factors=[];
  for(const {lines,v} of planes){let arr=lines.filter(x=>index.has(x));score+=arr.length;for(const x of lines)if(arr.length<2&&!arr.includes(x))arr.push(x);
   const vals=[v&1,(v>>1)&1,(v&1)^((v>>1)&1)];factors.push(arr.map(x=>{let i=index.get(x),target=vals[lines.indexOf(x)];if(i!==undefined)return {i,target};const c=B.coord(x);extras.push(c);return {c,target}}));
  }
  const E=basis(extras),k=E.chosen.length;
  return {B,E,k,score,deficit:2*events.length-score,factors,weights};
 }
 function evalWord(f,n,x){return parity(f&x)^Number(!!(f&bit(n)))}
 function isValid(n,events,x){return events.every(E=>!E.every(f=>evalWord(f,n,x)===0))}
 // Here affine equation row mask encodes row dot x = RHS; evalWord is left xor right.
 function sccSolve(n,F){
  const g=Array.from({length:2*n},()=>[]),rg=g.map(()=>[]);
  const edge=(a,b)=>{g[a].push(b);rg[b].push(a)};
  for(const c of F){if(!c.length)return null;const [a,b=a]=c;edge(a^1,b);edge(b^1,a)}
  const seen=Array(2*n).fill(false),order=[];
  for(let i=0;i<2*n;i++)if(!seen[i]){seen[i]=true;const stack=[[i,0]];while(stack.length){let top=stack.at(-1),v=top[0];if(top[1]<g[v].length){let u=g[v][top[1]++];if(!seen[u]){seen[u]=true;stack.push([u,0])}}else{order.push(v);stack.pop()}}}
  const comp=Array(2*n).fill(-1);let m=0;
  for(const v of order.reverse())if(comp[v]<0){const st=[v];comp[v]=m;while(st.length){let w=st.pop();for(const u of rg[w])if(comp[u]<0){comp[u]=m;st.push(u)}}m++}
  let x=0n;for(let i=0;i<n;i++){if(comp[2*i]===comp[2*i+1])return null;if(comp[2*i+1]>comp[2*i])x|=bit(i)}
  if(!F.every(c=>c.some(l=>Number(!!(x&bit(l>>1)))===(l&1))))throw Error("SCC assignment");
  return {g,comp,m,x};
 }
 function tagged(n,F,tags,target,all=false){
  const R=sccSolve(n,F);if(!R)return {w:null,support:new Set(),trials:0};
  const {g,comp,m,x}=R,k=tags.length, falseIds=new Set(range(n).map(i=>comp[2*i+(Number(!!(x&bit(i)))^1)])),ids=[...falseIds],idmap=new Map(ids.map((v,i)=>[v,i])),s=ids.length;
  const flip=Array(s).fill(0n),succ=Array.from({length:s},()=>[]);
  for(let i=0;i<n;i++)flip[idmap.get(comp[2*i+(Number(!!(x&bit(i)))^1)])]|=bit(i);
  for(let l=0;l<2*n;l++){const a=idmap.get(comp[l]);if(a===undefined)continue;for(const u of g[l]){const b=idmap.get(comp[u]);if(b!==undefined&&a!==b)succ[a].push(b)}}
  const close=range(s).map(i=>{let mask=bit(i),st=[i];while(st.length){let v=st.pop();for(const u of succ[v])if(!(mask&bit(u))){mask|=bit(u);st.push(u)}}return mask});
  const support=new Set();let w=null,trials=0;
  function visit(start,left,M){
   let y=x;for(let i=0;i<s;i++)if(M&bit(i))y^=flip[i];trials++;
   if(F.every(c=>c.some(l=>Number(!!(y&bit(l>>1)))===(l&1)))){
    let a=0n;tags.forEach((v,i)=>{if(parity(v&y))a|=bit(i)});support.add(a.toString());if(a===target)w=y
   }
   if(left&& (all||w===null))for(let i=start;i<s;i++){visit(i+1,left-1,M|close[i]);if(!all&&w!==null)break}
  }
  visit(0,k,0n);return {w,support,trials};
 }
 function solve(n,events,lift,cap=3){
  const U=normalize(n,events,lift);if(!U)return {status:"UNSAT",reason:"affine",trials:0};
  n=U.n;const P=plan(n,U.events),rec={h:n,m:U.events.length,deficit:P.deficit,k:P.k,rounds:U.rounds,trials:0};
  if(P.k>cap)return {...rec,status:"DECLINE"};
  for(let z=0n;z<bit(P.k);z++){
   const F=[];
   for(const factor of P.factors){let c=[],good=false;for(const l of factor){if(l.i!==undefined)c.push(2*l.i+(l.target^1));else if(parity(P.E.coord(l.c)&z)!==l.target)good=true}if(!good)F.push(c)}
   const R=tagged(n,F,P.E.chosen,z);rec.trials+=R.trials;
   if(R.w!==null){let y=0n;for(let i=0;i<n;i++)if(parity(P.B.coord(bit(i))&R.w))y|=bit(i);if(!isValid(n,U.events,y))throw Error("chart lift");let x=0n;U.lift.forEach((f,i)=>{if(evalWord(f,n,y))x|=bit(i)});return {...rec,status:"SAT",w:x.toString(16)}}
  }
  return {...rec,status:"UNSAT",reason:"tagged-2SAT"};
 }
 let state=0xa2813e71;function rand(n){state=(Math.imul(state,1664525)+1013904223)>>>0;return Math.floor(state/4294967296*n)}
 let tagCases=0,tagWords=0,tagTrials=0,chartCases=0,greedyCases=0,chartSat=0,chartUnsat=0;
 for(let q=0;q<1000;q++){
  let n=1+rand(8),F=Array.from({length:rand(18)},()=>Array.from({length:1+rand(2)},()=>rand(2*n))),E=basis(Array.from({length:rand(5)},()=>BigInt(rand(1<<n)))).chosen;
  const A=tagged(n,F,E,-1n,true),ref=new Set();tagTrials+=A.trials;
  for(let x=0n;x<bit(n);x++){tagWords++;if(F.every(c=>c.some(l=>Number(!!(x&bit(l>>1)))===(l&1)))){let z=0n;E.forEach((v,i)=>{if(parity(v&x))z|=bit(i)});ref.add(z.toString())}}
  if(A.support.size!==ref.size||[...ref].some(x=>!A.support.has(x)))throw Error("tag support");
  tagCases++;
 }
 for(let q=0;q<700;q++){
  const n=2+rand(6),events=Array.from({length:rand(12)},()=>{let a=BigInt(1+rand((1<<n)-1)),b;do{b=BigInt(1+rand((1<<n)-1))}while(a===b);return [a^(rand(2)?bit(n):0n),b^(rand(2)?bit(n):0n)]});
  const U=normalize(n,events,range(n).map(bit));const A=solve(n,events,range(n).map(bit),8);let ref=false;for(let x=0n;x<bit(n);x++)if(isValid(n,events,x))ref=true;
  if((A.status==="SAT")!==ref||A.status==="DECLINE"||(ref&&!isValid(n,events,BigInt("0x"+A.w))))throw Error("chart");
  chartCases++;if(ref)chartSat++;else chartUnsat++;
  if(U&&U.n<=4){const P=plan(U.n,U.events),pool=[...P.weights.keys()],opt={v:0};function rec(i,B,w){if(i===pool.length){opt.v=Math.max(opt.v,w);return}rec(i+1,B,w);if(basis([...B,pool[i]]).chosen.length===B.length+1)rec(i+1,[...B,pool[i]],w+P.weights.get(pool[i]))}rec(0,[],0);if(opt.v!==P.score)throw Error("greedy optimal");greedyCases++}
 }
 function prism(n){return range(n).map(i=>[(i+n-1)%n,i,(i+1)%n].sort((a,b)=>a-b))}
 function grid(r){const C=range(24*r*r).map(i=>prism(24)[i%24].map(j=>j+24*Math.floor(i/24)));function swap(a,i,b,j){const x=24*a+i,y=24*b+j,u=24*a+(i+1)%24,v=24*b+(j+1)%24;C[x]=C[x].map(c=>c===u?v:c).sort((a,b)=>a-b);C[y]=C[y].map(c=>c===v?u:c).sort((a,b)=>a-b)}for(let i=0;i<r;i++)for(let j=0;j<r;j++){const k=i*r+j;if(i+1<r)swap(k,14,k+r,2);if(j+1<r)swap(k,8,k+1,20)}return C}
 const peer=[{"n":12,"C":[[0,1,11],[0,1,7],[3,4,10],[2,3,4],[2,3,10],[7,8,9],[5,6,7],[2,6,8],[4,6,10],[5,8,9],[1,9,11],[0,5,11]]},{"n":18,"C":[[0,1,4],[1,2,6],[0,3,4],[0,1,2],[7,10,15],[5,7,14],[5,7,8],[5,8,12],[6,8,10],[4,12,17],[6,9,11],[11,13,16],[10,11,13],[12,14,17],[13,15,16],[14,15,16],[3,9,17],[2,3,9]]},{"n":24,"C":[[0,1,23],[0,1,2],[1,2,3],[2,3,4],[0,4,5],[4,5,6],[5,6,7],[6,7,8],[3,8,12],[8,10,20],[9,10,11],[10,11,12],[11,12,13],[9,13,18],[13,14,15],[14,15,16],[15,16,17],[14,16,17],[9,18,19],[17,18,19],[19,20,21],[20,21,22],[21,22,23],[7,22,23]]},{"n":30,"C":[[0,1,29],[0,1,2],[3,8,28],[0,2,13],[3,4,5],[4,5,6],[3,5,6],[6,7,8],[7,9,26],[2,9,10],[9,10,11],[10,11,12],[7,11,12],[12,13,14],[13,21,29],[14,15,16],[15,16,17],[15,17,19],[16,17,19],[18,19,20],[19,20,21],[18,20,25],[22,23,26],[22,23,27],[22,24,25],[21,24,25],[8,27,28],[23,26,27],[1,24,29],[4,14,28]]}];
 // Exact pinned source correction for row 17 in n=30, as in MSC01B.
 peer[3].C[17]=[15,17,18];
 const native=[];
 for(const [id,C] of [...[6,12,18,24].map(n=>["prism-"+n,prism(n)]),...[2,3,4,5].map(r=>["grid-"+r,grid(r)]),...peer.map(p=>["UNSAT-"+p.n,p.C])]){
  const n=C.length,cl=range(n).map(()=>[]);C.forEach((cs,i)=>cs.forEach(c=>cl[c].push(i)));if(cl.some(v=>v.length!==3))throw Error("noncubic");
  const A=affine(n,cl.map(v=>v.reduce((s,i)=>s^bit(i),bit(n))));
  let res=A?solve(A.h,cl.map(v=>v.map(i=>A.f[i]^bit(A.h))),A.f,3):{status:"UNSAT",reason:"parity",trials:0};
  let reference="not-enumerated",refTrials=0;
  if(A&&A.h<=16){reference="UNSAT";for(let y=0n;y<bit(A.h);y++){refTrials++;if(cl.every(v=>v.reduce((s,i)=>s+evalWord(A.f[i],A.h,y),0)===1)){reference="SAT";break}}}
  if(res.status==="SAT"){let x=BigInt("0x"+res.w);if(!cl.every(v=>v.reduce((s,i)=>s+Number(!!(x&bit(i))),0)===1))throw Error("native witness")}
  if(reference!=="not-enumerated"&&res.status!=="DECLINE"&&reference!==res.status)throw Error("native comparison");
  native.push({id,n,N:8*JSON.stringify(C).length,hRaw:A?.h,reference,refTrials,...res});
 }
 return {seed:"0xa2813e71",tagCases,tagWords,tagTrials,chartCases,chartSat,chartUnsat,greedyCases,native};
}
console.log(JSON.stringify(audit(),null,2));
