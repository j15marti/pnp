function audit(){
 const bit=i=>1n<<BigInt(i), range=n=>Array.from({length:n},(_,i)=>i), low=n=>bit(n)-1n, hi=x=>x.toString(2).length-1;
 function par(x){let p=0;while(x){p^=1;x&=x-1n}return p}
 function ev(f,h,x){return par(f&x)^Number(!!(f&bit(h)))}
 function span(){let P=new Map();function reduce(x){while(x){const p=P.get(hi(x));if(p===undefined)break;x^=p}return x}return {P,reduce,add(x){x=reduce(x);if(x){P.set(hi(x),x);return true}return false}}}
 function affine(n,rows){const A=span();for(const r of rows){ // equation coefficients lower n, constant upper bit; pivot coefficients first
   let x=r, v=x&low(n);while(v){let j=hi(v),p=A.P.get(j);if(p===undefined){A.P.set(j,x);break}x^=p;v=x&low(n)}if(!v&&(x&bit(n)))return null;
  }
  const free=range(n).filter(i=>!A.P.has(i)),h=free.length,f=Array(n).fill(0n);free.forEach((i,j)=>f[i]=bit(j));
  for(let i=0;i<n;i++)if(A.P.has(i)){let r=A.P.get(i),v=(r&bit(n))?bit(h):0n;for(let j=0;j<i;j++)if(r&bit(j))v^=f[j];f[i]=v}
  return {h,f};
 }
 function sub(r,n,U){let a=r&bit(n)?bit(U.h):0n;for(let i=0;i<n;i++)if(r&bit(i))a^=U.f[i];return a}
 function quad(h){let ix=Array.from({length:h+1},()=>Array(h+1)),k=h+1;for(let i=0;i<=h;i++)for(let j=i;j<=h;j++){let t=i===h?0:j===h||i===j?i+1:k++;ix[i][j]=ix[j][i]=t}
  return (a,b)=>{let p=0n;for(let i=0;i<=h;i++)if(a&bit(i))for(let j=0;j<=h;j++)if(b&bit(j))p^=bit(ix[i][j]);return p}
 }
 function chart(n,E,lift){let rounds=0,rankRemoved=0;
  for(;;){const mul=quad(n),S=span();for(const [a,b] of E)S.add(mul(a,b));const eq=[];
   for(const [j,r] of S.P)if(j<=n){let v=r&1n?bit(n):0n;for(let i=0;i<n;i++)if(r&bit(i+1))v^=bit(i);eq.push(v)}
   if(!eq.length)return {n,E:E.filter(([a,b])=>mul(a,b)!==0n),lift,rounds,rankRemoved};
   const U=affine(n,eq);if(!U)return {unsat:true,rounds,rankRemoved};if(U.h>=n)throw Error("no descent");
   E=E.map(([a,b])=>[sub(a,n,U),sub(b,n,U)]);lift=lift.map(a=>sub(a,n,U));rankRemoved+=n-U.h;n=U.h;rounds++;
  }
 }
 function greedy(n,E){let weights=new Map();for(const [a0,b0] of E){let a=a0&low(n),b=b0&low(n);if(!a||!b||a===b)throw Error("nonrank2");for(const v of [a,b,a^b])weights.set(v,(weights.get(v)||0)+1)}
  let P=new Map(),B=[];for(const v of [...weights.keys()].sort((a,b)=>weights.get(b)-weights.get(a)||(a<b?-1:a>b?1:0)).concat(range(n).map(bit))){let x=v,c=bit(B.length);while(x){let j=hi(x),p=P.get(j);if(!p){P.set(j,[x,c]);B.push(v);break}x^=p[0];c^=p[1]}}
  function coord(v){let c=0n;while(v){let p=P.get(hi(v));if(!p)throw Error("span");v^=p[0];c^=p[1]}return c}
  return {coord,deficit:2*E.length-B.reduce((s,v)=>s+(weights.get(v)||0),0)};
 }
 const sat=(F,x)=>F.every(c=>c.some(l=>Number(!!(x&bit(l>>1)))===(l&1)));
 function scc(n,F){const g=Array.from({length:2*n},()=>[]),rg=g.map(()=>[]);const edge=(a,b)=>{g[a].push(b);rg[b].push(a)};for(const c of F){if(!c.length)return null;const [a,b=a]=c;edge(a^1,b);edge(b^1,a)}
  let seen=Array(2*n).fill(false),order=[];for(let i=0;i<2*n;i++)if(!seen[i]){seen[i]=true;let st=[[i,0]];while(st.length){let t=st.at(-1),v=t[0];if(t[1]<g[v].length){let u=g[v][t[1]++];if(!seen[u]){seen[u]=true;st.push([u,0])}}else{order.push(v);st.pop()}}}
  let C=Array(2*n).fill(-1),m=0;for(const i of order.reverse())if(C[i]<0){C[i]=m;let st=[i];while(st.length){let v=st.pop();for(const u of rg[v])if(C[u]<0){C[u]=m;st.push(u)}}m++}
  let x=0n;for(let i=0;i<n;i++){if(C[2*i]===C[2*i+1])return null;if(C[2*i+1]>C[2*i])x|=bit(i)}if(!sat(F,x))throw Error("scc");return {g,x};
 }
 // No SCC implementation is needed for generator enumeration: principal
 // closures of the initially false literals include every false SCC.
 function samples(n,F,d){let R=scc(n,F);if(!R)return {points:[],trials:0};const {g,x}=R,fs=range(n).map(i=>2*i+(Number(!!(x&bit(i)))^1)),closure=fs.map(l=>{let seen=new Set([l]),st=[l],m=0n;while(st.length){let v=st.pop();m|=bit(v>>1);for(const u of g[v])if((Number(!!(x&bit(u>>1)))!==(u&1))&&!seen.has(u)){seen.add(u);st.push(u)}}return m});
  let words=new Set(),trials=0;function rec(start,left,m){let y=x^m;trials++;if(sat(F,y))words.add(y);if(left)for(let i=start;i<n;i++)rec(i+1,left-1,m|closure[i])}rec(0,d,0n);return {points:[...words],trials};
 }
 const valid=(n,E,x)=>E.every(([a,b])=>!(ev(a,n,x)&&ev(b,n,x)));
 function terminal(n,E,lift){let U=chart(n,E,lift);if(U.unsat)return {status:"UNSAT",reason:"quadratic-affine",rounds:U.rounds,removed:U.rankRemoved};n=U.n;
  const B=greedy(n,U.E), change=f=>B.coord(f&low(n))^(f&bit(n)),Q=U.E.map(([a,b])=>[change(a),change(b)]),L=U.lift.map(change),S=span(),mul=quad(n);for(const [a,b] of Q)S.add(mul(a,b));
  let F=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)for(let a=0;a<2;a++)for(let b=0;b<2;b++){let u=bit(i)^(a?0n:bit(n)),v=bit(j)^(b?0n:bit(n));if(!S.reduce(mul(u,v)))F.push([2*i+(a^1),2*j+(b^1)])}
  const P=samples(n,F,2),base={h:n,deficit:B.deficit,clauses:F.length,rounds:U.rounds,removed:U.rankRemoved,trials:P.trials,samples:P.points.length};
  if(!P.points.length)return {...base,status:"UNSAT",reason:"binary-relaxation"};
  let good=P.points.filter(x=>valid(n,Q,x)),bad=P.points.length-good.length;
  if(!good.length)return {...base,status:"DECLINE",bad};
  let x=0n;L.forEach((f,i)=>{if(ev(f,n,good[0]))x|=bit(i)});
  return {...base,status:"SAT",exact:bad===0,bad,w:x.toString(16)};
 }
 let state=0x2b3c9e01;function rand(n){state=(Math.imul(state,1664525)+1013904223)>>>0;return Math.floor(state/4294967296*n)}
 // Verify equality of degree-d evaluation row spans, not just sampled polynomials.
 let evalAudit={cases:0,sat:0,referenceWords:0,generated:0,byDegree:{}};
 for(let q=0;q<900;q++){let n=1+rand(8),d=1+rand(3),F=Array.from({length:rand(17)},()=>Array.from({length:1+rand(2)},()=>rand(2*n))),mon=range(1<<n).filter(m=>m.toString(2).replace(/0/g,"").length<=d);
  const feature=x=>mon.reduce((s,m,i)=>(x&BigInt(m))===BigInt(m)?s|bit(i):s,0n),A=span(),B=span(),P=samples(n,F,d);let cnt=0;
  for(let x=0n;x<bit(n);x++){evalAudit.referenceWords++;if(sat(F,x)){A.add(feature(x));cnt++}}for(const x of P.points)B.add(feature(x));
  if(A.P.size!==B.P.size||[...A.P.values()].some(v=>B.reduce(v)))throw Error("evaluation span");
  evalAudit.cases++;evalAudit.generated+=P.trials;if(cnt)evalAudit.sat++;evalAudit.byDegree[d]=(evalAudit.byDegree[d]||0)+1;
 }
 let abstract={cases:0,SAT:0,UNSAT:0,DECLINE:0,exact:0,rankReductions:0,referenceWords:0,declineExample:null,positiveExact:null};
 for(let q=0;q<1000;q++){let n=2+rand(7),E=Array.from({length:1+rand(18)},()=>{let a=1+rand((1<<n)-1),b;do{b=1+rand((1<<n)-1)}while(a===b);return [BigInt(a)^(rand(2)?bit(n):0n),BigInt(b)^(rand(2)?bit(n):0n)]}),R=terminal(n,E,range(n).map(bit)),support=[];
  for(let x=0n;x<bit(n);x++){abstract.referenceWords++;if(valid(n,E,x))support.push(x)}
  if(R.status==="SAT"&&(!support.length||!valid(n,E,BigInt("0x"+R.w))))throw Error("bad SAT");
  if(R.status==="UNSAT"&&support.length)throw Error("bad UNSAT");
  if(R.exact){abstract.exact++;if(R.deficit>0&&!abstract.positiveExact)abstract.positiveExact={n,E:E.map(e=>e.map(Number)),R,support:support.map(Number)}}
  if(R.removed)abstract.rankReductions++;abstract.cases++;abstract[R.status]++;
  if(R.status==="DECLINE"&&!abstract.declineExample)abstract.declineExample={n,E:E.map(e=>e.map(Number)),support:support.map(Number),R};
 }
 function prism(n){return range(n).map(i=>[(i+n-1)%n,i,(i+1)%n].sort((a,b)=>a-b))}
 function grid(r){const C=range(24*r*r).map(i=>prism(24)[i%24].map(j=>j+24*Math.floor(i/24)));function swap(a,i,b,j){const x=24*a+i,y=24*b+j,u=24*a+(i+1)%24,v=24*b+(j+1)%24;C[x]=C[x].map(c=>c===u?v:c).sort((a,b)=>a-b);C[y]=C[y].map(c=>c===v?u:c).sort((a,b)=>a-b)}for(let i=0;i<r;i++)for(let j=0;j<r;j++){const k=i*r+j;if(i+1<r)swap(k,14,k+r,2);if(j+1<r)swap(k,8,k+1,20)}return C}
 const bary=[[0,7,11],[0,1,15],[1,2,14],[2,3,22],[3,4,21],[4,5,17],[5,6,16],[6,7,8],[7,8,11],[8,9,19],[9,10,12],[0,10,11],[10,12,15],[12,13,23],[2,13,14],[1,14,15],[6,16,19],[5,16,17],[17,18,20],[9,18,19],[18,20,23],[4,20,21],[3,21,22],[13,22,23]];
 const peers=[[[0,1,11],[0,1,7],[3,4,10],[2,3,4],[2,3,10],[7,8,9],[5,6,7],[2,6,8],[4,6,10],[5,8,9],[1,9,11],[0,5,11]],[[0,1,4],[1,2,6],[0,3,4],[0,1,2],[7,10,15],[5,7,14],[5,7,8],[5,8,12],[6,8,10],[4,12,17],[6,9,11],[11,13,16],[10,11,13],[12,14,17],[13,15,16],[14,15,16],[3,9,17],[2,3,9]],[[0,1,23],[0,1,2],[1,2,3],[2,3,4],[0,4,5],[4,5,6],[5,6,7],[6,7,8],[3,8,12],[8,10,20],[9,10,11],[10,11,12],[11,12,13],[9,13,18],[13,14,15],[14,15,16],[15,16,17],[14,16,17],[9,18,19],[17,18,19],[19,20,21],[20,21,22],[21,22,23],[7,22,23]],[[0,1,29],[0,1,2],[3,8,28],[0,2,13],[3,4,5],[4,5,6],[3,5,6],[6,7,8],[7,9,26],[2,9,10],[9,10,11],[10,11,12],[7,11,12],[12,13,14],[13,21,29],[14,15,16],[15,16,17],[15,17,18],[16,17,19],[18,19,20],[19,20,21],[18,20,25],[22,23,26],[22,23,27],[22,24,25],[21,24,25],[8,27,28],[23,26,27],[1,24,29],[4,14,28]]];
 let native=[];for(const [id,C] of [["barycentric-24",bary],...[6,12,18,24].map(n=>["prism-"+n,prism(n)]),...[2,3,4,5].map(r=>["grid-"+r,grid(r)]),...peers.map(C=>["UNSAT-"+C.length,C])]){let n=C.length,cl=range(n).map(()=>[]);C.forEach((cs,i)=>cs.forEach(c=>cl[c].push(i)));if(cl.some(c=>c.length!==3))throw Error("degree");
  let U=affine(n,cl.map(c=>c.reduce((s,i)=>s^bit(i),bit(n)))),R=U?terminal(U.h,cl.map(c=>[U.f[c[0]],U.f[c[1]]]),U.f):{status:"UNSAT",reason:"parity"},ref="not enumerated",referenceWords=0;
  if(U&&U.h<=16){ref=0;for(let y=0n;y<bit(U.h);y++){referenceWords++;if(cl.every(c=>c.reduce((s,i)=>s+ev(U.f[i],U.h,y),0)===1))ref++}}else if(!U)ref=0;
  if(R.status==="SAT"){let x=BigInt("0x"+R.w);if(!cl.every(c=>c.reduce((s,i)=>s+Number(!!(x&bit(i))),0)===1))throw Error("bad native witness")}
  if(typeof ref==="number"&&R.status!=="DECLINE"&&((R.status==="SAT")!==(ref>0)))throw Error("native reference");
  native.push({id,n,N:8*JSON.stringify(C).length,hRaw:U?.h,ref,referenceWords,...R});
 }
 return {seed:"0x2b3c9e01",evalAudit,abstract,native};
}
console.log(JSON.stringify(audit(),null,2));
