
function runSpectral(x,sha){
 const F=x.chart.F, h=x.chart.ids.length, orig=F.map(t=>t.a.slice());
 const bytes=v=>JSON.stringify(v)+"\n", hash=v=>sha(bytes(v));
 let cost={gramProducts:0,scalarIntegerOps:0,maxIntegerBits:0,membershipChecks:0,closureKeyVisits:0,geometryScopeTests:0,geometryWordTests:0};
 const abs=a=>a<0n?-a:a;
 function gcd(a,b){a=abs(a);b=abs(b);while(b){cost.scalarIntegerOps++;let t=a%b;a=b;b=t}return a}
 function normalize(a){let g=0n;for(let v of a){cost.maxIntegerBits=Math.max(cost.maxIntegerBits,abs(v).toString(2).length);g=gcd(g,v)}if(g>1n)a=a.map(v=>{cost.scalarIntegerOps++;return v/g});return a}
 function cancel(a,b,j){if(!a[j])return a;return normalize(a.map((v,k)=>{cost.scalarIntegerOps+=3;return v*b[j]-a[j]*b[k]}))}
 function echelon(M,n){M=M.map(a=>normalize(a.slice()));let p=[],r=0;for(let j=0;j<n;j++){let i=M.findIndex((a,i)=>i>=r&&a[j]);if(i<0)continue;[M[r],M[i]]=[M[i],M[r]];for(let k=0;k<M.length;k++)if(k!==r)M[k]=cancel(M[k],M[r],j);p.push(j);r++}return {M:M.slice(0,r),p}}
 function kernel(B,n){let out=[];for(let j=0;j<n;j++)if(!B.p.includes(j)){let L=1n;for(let i=0;i<B.p.length;i++){L*=B.M[i][B.p[i]];cost.scalarIntegerOps++}let a=Array(n).fill(0n);a[j]=L;B.p.forEach((p,i)=>{cost.scalarIntegerOps+=3;a[p]=-B.M[i][j]*(L/B.M[i][p])});out.push(normalize(a))}return out}
 function rowsGram(rows){
  let E=[],localRank=[];
  for(let i=0;i<F.length;i++){const k=F[i].v.length+1;
   let V=rows[i].map(w=>[1n,...F[i].v.map((_,j)=>(w>>j)&1?-1n:1n)]),G=Array.from({length:k},()=>Array(k).fill(0n));
   for(let v of V)for(let a=0;a<k;a++)for(let b=0;b<k;b++){G[a][b]+=v[a]*v[b];cost.gramProducts++}
   let B=echelon(G,k),K=kernel(B,k);localRank.push(B.p.length);
   for(let a of K){for(let v of V){let s=0n;for(let j=0;j<k;j++){s+=a[j]*v[j];cost.membershipChecks++}if(s)throw Error("Gram nullspace failure")}
    let b=Array(h+1).fill(0n);b[0]=a[0];F[i].v.forEach((v,j)=>b[v+1]=a[j+1]);E.push(b)
   }
  }
  let B=echelon(E,h+1);
  const contains=a=>{for(let i=0;i<B.p.length;i++){cost.membershipChecks++;a=cancel(a,B.M[i],B.p[i])}return a.every(v=>v===0n)};
  const vector=(i,j,c)=>{let a=Array(h+1).fill(0n);a[i]=1n;if(j>=0)a[j]+=BigInt(c);return a};
  let inconsistent=contains(vector(0,-1,0)),zeros=[],pins=[],pairs=[];
  for(let i=1;i<=h;i++){if(contains(vector(i,-1,0)))zeros.push(i-1);for(let c of [-1,1])if(contains(vector(i,0,c)))pins.push([i-1,c===1?1:0]);for(let j=i+1;j<=h;j++)for(let c of [-1,1])if(contains(vector(i,j,c)))pairs.push([i-1,j-1,c===1?1:0])}
  return {localRankSum:localRank.reduce((a,b)=>a+b,0),globalRank:B.p.length,zeroSpin:zeros,pins,pairs,inconsistent,rankCertificate:B.M.map(r=>r.map(String)),localEquations:E.map(r=>r.map(String))}
 }
 function closure(){
  let rows=orig.map(a=>a.slice()),changed=true;
  while(changed){changed=false;for(const H of x.overlaps.selected){let pos=H.ids.map(i=>H.s.map(v=>F[i].v.indexOf(v))),keys=null;
   const k=(w,p)=>p.reduce((s,i,j)=>s|(((w>>i)&1)<<j),0);
   for(let q=0;q<H.ids.length;q++){let B=new Set(rows[H.ids[q]].map(w=>{cost.closureKeyVisits+=1+pos[q].length;return k(w,pos[q])}));keys=keys===null?B:new Set([...keys].filter(v=>B.has(v)))}
   if(!keys.size)throw Error("unexpected empty");
   for(let q=0;q<H.ids.length;q++){let i=H.ids[q],a=rows[i].filter(w=>{cost.closureKeyVisits+=1+pos[q].length;return keys.has(k(w,pos[q]))});if(a.length<rows[i].length){rows[i]=a;changed=true}}
  }}return rows
 }
 function quotient(rows,sp){
  const P=Array.from({length:h+1},(_,i)=>i),S=Array(h+1).fill(0),root=i=>{let p=0;while(P[i]!==i){p^=S[i];i=P[i]}return [i,p]};
  const join=(i,j,s)=>{let [u,a]=root(i),[v,b]=root(j);if(u===v){if((a^b)!==s)throw Error("inconsistent relation");return}if(u>v){P[u]=v;S[u]=a^b^s}else{P[v]=u;S[v]=a^b^s}};
  for(let [i,b] of sp.pins)join(i+1,0,b);for(let [i,j,b] of sp.pairs)join(i+1,j+1,b);
  const map=Array.from({length:h},(_,i)=>root(i+1));
  let Q=F.map((f,i)=>{let scope=[...new Set(f.v.map(v=>map[v][0]).filter(v=>v!==0))].sort((a,b)=>a-b),out=new Set();
    for(let w of rows[i]){let a=new Map([[0,0]]),ok=true;for(let j=0;j<f.v.length;j++){let [u,s]=map[f.v[j]],b=((w>>j)&1)^s;if(a.has(u)&&a.get(u)!==b){ok=false;break}a.set(u,b)}if(ok)out.add(scope.reduce((z,v,j)=>z|(a.get(v)<<j),0))}
    return {v:scope,a:[...out].sort((a,b)=>a-b)}
  });return {F:Q,map,carriers:new Set(map.map(p=>p[0]).filter(x=>x!==0)).size}
 }
 function geometry(Q,cap=1200000,wcap=12){
  let F=Q.map(t=>({v:t.v.slice(),a:t.a.slice()})),trace=[],maxWidth=0,events=0;
  const tick=(k=1)=>{events+=k;cost.geometryWordTests+=k;if(events>cap)throw Error("CAP")};
  try{
   if(F.some(t=>!t.a.length))return {status:"UNSAT-empty",trace,maxWidth,events};
   while(F.some(t=>t.v.length)){
    let V=[...new Set(F.flatMap(t=>t.v))],adj=new Map(V.map(v=>[v,new Set()]));
    for(const t of F)for(const a of t.v)for(const b of t.v)if(a!==b){cost.geometryScopeTests++;adj.get(a).add(b)}
    let order=V.map(v=>{let A=[...adj.get(v)],fill=0;for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++){cost.geometryScopeTests++;if(!adj.get(A[i]).has(A[j]))fill++}return [v,fill,A.length]}).sort((a,b)=>a[1]-b[1]||a[2]-b[2]||a[0]-b[0]);
    let v=order[0][0],bucket=F.filter(t=>t.v.includes(v)),scope=[...new Set(bucket.flatMap(t=>t.v))].filter(u=>u!==v).sort((a,b)=>a-b);
    maxWidth=Math.max(maxWidth,scope.length);if(scope.length>wcap)return {status:"UNKNOWN-width",trace,maxWidth,events};
    let allowed=[],witness=[];
    for(let w=0;w<2**scope.length;w++)for(let b=0;b<2;b++){
      let good=true;for(const t of bucket){tick(1+t.v.length);let q=t.v.reduce((a,u,j)=>a|((u===v?b:(w>>scope.indexOf(u))&1)<<j),0);if(!t.a.includes(q)){good=false;break}}
      if(good){allowed.push(w);witness.push(b);break}
    }
    trace.push({v,scope,allowed,witness});if(!allowed.length)return {status:"UNSAT-bucket",trace,maxWidth,events};
    F=F.filter(t=>!t.v.includes(v));F.push({v:scope,a:allowed});
   }
   let a=new Map();for(const T of trace.slice().reverse()){let w=T.scope.reduce((s,v,j)=>s|((a.get(v)||0)<<j),0),k=T.allowed.indexOf(w);if(k<0)throw Error("geometry lift");a.set(T.v,T.witness[k])}
   if(!Q.every(t=>t.a.includes(t.v.reduce((s,v,j)=>s|((a.get(v)||0)<<j),0))))throw Error("geometry witness");
   return {status:"SAT-chart",trace,maxWidth,events,assignment:[...a]}
  }catch(e){if(e.message!=="CAP")throw e;return {status:"UNKNOWN-cap",trace,maxWidth,events}}
 }
 let before=rowsGram(orig), rows=closure();if(hash(rows)!==x.hub.hash)throw Error("closure");
 let after=rowsGram(rows),quot=quotient(rows,after),base=geometry(F),hybrid=geometry(quot.F);
 // independently replay exact bucket projections with opposite bit order and original bucket tables.
 function verify(Q,T){let F=Q.map(t=>({v:t.v.slice(),a:t.a.slice()})),events=0;
  for(const node of T.trace){let bucket=F.filter(t=>t.v.includes(node.v)),scope=[...new Set(bucket.flatMap(t=>t.v))].filter(v=>v!==node.v).sort((a,b)=>a-b);
    if(bytes(scope)!==bytes(node.scope))throw Error("geometry map");let A=[];
    for(let w=0;w<2**scope.length;w++){let hit=false;for(let b of [1,0]){let good=true;for(let t of bucket){events++;let q=0;for(let j=0;j<t.v.length;j++)q|=(t.v[j]===node.v?b:(w>>scope.indexOf(t.v[j]))&1)<<j;if(!t.a.includes(q)){good=false;break}}if(good){hit=true;break}}if(hit)A.push(w)}
    if(bytes(A)!==bytes(node.allowed))throw Error("bucket projection replay");F=F.filter(t=>!t.v.includes(node.v));F.push({v:scope,a:A});
  }if(T.status.startsWith("UNSAT")&&!F.some(t=>!t.a.length))throw Error("bucket terminal");return {events,checked:T.trace.length,terminal:T.status};
 }
 let checks={base:verify(F,base),hybrid:verify(quot.F,hybrid)};
 const chart2={...x.chart,F:F.map((t,i)=>({...t,a:rows[i]}))},chartHash=hash(chart2),res="RESIDUAL-v1:sha256:"+hash(["PNP-RESIDUAL-v1",x.instance_id,x.inner.guard_id,"T4-INCIDENT-CHART-v1",chartHash,x.inner.reconstruction_sha256]);
 return {name:x.name,sourceInstance:x.instance_id,N:x.original_N_bits,inner:x.inner,afterSemijoin:{residual_id:res,chart_sha256:chartHash,map_sha256:x.inner.reconstruction_sha256},before,after,quotient:{...quot,sha256:hash(quot)},base,hybrid,checks,cost}
}

module.exports={runSpectral};
