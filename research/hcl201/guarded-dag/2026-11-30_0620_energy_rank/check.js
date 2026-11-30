/* Deterministic exact checker; node check.js */
function check(external){
 const assert=(x,m)=>{if(!x)throw Error(m)};
 let seed=740231, rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 let literalTests=0,wordTests=0,localWords=0;
 const E=(F,x)=>{let e=0;for(const c of F){let ok=0;for(const l of c){literalTests++;ok|=x[Math.abs(l)]^(l<0)}if(!ok)e++}return e};
 const strict=(F,n)=>{const a=Array.from({length:n+1},()=>[0,0]);let u=new Set;for(const c of F){assert(new Set(c.map(Math.abs)).size===3,"scope");const s=c.slice().sort((a,b)=>a-b).join(",");assert(!u.has(s),"duplicate");u.add(s);for(const l of c)a[Math.abs(l)][+(l<0)]++}assert(a.slice(1).every(x=>x[0]===2&&x[1]===2),"balance");assert(3*F.length===4*n,"size")};
 const S=(l,a,b,c)=>[[l[0],-a,b],[l[1],-b,c],[l[2],a,-c],[a,b,c],[-a,-b,-c]];
 const P=(l,a,b,c)=>[[l[0],a,-b],[l[1],b,c],[l[2],-a,c],[a,-b,-c],[-a,b,-c]];
 const parity=g=>{let F=[];for(let i=0;i<g;i++){let a=3*i+1,b=a+1,c=a+2;F.push([a,b,c],[a,-b,-c],[-a,b,-c],[-a,-b,c])}return F};
 const U=[...S([1,2,2],3,4,5),...S([1,-2,-2],6,7,8),...S([-1,9,9],10,11,12),...S([-1,-9,-9],13,14,15)];
 const hist=(F,n,pins={})=>{let H=Array(F.length+1).fill(0);for(let w=0;w<2**n;w++){let x=Array.from({length:n+1},(_,i)=>i?((w>>(i-1))&1):0);if(Object.entries(pins).some(([i,v])=>x[i]!==v))continue;wordTests++;H[E(F,x)]++}return H};
 function cert(F,n,pins={}){
  const adj=Array.from({length:n+1},()=>new Set), inc=Array.from({length:n+1},()=>[]);
  for(const c of F){for(const l of c){let i=Math.abs(l);inc[i].push(c);if(i in pins)continue;for(const k of c){let j=Math.abs(k);if(i!==j&&!(j in pins))adj[i].add(j)}}}
  let col=Array(n+1).fill(-1), factors=[], totals=Array(9).fill(0), v=0, x=new Int8Array(n+1).fill(-1);for(const [i,b] of Object.entries(pins))x[i]=b;
  for(let i=1;i<=n;i++)if(!(i in pins)){
   let used=new Set([...adj[i]].map(j=>col[j]));let c=0;while(used.has(c))c++;assert(c<9,"color");col[i]=c;
   let J=[...adj[i]],table=[];
   for(let a=0;a<2**J.length;a++){
    for(let h=0;h<J.length;h++)x[J[h]]=(a>>h)&1;
    x[i]=0;let e0=E(inc[i],x);x[i]=1;let e1=E(inc[i],x);table.push(e1-e0);assert(Math.abs(e1-e0)<=2,"lip");localWords++;
   }
   for(const j of J)x[j]=-1;x[i]=-1;
   let w=table.reduce((s,d)=>s+Math.abs(d),0)*2**(8-J.length);
   if(w)v++;totals[c]+=w;factors.push({i,J,table,w,c});
  }
  let best=totals.indexOf(Math.max(...totals)), chosen=factors.filter(f=>f.c===best),by=Array.from({length:n+1},()=>[]);
  for(const f of chosen)for(const j of f.J)by[j].push(f);
  const expect=f=>{let sum=0,cnt=0;outer:for(let a=0;a<f.table.length;a++){for(let k=0;k<f.J.length;k++)if(x[f.J[k]]!==-1&&x[f.J[k]]!==((a>>k)&1))continue outer;sum+=Math.abs(f.table[a]);cnt++}return sum*256/cnt};
  for(let j=1;j<=n;j++)if(!(j in pins)&&col[j]!==best){x[j]=0;let a=by[j].reduce((s,f)=>s+expect(f),0);x[j]=1;let b=by[j].reduce((s,f)=>s+expect(f),0);x[j]=+(b>a)}
  let lo=x.slice(),hi=x.slice(),span=0,levels=1;
  for(const f of chosen){let a=f.J.reduce((s,j,k)=>s+(x[j]<<k),0),d=f.table[a];lo[f.i]=+(d<0);hi[f.i]=+(d>0);span+=Math.abs(d);if(d)levels++}
  let low=E(F,lo),high=E(F,hi);
  assert(high-low===span,"span");assert(span*256>=totals[best],"expectation");assert(span*36>=v,"v bound");
  let r=Object.keys(pins).length;assert(span*144>=F.length-288*r,"guard root span");let nonzero=levels-1,twos=span-nonzero,ones=nonzero-twos,step=ones>=twos?1:2,h=Math.max(ones,twos);assert(h*576>=F.length-288*r,"homogeneous flip bound");
  if(!Object.keys(pins).length){assert(totals.reduce((a,b)=>a+b,0)*16>=F.length*256,"root expected influence");assert(span*144>=F.length,"root range")}
  return {v,low,high,span,levels,h,step,weight256:totals.reduce((a,b)=>a+b,0),colors:totals.filter(Boolean).length};
 }
 if(external){strict(external.F,external.n);return cert(external.F,external.n,external.pins||{})}
 let cases=[], sat=0,unsat=0;
 function small(F,n,id){strict(F,n);let root=hist(F,n),q=root.filter(Boolean).length,R=root.findLastIndex(Boolean)-root.findIndex(Boolean);assert(R*108>=n,"root R");assert((q-1)*216>=n,"root q");assert(R<=2*(q-1),"level gaps");if(root[0])sat++;else unsat++;
 let c=cert(F,n),d=cert(F,n,{1:0,2:1}),h=hist(F,n,{1:0,2:1}),rq=h.filter(Boolean).length,rr=h.findLastIndex(Boolean)-h.findIndex(Boolean);
 assert(rr*36>=d.v&&rr<=2*(rq-1)&&rr>=R-8,"guard bound");assert(d.span<=rr&&c.span<=R,"cert");for(const [C,H] of [[c,root],[d,h]]){let choose=1;for(let j=0;j<=C.h;j++){assert(H[C.low+C.step*j]>=choose,"binomial progression");choose=choose*(C.h-j)/(j+1)}}assert(root.reduce((s,z,e)=>s+z*e,0)===2**n*F.length/8,"mean");
 let v64=64*root.reduce((s,z,e)=>s+z*e*e,0)/2**n-F.length**2;assert(v64>=F.length,"variance");
 cases.push({id,n,count:root[0],q,R,variance64:v64,cert:c,guard:{q:rq,R:rr,cert:d}});
 }
 for(let g=1;g<=4;g++)small(parity(g),3*g,"parity"+g);
 small(U,15,"BKS-NO");
 let switched=null;outer:for(let i=0;i<U.length;i++)for(let j=i+1;j<U.length;j++)for(let k=0;k<3;k++){let a=U[i][k],l=U[j].indexOf(-a);if(l<0)continue;let F=U.map(c=>c.slice());F[i][k]*=-1;F[j][l]*=-1;if(new Set(F.map(c=>c.slice().sort((a,b)=>a-b).join(","))).size!==F.length)continue;let H=hist(F,15);if(H[0]){switched=F;break outer}}
 assert(switched,"pair");small(switched,15,"BKS-sign-switch-YES");
 for(let n of [6,9,12])for(let rep=0;rep<8;rep++){
  let F;for(let attempt=0;;attempt++){assert(attempt<200000,"generator");let L=[];for(let i=1;i<=n;i++)L.push(i,i,-i,-i);for(let i=L.length-1;i;i--){let j=Math.floor(rand()*(i+1));[L[i],L[j]]=[L[j],L[i]]}F=[];for(let i=0;i<L.length;i+=3)F.push(L.slice(i,i+3));if(F.every(c=>new Set(c.map(Math.abs)).size===3)&&new Set(F.map(c=>c.slice().sort((a,b)=>a-b).join(","))).size===F.length)break}
  small(F,n,"rnd"+n+"-"+rep)
 }
 let growing=[];for(let g of [8,32,128,512,2048]){let F=parity(g);strict(F,3*g);let c=cert(F,3*g);assert(c.span<=g&&g>=c.levels-1,"parity escape");growing.push({n:3*g,q:g+1,cert:c})}
 // Independent local FP87 gate and enforcer check.
 let gateChecks=0, gateAccepted=0, enf=[0,0];const nae=(a,b,c)=>!(a===b&&b===c);
 for(let g=0;g<2;g++)for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let z=0;z<2;z++){let ok=nae(a,b,1-z)&&nae(1-a,z,g)&&nae(1-b,z,g);assert(ok===((z^g)===((a^g)|(b^g))),"OR gauge");gateChecks++;gateAccepted+=+ok}
 const en=[...S([1,2,2],3,4,5),...S([1,-2,-2],6,7,8)];for(let a=0;a<2;a++)for(let w=0;w<128;w++){let x=[0,a,...Array.from({length:7},(_,i)=>(w>>i)&1)];enf[a]+=+(E(en,x)===0)}assert(enf[0]===0&&enf[1]===24,"enforcer");
 return {cases,sat,unsat,growing,wordTests,literalTests,localWords,gateChecks,gateAccepted,enf,switched};
}
if(typeof module!=='undefined')module.exports=check;
if(typeof require!=='undefined'&&require.main===module)console.log(JSON.stringify(check(),null,2));
