function replay(){
 const assert=(x,s)=>{if(!x)throw Error(s)};
 const truth=(l,x)=>x[Math.abs(l)]^(l<0),E=(F,x)=>F.reduce((s,c)=>s+ +(c.every(l=>!truth(l,x))),0);
 const S=(l,a,b,c)=>[[l[0],-a,b],[l[1],-b,c],[l[2],a,-c],[a,b,c],[-a,-b,-c]];
 const U=[...S([1,2,2],3,4,5),...S([1,-2,-2],6,7,8),...S([-1,9,9],10,11,12),...S([-1,-9,-9],13,14,15)];
 const Y=U.map(c=>c.slice());Y[0][0]*=-1;Y[10][0]*=-1; // balanced switch of a; use separate source pair below if this is not SAT
 const parity=[[1,2,3],[1,-2,-3],[-1,2,-3],[-1,-2,3]];
 const nword=(w,n)=>[0,...Array.from({length:n},(_,i)=>(w>>i)&1)];
 function build(F,n,opt){
  let nv=1,rows=[],gates=[],g=1,words=[];
  for(let j=0;j<(opt.pair?2:1);j++)words.push(Array.from({length:n},()=>++nv));
  const OR=(a,b)=>{const z=++nv;gates.push([z,a,b]);rows.push([a,b,-z],[-a,z,g],[-b,z,g]);return z};
  const AND=(a,b)=>-OR(-a,-b),XOR=(a,b)=>AND(OR(a,b),-AND(a,b));
  const any=(L)=>L.reduce((a,b)=>OR(a,b),g);
  const add=(A,B)=>{let C=[],carry=g;for(let i=0;i<Math.max(A.length,B.length);i++){let a=A[i]||g,b=B[i]||g,u=XOR(a,b);C.push(XOR(u,carry));carry=OR(AND(a,b),AND(carry,u))}C.push(carry);return C};
  const sum=(L)=>{while(L.length>1){let K=[];for(let i=0;i<L.length;i+=2)K.push(i+1<L.length?add(L[i],L[i+1]):L[i]);L=K}return L[0]||[g]};
  const pin=l=>rows.push([l,g,g]);
  function leq(A,b){if(b<0)return g;if(b>=2**A.length-1)return -g;let p=-g;for(let i=0;i<A.length;i++)p=((b>>i)&1)?OR(-A[i],p):AND(-A[i],p);return p}
  for(const W of words){const terms=F.map(c=>[-any(c.map(l=>l>0?W[l-1]:-W[-l-1]))]);let b=sum(terms);if(opt.lo===opt.hi){for(let i=0;i<b.length;i++)pin(((opt.lo>>i)&1)?b[i]:-b[i])}else{pin(leq(b,opt.hi));pin(-leq(b,opt.lo-1))}
  for(const [i,v] of Object.entries(opt.pins||{}))pin(v?W[i-1]:-W[i-1]);}
  if(opt.pair)pin(any(words[0].slice(opt.diff[0]-1,opt.diff[1]).map((a,j)=>XOR(a,words[1][opt.diff[0]-1+j]))));
  let q=rows.length,groups=Array.from({length:nv+1},()=>[]),F2=[],section=[0];let h=0;
  const v=(x)=>{section.push(x);return ++h};
  for(let dup=0;dup<2;dup++)for(const row of rows){let c=row.map(l=>{let a=v(Math.abs(l));groups[Math.abs(l)].push(a);return l>0?a:-a});F2.push(c,c.map(l=>-l))}
  let arcs=[];for(const G of groups){if(!G.length)continue;assert(G.length>=2,"loop");for(let i=0;i<G.length;i++)arcs.push([G[i],G[(i+1)%G.length]])}
  assert(arcs.length===6*q,"arc count");
  for(let i=0;i<arcs.length;i+=2){let a=v("1"),z=v("0");for(let j=0;j<2;j++)F2.push([-arcs[i+j][0],arcs[i+j][1],-a]);for(const k of [z,-z])F2.push(...S([a,k,k],v("1"),v("0"),v("0")))}
  assert(h===30*q&&F2.length===40*q,"size");let occ=Array.from({length:h+1},()=>[0,0]),keys=new Set;for(const c of F2){assert(new Set(c.map(Math.abs)).size===3,"proper");let s=c.slice().sort((a,b)=>a-b).join(",");assert(!keys.has(s),"unique");keys.add(s);for(const l of c)occ[Math.abs(l)][+(l<0)]++}assert(occ.slice(1).every(a=>a[0]===2&&a[1]===2),"strict");
  function source(A){return A.every(x=>{let e=E(F,x);return e>=opt.lo&&e<=opt.hi&&Object.entries(opt.pins||{}).every(([i,v])=>x[i]===v)})&&(!opt.pair||A[0].slice(opt.diff[0],opt.diff[1]+1).some((x,i)=>x!==A[1][i+opt.diff[0]]))}
  let circuitChecks=0,targetChecks=0,accepted=0;
  function audit(A,gauge){let x=Array(nv+1).fill(0);x[g]=gauge;for(let i=0;i<words.length;i++)for(let j=0;j<n;j++)x[words[i][j]]=A[i][j+1]^gauge;for(const [z,a,b] of gates)x[z]=((truth(a,x)^gauge)|(truth(b,x)^gauge))^gauge;
   let ok=rows.every(c=>{let t=c.map(l=>truth(l,x));return !(t[0]===t[1]&&t[1]===t[2])});circuitChecks++;assert(ok===source(A),"functional predicate");if(ok){accepted++;let y=section.map(v=>typeof v==="string"?Number(v):x[v]);assert(E(F2,y)===0,"target extension");targetChecks+=F2.length}return ok}
  let count=null;
  if(n===3){count=0;for(let a=0;a<8;a++)for(let b=0;b<(opt.pair?8:1);b++){let A=opt.pair?[nword(a,n),nword(b,n)]:[nword(a,n)];count+=+audit(A,0);audit(A,1)}}
  else{let H=[];for(let a=0;a<2**n;a++){let x=nword(a,n);if(E(F,x)>=opt.lo&&E(F,x)<=opt.hi&&Object.entries(opt.pins||{}).every(([i,v])=>x[i]===v))H.push(x)}if(!opt.pair){count=H.length;for(let a=0;a<64;a++)audit([nword(a,n)],a%2);for(const x of H.slice(0,8))audit([x],1)}else{let groups=new Map;for(const x of H){let k=x.slice(opt.diff[0],opt.diff[1]+1).join("");groups.set(k,(groups.get(k)||0)+1)}count=H.length**2-[...groups.values()].reduce((s,a)=>s+a*a,0);for(let a=0;a<64;a++)audit([nword(a,n),nword(a*67%32768,n)],a%2);if(count){let a=H[0],b=H.find(x=>source([a,x]));audit([a,b],0);audit([a,b],1)}}}
  assert(count===0||accepted>0,"positive replay");let dim=`p cnf ${h} ${F2.length}\n`+F2.map(c=>c.join(" ")+" 0\n").join("");
  return {q,gates:gates.length,n:h,m:F2.length,N:8*dim.length,count,circuitChecks,accepted,targetChecks,uniformFiberExponent:3*q}
 }
 let cases=[];
 for(const opt of [{lo:0,hi:0},{lo:1,hi:1,pair:true,diff:[1,3]},{lo:0,hi:0,pair:true,diff:[1,3],pins:{1:1,2:1}},{lo:0,hi:1,pair:true,diff:[2,3],pins:{1:1}},{lo:2,hi:3}])cases.push({source:"parity3",opt,...build(parity,3,opt)});
 for(const opt of [{lo:0,hi:0},{lo:1,hi:1},{lo:1,hi:1,pair:true,diff:[1,15]},{lo:0,hi:1,pair:true,diff:[3,9],pins:{1:0}}])cases.push({source:"BKS15-NO",opt,...build(U,15,opt)});
 return cases;
}
console.log(JSON.stringify(replay(),null,2));
