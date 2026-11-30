function experiment(rows){
 const assert=(b,msg)=>{if(!b)throw Error(msg)};
 const inc=(m,k,v)=>{if(v===0n)return;const q=(m.get(k)||0n)+v;if(q)m.set(k,q);else m.delete(k)};
 const pop=x=>{let j=0;while(x){x&=x-1;j++}return j};
 function* subs(m){for(let x=m;;x=(x-1)&m){yield x;if(!x)break}}
 const key=(m,d)=>`${m},${d}`, parse=k=>k.split(",").map(Number);
 const qkey=q=>q.join(",");
 const subset=(T,m)=>T.filter((v,i)=>m&(1<<i));
 const energy=(F,a)=>F.reduce((s,c)=>s+ +!c.some(l=>a[Math.abs(l)-1]!== +(l<0)),0);
 function validate(F,n){
  const ct=Array.from({length:n},()=>[0,0]),seen=new Set;
  for(const c of F){assert(c.length===3&&new Set(c.map(Math.abs)).size===3,"arity");const k=c.slice().sort((a,b)=>a-b).join(",");assert(!seen.has(k),"duplicate");seen.add(k);for(const l of c)ct[Math.abs(l)-1][+(l<0)]++}
  assert(F.length*3===4*n&&ct.every(a=>a[0]===2&&a[1]===2),"balance");
 }
 function precompute(F,a,L,r){
  const n=a.length, adj=Array.from({length:n},()=>new Set), occ=Array.from({length:n},()=>[]);
  const bad=F.map(c=>+!c.some(l=>a[Math.abs(l)-1]!== +(l<0)));
  for(let j=0;j<F.length;j++)for(const l of F[j]){const v=Math.abs(l)-1;occ[v].push(j);for(const k of F[j])if(Math.abs(k)!==v+1)adj[v].add(Math.abs(k)-1)}
  assert(adj.every(s=>s.size<=8),"degree");
  const H=Array.from({length:L+1},()=>new Map),stats={supports:0,localTables:0,assignmentDeltas:0,coefficientProducts:0,queryProducts:0,queries:0,peakLayer:0,markerKeys:0};
  let layer=Array.from({length:n},(_,i)=>[i]);
  for(let size=1;size<=L;size++){
   stats.peakLayer=Math.max(stats.peakLayer,layer.length);
   for(const T of layer){
    stats.supports++;
    const full=(1<<T.length)-1, delta=Array(1<<T.length).fill(0);
    for(let s=1;s<=full;s++){
     const flip=new Set(subset(T,s)), affected=new Set([...flip].flatMap(v=>occ[v]));
     let d=0;for(const j of affected){d+= +!F[j].some(l=>(a[Math.abs(l)-1]^+flip.has(Math.abs(l)-1))!== +(l<0))-bad[j]}
     assert(Math.abs(d)<=2*pop(s),"Lipschitz");delta[s]=d;stats.assignmentDeltas++;
    }
    const D=Array.from({length:L+1},()=>new Map);
    for(const U of subs(full)){
     if(!U)continue;
     stats.localTables++;
     const Z=Array.from({length:L+1},()=>new Map), h=Array.from({length:L+1},()=>new Map);
     for(const s of subs(U))for(const P of subs(s))if(pop(P)<=r)inc(Z[pop(s)],key(P,delta[s]),1n);
     for(let j=1;j<=L;j++){
      for(const [k,v] of Z[j])inc(h[j],k,BigInt(j)*v);
      for(let i=1;i<j;i++)for(const [ka,va] of h[i])for(const [kb,vb] of Z[j-i]){
       const [ma,da]=parse(ka),[mb,db]=parse(kb);
       if(!(ma&mb)&&pop(ma|mb)<=r){inc(h[j],key(ma|mb,da+db),-va*vb);stats.coefficientProducts++}
      }
      for(const [k,v] of h[j])inc(D[j],k,((size-pop(U))&1)?-v:v);
     }
    }
    for(let j=1;j<=L;j++){
     if(j<size){assert(D[j].size===0,"degree cancellation");continue}
     for(const [k,v] of D[j]){
      const [mask,d]=parse(k), q=qkey(subset(T,mask));if(!H[j].has(q))H[j].set(q,new Map);
      const a=H[j].get(q);inc(a,d,v);if(!a.size)H[j].delete(q);
     }
    }
   }
   if(size<L){
    const next=new Map;for(const T of layer){const s=new Set(T);for(const v of T)for(const w of adj[v])if(!s.has(w)){const U=[...T,w].sort((a,b)=>a-b);next.set(qkey(U),U)}}
    layer=[...next.values()];
   }
  }
  stats.markerKeys=H.reduce((s,m)=>s+m.size,0);
  function query(Q){
   assert(Q.length<=r&&new Set(Q).size===Q.length,"query order");
   Q=Q.slice().sort((a,b)=>a-b);const f=(1<<Q.length)-1;
   const Z=Array.from({length:L+1},()=>Array.from({length:f+1},()=>new Map));
   Z[0][0].set(0,1n);
   const qnames=Array.from({length:f+1},(_,i)=>qkey(subset(Q,i)));
   for(let j=1;j<=L;j++)for(let q=0;q<=f;q++){
    const a=Z[j][q];
    for(let i=1;i<=j;i++)for(const P of subs(q)){
     const h=H[i].get(qnames[P]);if(!h)continue;
     for(const [d1,v1] of h)for(const [d2,v2] of Z[j-i][q^P]){
      inc(a,d1+d2,v1*v2);stats.queryProducts++;
     }
    }
    for(const [d,v] of a){assert(v%BigInt(j)===0n,"division");const c=v/BigInt(j);assert(c>=0n,"nonnegative");a.set(d,c)}
   }
   const result=Array.from({length:f+1},()=>Array.from({length:L+1},()=>new Map));
   for(let mask=0;mask<=f;mask++)for(let j=0;j<=L;j++){
    for(const P of subs(f^mask))for(const [d,v] of Z[j][mask|P])inc(result[mask][j],d,(pop(P)&1)?-v:v);
    assert([...result[mask][j].values()].every(v=>v>=0n),"guard sign");
   }
   stats.queries++;
   return result;
  }
  return {query,stats,H,base:bad.reduce((s,x)=>s+x,0),occ,bad};
 }
 function brute(F,a,L,Q){
  const f=(1<<Q.length)-1,n=a.length,e0=energy(F,a);
  const M=Array.from({length:f+1},()=>Array.from({length:L+1},()=>new Map));
  for(let s=0;s<1<<n;s++){let j=pop(s);if(j>L)continue;let q=0;Q.forEach((v,i)=>{if(s&(1<<v))q|=1<<i});const x=a.map((v,i)=>v^((s>>i)&1));inc(M[q][j],energy(F,x)-e0,1n)}
  return M;
 }
 let comparisons=0;
 function equal(A,B){assert(A.length===B.length,"dimension");for(let q=0;q<A.length;q++)for(let j=0;j<A[q].length;j++){const a=A[q][j],b=B[q][j];for(const d of new Set([...a.keys(),...b.keys()])){comparisons++;assert((a.get(d)||0n)===(b.get(d)||0n),"coefficient mismatch")}}}
 let seed=531531;
 const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
 function randomF(n){for(let tries=0;tries<10000;tries++){
  let a=[];for(let i=1;i<=n;i++)a.push(i,i,-i,-i);
  for(let j=a.length-1;j>0;j--){const k=rnd(j+1);[a[j],a[k]]=[a[k],a[j]]}
  const F=[];for(let i=0;i<a.length;i+=3)F.push(a.slice(i,i+3));
  if(F.every(c=>new Set(c.map(Math.abs)).size===3)&&new Set(F.map(c=>c.slice().sort((a,b)=>a-b).join(","))).size===F.length)return F;
 }throw Error("generator")}
 const small=[];let totalSmall=0;
 for(let trial=0;trial<18;trial++){
  const n=[6,9,12][trial%3],F=randomF(n),a=Array.from({length:n},()=>rnd(17)&1),L=3,r=3;
  validate(F,n);const P=precompute(F,a,L,r);
  const Qs=[[]];for(let i=0;i<n;i++){Qs.push([i]);for(let j=i+1;j<n;j++){Qs.push([i,j]);for(let k=j+1;k<n;k++)Qs.push([i,j,k])}}
  for(const Q of Qs){equal(P.query(Q),brute(F,a,L,Q));totalSmall++}
  small.push({n,L,r,...P.stats});
 }
 // Independent reconstruction of the pinned BAL-NEAR generator's source and target bytes.
 function sha256(s){const K=[],H=[];let p=2;while(K.length<64){let prime=true;for(let i=2;i*i<=p;i++)if(p%i===0){prime=false;break}if(prime){if(H.length<8)H.push((Math.sqrt(p)%1*4294967296)|0);K.push((Math.cbrt(p)%1*4294967296)|0)}p++}let b=Array.from(s,c=>c.charCodeAt(0));assert(b.every(x=>x<128),"ASCII");let len=b.length*8;b.push(128);while(b.length%64!==56)b.push(0);for(let j=7;j>=0;j--)b.push(Math.floor(len/256**j)&255);const r=(x,n)=>(x>>>n)|(x<<(32-n));for(let i=0;i<b.length;i+=64){let w=[];for(let j=0;j<16;j++){let k=i+4*j;w.push((b[k]<<24)|(b[k+1]<<16)|(b[k+2]<<8)|b[k+3])}for(let j=16;j<64;j++){let x=w[j-15],y=w[j-2];w.push((w[j-16]+(r(x,7)^r(x,18)^(x>>>3))+w[j-7]+(r(y,17)^r(y,19)^(y>>>10)))|0)}let [a,c,d,e,f,g,h,k]=H;for(let j=0;j<64;j++){let t=(k+(r(f,6)^r(f,11)^r(f,25))+((f&g)^(~f&h))+K[j]+w[j])|0;let u=((r(a,2)^r(a,13)^r(a,22))+((a&c)^(a&d)^(c&d)))|0;[a,c,d,e,f,g,h,k]=[(t+u)|0,a,c,d,(e+t)|0,f,g,h]}[a,c,d,e,f,g,h,k].forEach((x,j)=>H[j]=(x+H[j])|0)}return H.map(x=>(x>>>0).toString(16).padStart(8,"0")).join("")}
 assert(sha256("abc")==="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad","hash");
 const dimacs=(F,n)=>`p cnf ${n} ${F.length}\n`+F.map(c=>c.join(" ")+" 0\n").join("");
 function common(extra,sat){
  let F=Array.from({length:8},(_,k)=>[1,2,3].map((v,i)=>((k>>i)&1)?-v:v));if(sat)F[7]=F[0].slice();
  let n=3;for(let j=0;j<extra;j++){F.push([1,n+1,n+2]);n+=2}
  const src=dimacs(F,n);let gn=n,s=++gn,p=++gn,q=++gn,G=[],ts=[];
  for(const [a,b,c] of F)for(let r=0;r<2;r++){const t=++gn;ts.push(t);G.push([s,a,t],[-t,b,c])}
  for(const u of [p,-p])for(const v of [q,-q])G.push([-s,u,v]);
  let h=0,B=[],sec=[0],groups=Array.from({length:gn+1},()=>[]),ports=[];
  const fresh=v=>{sec.push(v);return ++h};
  for(const c of G){const c2=[];for(const l of c){const a=fresh(Math.abs(l));groups[Math.abs(l)].push(a);c2.push(l>0?a:-a);ports.push(l>0?-a:a)}B.push(c2)}
  for(let i=1;i<=gn;i++){const g=groups[i];for(let j=0;j<g.length;j++){
   const u=g[j],v=g[(j+1)%g.length],a=fresh("1"),z=fresh("0");B.push([-u,v,-a]);ports.push(-a);
   for(const l of [[a,z,z],[a,-z,-z]]){const A=fresh("1"),D=fresh("0"),C=fresh("0");B.push([l[0],-A,D],[l[1],-D,C],[l[2],A,-C],[A,D,C],[-A,-D,-C])}
  }}
  for(let i=0;i<ports.length;i+=3){const a=fresh("1"),b=fresh("1"),c=fresh("1"),l=ports.slice(i,i+3);B.push([l[0],a,-b],[l[1],b,c],[l[2],-a,c],[a,-b,-c],[-a,b,-c])}
  const x=Array(gn+1).fill(0);x[s]=1;
  const near=sec.slice(1).map(v=>typeof v==="string"?+v:x[v]);
  let yes=null;if(sat){const y=Array(gn+1).fill(0);for(let i=1;i<=n;i++)y[i]=1;for(let j=0;j<ts.length;j++){const l=F[Math.floor(j/2)][0];y[ts[j]]=+(y[Math.abs(l)]=== +(l<0))}yes=sec.slice(1).map(v=>typeof v==="string"?+v:y[v]);assert(energy(B,yes)===0,"SAT lift")}
  else for(let w=0;w<8;w++)assert(energy(F.slice(0,8),[w&1,(w>>1)&1,(w>>2)&1])===1,"source NO");
  return {src,txt:dimacs(B,h),B,near,yes};
 }
 const commonResults=[];
 for(const row of rows){
  const extra=+row.id.split("-")[2],sat=row.label==="SAT",g=common(extra,sat),n=g.near.length;validate(g.B,n);
  assert(sha256(g.src)===row.sourceSha256&&8*g.src.length===row.sourceN&&sha256(g.txt)===row.sha256&&8*g.txt.length===row.N,"manifest");
  assert(sha256(g.near.join(""))===row.nearWitnessSha256&&energy(g.B,g.near)===1,"anchor");
  if(sat)assert(sha256(g.yes.join(""))===row.satWitnessSha256,"witness hash");
  const P=precompute(g.B,g.near,1,2);
  // Separate one-flip occupancy tally, using original clause literal truth counts.
  const ds=Array(n).fill(0);
  for(const c of g.B){const t=c.map(l=>+(g.near[Math.abs(l)-1]!== +(l<0))),cnt=t.reduce((s,x)=>s+x,0);for(let i=0;i<3;i++)ds[Math.abs(c[i])-1]+=+(cnt===1&&t[i]===1)- +(cnt===0)}
  const hist=new Map;for(const d of ds)inc(hist,d,1n);
  for(let v=0;v<n;v++){const no=new Map(hist);inc(no,ds[v],-1n);equal(P.query([v]),[[new Map([[0,1n]]),no],[new Map,new Map([[ds[v],1n]])]])}
  for(let j=0;j<8;j++){const v=Math.floor(n*j/9),w=n-1-j;if(v===w)continue;const Q=[v,w].sort((a,b)=>a-b),no=new Map(hist);inc(no,ds[Q[0]],-1n);inc(no,ds[Q[1]],-1n);equal(P.query(Q),[[new Map([[0,1n]]),no],[new Map,new Map([[ds[Q[0]],1n]])],[new Map,new Map([[ds[Q[1]],1n]])],[new Map,new Map]])}
  commonResults.push({id:row.id,N:row.N,sha256:row.sha256,sourceSha256:row.sourceSha256,n,base:P.base,deltaHistogram:Object.fromEntries([...hist].map(([d,v])=>[d,v.toString()])),...P.stats});
 }
 return {small,common:commonResults,totalSmall,comparisons,notes:"Exact BigInt finite tests; benchmark anchor supplied; actual selected counters only."};
}
const rows=[{"id":"BAL-NEAR-0-UNSAT","label":"UNSAT","sourceSha256":"83ef822c62746022fb52b0d52f6050c2f8a699e171512c9eb61356bda5d553d4","sourceN":688,"sha256":"6205503918035effc14cdbf77dbba2ec2f1d695b587e8bcdae38d7e4e4f2b872","N":199136,"n":1188,"m":1584,"sourceClauses":8,"guardClauses":36,"nearViolations":1,"guardCopies":20,"repairRadiusLowerBound":null,"guard":"EMPTY","residual":"ROOT","nearWitnessSha256":"bdaf4b734fe07a2289fefb76ace48b1d586be7057e5e628f30a350f1fa5d4329","satWitnessSha256":null,"arcs":108,"scope":"generated paired control; UNSAT proof by inverse reduction and 8 source falsifiers"},{"id":"BAL-NEAR-0-SAT","label":"SAT","sourceSha256":"240fdc9a6b7d1c336e15146d90866b32db02df3251e6de53b40614829947ad26","sourceN":664,"sha256":"4dd8a085c998b73c4f37db8d6e9428f93868b2d71e36a02a74bc84092e77db85","N":199136,"n":1188,"m":1584,"sourceClauses":8,"guardClauses":36,"nearViolations":1,"guardCopies":20,"repairRadiusLowerBound":20,"guard":"EMPTY","residual":"ROOT","nearWitnessSha256":"bdaf4b734fe07a2289fefb76ace48b1d586be7057e5e628f30a350f1fa5d4329","satWitnessSha256":"2512daa7a5e544fa5576e4f08be7f1654724d652966b5149aae57837f6ba0558","arcs":108,"scope":"generated paired control; UNSAT proof by inverse reduction and 8 source falsifiers"},{"id":"BAL-NEAR-4-UNSAT","label":"UNSAT","sourceSha256":"05f708537f572b3c6c1ca0fea1f8a404408115c56ec73906ebe79803df01a71e","sourceN":976,"sha256":"34e32e04e4db9c821d7dd82fa7108cd374c87a90c853981258b591e1fa8d2155","N":303328,"n":1716,"m":2288,"sourceClauses":12,"guardClauses":52,"nearViolations":1,"guardCopies":28,"repairRadiusLowerBound":null,"guard":"EMPTY","residual":"ROOT","nearWitnessSha256":"cdf9742d04c5a9fa05dae6e74c3d20447d13e1c0c4dc479875b657e4c970cbe0","satWitnessSha256":null,"arcs":156,"scope":"generated paired control; UNSAT proof by inverse reduction and 8 source falsifiers"},{"id":"BAL-NEAR-4-SAT","label":"SAT","sourceSha256":"d0a58c40262dea0ecf02e58183c4db174e0ab1af0b1d18c4036087d1cb8e7f1c","sourceN":952,"sha256":"8faf4c4b52ab9fc42c3adfca2fee496dddb0adec309d18c3cab951410c08ddbd","N":303328,"n":1716,"m":2288,"sourceClauses":12,"guardClauses":52,"nearViolations":1,"guardCopies":28,"repairRadiusLowerBound":28,"guard":"EMPTY","residual":"ROOT","nearWitnessSha256":"cdf9742d04c5a9fa05dae6e74c3d20447d13e1c0c4dc479875b657e4c970cbe0","satWitnessSha256":"d92d92e73cfd83e302477f50e2cff25b366331d493d69cad9ba1417c08f6b97a","arcs":156,"scope":"generated paired control; UNSAT proof by inverse reduction and 8 source falsifiers"},{"id":"BAL-NEAR-16-UNSAT","label":"UNSAT","sourceSha256":"b598264d3e851140cf2cab0da44aaccef7e69e01571b639ffb5f9a759a6da715","sourceN":1936,"sha256":"f3e9e7d416273955aab48dc7fb92f3c4101d44499a66d9ebb5ec17de6cad19ed","N":615904,"n":3300,"m":4400,"sourceClauses":24,"guardClauses":100,"nearViolations":1,"guardCopies":52,"repairRadiusLowerBound":null,"guard":"EMPTY","residual":"ROOT","nearWitnessSha256":"b59d437dc8aa7d53b95eee8c4fb1034f96fb2ee2deb6574d8daedf1291bb8773","satWitnessSha256":null,"arcs":300,"scope":"generated paired control; UNSAT proof by inverse reduction and 8 source falsifiers"},{"id":"BAL-NEAR-16-SAT","label":"SAT","sourceSha256":"9c9e1435e4d7f0ac23a14d2d63d7f4d42669acc71036ac56ad9d0d5412ba65fc","sourceN":1912,"sha256":"0322414a851c8c7e8937bd80c42e74e2c49317607c820f7a9de6ece41862d87d","N":615904,"n":3300,"m":4400,"sourceClauses":24,"guardClauses":100,"nearViolations":1,"guardCopies":52,"repairRadiusLowerBound":52,"guard":"EMPTY","residual":"ROOT","nearWitnessSha256":"b59d437dc8aa7d53b95eee8c4fb1034f96fb2ee2deb6574d8daedf1291bb8773","satWitnessSha256":"6660870fb3eb3e0e2a07563566a6849ea8c205201719e23db7d5fdd77a873723","arcs":300,"scope":"generated paired control; UNSAT proof by inverse reduction and 8 source falsifiers"},{"id":"BAL-NEAR-64-UNSAT","label":"UNSAT","sourceSha256":"fa8448570e616db77406c214865c8bd1c15e0c366769840238943255c69d78cf","sourceN":6040,"sha256":"6ee164d673de7422f9f568bd75f5525e9ebca725f86bb8b8827516ab9c69a893","N":1866216,"n":9636,"m":12848,"sourceClauses":72,"guardClauses":292,"nearViolations":1,"guardCopies":148,"repairRadiusLowerBound":null,"guard":"EMPTY","residual":"ROOT","nearWitnessSha256":"c61f4fa29a5117ec7f53519b21a73ac1818fa0fc4f48524676de21abaa93b0ea","satWitnessSha256":null,"arcs":876,"scope":"generated paired control; UNSAT proof by inverse reduction and 8 source falsifiers"},{"id":"BAL-NEAR-64-SAT","label":"SAT","sourceSha256":"2aaf2627fcd6465f7239a5c81061e692fdd4da3762cdd53e9b978964eccd8c0e","sourceN":6016,"sha256":"133c4e050fa48227343d17837202427b707398d3e6963f1c692b135edbfd4239","N":1866216,"n":9636,"m":12848,"sourceClauses":72,"guardClauses":292,"nearViolations":1,"guardCopies":148,"repairRadiusLowerBound":148,"guard":"EMPTY","residual":"ROOT","nearWitnessSha256":"c61f4fa29a5117ec7f53519b21a73ac1818fa0fc4f48524676de21abaa93b0ea","satWitnessSha256":"b6bfd51aaabac43f3e2043f20a6feb9e77eb10130f31b5f45d3ac1be306c14cb","arcs":876,"scope":"generated paired control; UNSAT proof by inverse reduction and 8 source falsifiers"},{"id":"BAL-NEAR-256-UNSAT","label":"UNSAT","sourceSha256":"5466f7e05749d64221bf2f490862e00bb5e0a85ce230dbb7926e802aea920ee7","sourceN":24480,"sha256":"47ec769ed812fe4d371b04830ddd2493e288c4e5d90554d1895f514c7fac17da","N":7666832,"n":34980,"m":46640,"sourceClauses":264,"guardClauses":1060,"nearViolations":1,"guardCopies":532,"repairRadiusLowerBound":null,"guard":"EMPTY","residual":"ROOT","nearWitnessSha256":"4baf04c9c7f6ec3e3b9436d122cc7d7c61883d2f3ace5af997a9652e8d07592d","satWitnessSha256":null,"arcs":3180,"scope":"generated paired control; UNSAT proof by inverse reduction and 8 source falsifiers"},{"id":"BAL-NEAR-256-SAT","label":"SAT","sourceSha256":"53c29dc54ef75123399e9b0499a41d34d9853fb7850b3462bc2259bc46574ca7","sourceN":24456,"sha256":"3a130f7f2fc70c7ab59c0c1d956caa7fe1f66220830689ffe1a1d26e3bc64ead","N":7666832,"n":34980,"m":46640,"sourceClauses":264,"guardClauses":1060,"nearViolations":1,"guardCopies":532,"repairRadiusLowerBound":532,"guard":"EMPTY","residual":"ROOT","nearWitnessSha256":"4baf04c9c7f6ec3e3b9436d122cc7d7c61883d2f3ace5af997a9652e8d07592d","satWitnessSha256":"38878835c6770fbf01c40ab44cb534de2ea5759bd74718f00577537ce9d557ef","arcs":3180,"scope":"generated paired control; UNSAT proof by inverse reduction and 8 source falsifiers"}];
console.log(JSON.stringify(experiment(rows),null,2));
