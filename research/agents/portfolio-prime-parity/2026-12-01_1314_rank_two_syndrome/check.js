/* node check.js path/to/pinned/benchmarks.json; no dependencies */
function checker(corpus) {
 const assert=(b,m)=>{if(!b)throw Error(m)};
 const bit=i=>1n<<BigInt(i), parity=x=>{let p=0;while(x){x&=x-1n;p^=1}return p}, hi=x=>x.toString(2).length-1;
 const norm=(c,terms)=>{let m=new Map;for(let [a,w] of terms){if(!a)c+=w;else m.set(a,(m.get(a)||0)+w)}return {c,terms:[...m].filter(x=>x[1])}};
 const val=(E,x)=>E.c+E.terms.reduce((s,[a,w])=>s+w*(parity(a&x)?-1:1),0);
 const mass=E=>E.terms.reduce((s,[a,w])=>s+Math.abs(w),0);
 function syndrome(E,v){
  let g=E.terms.length,basis=new Map;
  const reduce=x=>{for(let j=g-1;j>=0;j--)if((x&bit(j))&&basis.has(j))x^=basis.get(j);return x};
  for(let j=0;j<v;j++){let a=0n;for(let i=0;i<g;i++)if(E.terms[i][0]&bit(j))a|=bit(i);a=reduce(a);if(a)basis.set(hi(a),a)}
  const H=E.terms.map((_,i)=>reduce(bit(i))), free=Array.from({length:g},(_,i)=>i).filter(i=>!basis.has(i)), parent=Array.from({length:g},(_,i)=>i);
  const root=i=>{while(parent[i]!==i)i=parent[i];return i};
  const supp=h=>{let s=[];while(h){let j=hi(h);s.push(j);h^=bit(j)}return s};
  for(let h of H){let s=supp(h);for(let j of s.slice(1))parent[root(j)]=root(s[0])}
  let groups=new Map;for(let j of free){let r=root(j);if(!groups.has(r))groups.set(r,[]);groups.get(r).push(j)}
  let w=Math.max(0,...[...groups.values()].map(x=>x.length));return {H,groups:[...groups.values()],w,rank:basis.size};
 }
 function project(E,v,maximize=false){
  let F=maximize?{c:-E.c,terms:E.terms.map(([a,w])=>[a,-w])}:E;
  let {H,groups,w,rank}=syndrome(F,v);if(w>2)return {w,rank};
  let c=2*(F.c-mass(F)), terms=[];
  for(let J of groups){
   const K=1<<J.length, D=Array(K).fill(Infinity);D[0]=0;
   let masks=J.map(()=>0n), offset=0;
   for(let i=0;i<H.length;i++){
    let h=0;J.forEach((j,l)=>{if(H[i]&bit(j)){h|=1<<l;masks[l]^=F.terms[i][0]>>BigInt(v)}});
    if(!h)continue;let weight=F.terms[i][1];if(weight>0)offset^=h;
    let old=D.slice();for(let s=0;s<K;s++)D[s]=Math.min(old[s],old[s^h]+Math.abs(weight));
   }
   for(let a=0;a<K;a++){let coeff=4/K*D.reduce((z,d,s)=>z+d*(parity(BigInt(a&s))?-1:1),0);let mask=0n;for(let l=0;l<J.length;l++)if(a&(1<<l))mask^=masks[l];if(parity(BigInt(a&offset)))coeff=-coeff;terms.push([mask,coeff])}
  }
  let out=norm(c,terms);if(maximize)out={c:-out.c,terms:out.terms.map(([a,w])=>[a,-w])};
  assert(out.terms.length<=E.terms.length,"term count");assert(mass(out)<=2*mass(E),"mass");
  return {w,rank,out}
 }
 let seed=0x71a2026;const rng=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
 let tests=0,accepted=0,points=0,steps=0,complete=0;
 for(let it=0;it<3000;it++){
  let n=1+rng(7),v=1+rng(n),g=1+rng(14),E=norm(rng(13)-6,Array.from({length:g},()=>[BigInt(1+rng((1<<n)-1)),(rng(2)?1:-1)*(1+rng(9))])),mx=!!rng(2);
  let p=project(E,v,mx);tests++;if(!p.out)continue;accepted++;
  for(let y=0;y<1<<(n-v);y++){let vs=Array.from({length:1<<v},(_,z)=>val(E,(BigInt(y)<<BigInt(v))|BigInt(z)));assert(val(p.out,BigInt(y))===2*(mx?Math.max(...vs):Math.min(...vs)),"pointwise");points++}
  let G=E,left=n;while(left){let q=!!rng(2),pr=project(G,1,q);if(!pr.out)break;for(let y=0;y<1<<(left-1);y++){let x=BigInt(y)<<1n;assert(val(pr.out,BigInt(y))===2*(q?Math.max(val(G,x),val(G,x|1n)):Math.min(val(G,x),val(G,x|1n))),"recursive");points++}G=pr.out;left--;steps++}if(!left)complete++;
 }
 const growing=[];
 for(let m of [1,2,4,8,16,32,64,128]){
  let terms=[];for(let i=0;i<m;i++){let u=((1n<<BigInt(m))-1n)^((1n<<BigInt(i))-1n),a=bit(m+i),b=bit(2*m+i);terms.push([u,-1],[u^a,-1],[u^b,-1])}
  let E=norm(3*m,terms),p=project(E,m);assert(p.w===2&&p.rank===m&&p.out.terms.length===3*m,"growing width");
  let expected=norm(3*m,Array.from({length:m},(_,i)=>[[bit(i),-1],[bit(m+i),-1],[bit(i)^bit(m+i),-1]]).flat());
  assert(p.out.c===expected.c&&p.out.terms.every(([a,w])=>expected.terms.some(([b,v])=>a===b&&v===w)),"growing coefficients");
  for(let y of [0n,(1n<<BigInt(2*m))-1n])assert(val(p.out,y)===2*(y?2*m:0),"growing values");
  // Project all remaining public bits in two chronological banks.
  const q=project(p.out,m,true),r=project(q.out,m,false);assert(r.out&&r.out.c===8*2*m,"closed max/min value");
  growing.push({m,vars:3*m,width:p.w,terms:p.out.terms.length,closedValue:r.out.c/8});
 }
 let E3=norm(4,[[1n,-1],[3n,-1],[5n,-1],[9n,-1]]),p3=project(E3,1);
 let f=Array.from({length:8},(_,y)=>Math.min(val(E3,BigInt(y)*2n),val(E3,BigInt(y)*2n+1n)));
 let fourier8=Array.from({length:8},(_,a)=>f.reduce((s,d,y)=>s+d*(parity(BigInt(a&y))?-1:1),0));
 assert(p3.w===3&&fourier8.slice(1).every(x=>x!==0),"rank 3 expansion");
 const pcm=[];
 for(let n of [4,6,8,10,12,24,48,96]){
  let terms=[];for(let i=0;i<n;i++){let a=bit(i),b=bit((i+1)%n),c=bit((i+2)%n);terms.push([a,-2],[b,-2],[c,-2],[a^b,2],[a^c,2],[b^c,2])}
  let E=norm(4*n,terms),sol=0;
  for(let a=0;a<2;a++)for(let b=0;b<2;b++){let x=[a,b];for(let i=2;i<n;i++)x.push(1^x[i-1]^x[i-2]);let ok=x.every((v,i)=>v+x[(i+1)%n]+x[(i+2)%n]===1);let w=x.reduce((s,v,i)=>s+(v?bit(i):0n),0n);assert((val(E,w)===0)===ok,"PCM energy");sol+=+ok}
  if(n<=12){let count=0;for(let x=0;x<1<<n;x++){let ok=Array.from({length:n},(_,i)=>((x>>i)&1)+((x>>((i+1)%n))&1)+((x>>((i+2)%n))&1)===1).every(Boolean);assert((val(E,BigInt(x))===0)===ok,"PCM exhaustive");count+=+ok}assert(count===sol,"PCM count")}
  pcm.push({n,solutions:sol,terms:E.terms.length,width:syndrome(E,n).w});
 }
 let benchmark=null;
 if(corpus){let b=corpus.instances.find(x=>x.id==="RANDOM-3CNF-40"),dim=b.dimacs,fnv=2166136261;for(let c of dim)fnv=Math.imul(fnv^c.charCodeAt(0),16777619)>>>0;
  assert(dim.length*8===b.encoded_bits_ascii&&fnv.toString(16)===b.checksum_fnv1a32,"source consistency");
  let clauses=dim.trim().split("\n").slice(1).map(l=>l.trim().split(/\s+/).map(Number).filter(Boolean));
  let ts=[];for(let cl of clauses)for(let a=0;a<8;a++){let m=0n,w=1;for(let j=0;j<3;j++)if(a&(1<<j)){m^=bit(Math.abs(cl[j])-1);w*=Math.sign(cl[j])}ts.push([m,w])}
  let E=norm(0,ts);for(let j=0;j<256;j++){let x=BigInt(rng(1<<20))|(BigInt(rng(1<<20))<<20n);let violated=clauses.filter(cl=>cl.every(l=>!!(x&bit(Math.abs(l)-1))!==(l>0))).length;assert(val(E,x)===8*violated,"clause energy")}
  let calls=0;function dpll(a){calls++;a=a.slice();while(true){let changed=false,open=[];for(let cl of clauses){if(cl.some(l=>a[Math.abs(l)]===(l>0?1:0)))continue;let u=cl.filter(l=>a[Math.abs(l)]===-1);if(!u.length)return false;if(u.length===1){a[Math.abs(u[0])]=u[0]>0?1:0;changed=true}else open.push(u)}if(!changed){if(!open.length)return true;let j=Math.abs(open[0][0]);let c=a.slice();c[j]=0;a[j]=1;return dpll(c)||dpll(a)}}}
  let sat=dpll(Array(41).fill(-1));assert(!sat,"RANDOM expected UNSAT");benchmark={bits:dim.length*8,fnv:fnv.toString(16),clauses:clauses.length,terms:E.terms.length,width:syndrome(E,40).w,calls,sat,energyChecks:256}
 }
 // explicit local/global odd ring, hidden index, and quantifier order
 let ring=0;for(let x=0;x<8;x++){let a=x&1,b=x>>1&1,c=x>>2&1;ring+=+(a!==b&&b!==c&&c!==a)}assert(ring===0,"odd NOT ring");
 return {tests,accepted,points,steps,complete,growing,width3:{f,fourier8},pcm,benchmark,ring}
}
const fs=require('fs'); console.log(JSON.stringify(checker(process.argv[2]?JSON.parse(fs.readFileSync(process.argv[2],'utf8')):null),null,2));
