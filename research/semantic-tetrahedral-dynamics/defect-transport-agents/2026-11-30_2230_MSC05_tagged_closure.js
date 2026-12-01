/* MSC05 deterministic tagged-closure audit. Node.js, no dependencies.
   Prototype uses BigInt for Boolean sets and <=20-bit integer syndromes.
   Universal family constructor audited at small field orders; large instances
   use forest terminal or report DECLINE, never a capped UNSAT. */
const bit=i=>1n<<BigInt(i);
const ids=(s)=>{let a=[];for(let i=0;s;i++,s>>=1n)if(s&1n)a.push(i);return a};
const parity=s=>{let p=0;while(s){s&=s-1n;p^=1}return p};
const check=(ok,m)=>{if(!ok)throw Error(m)};
let state=20261130>>>0;const rnd=n=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return Math.floor(state/4294967296*n)};
const tag=(s,L)=>ids(s).reduce((a,i)=>a^L[i],0);
const feasible=(s,arcs,bad)=>arcs.every(([a,b])=>!(s&bit(a))||!!(s&bit(b)))&&bad.every(([a,b])=>!(s&bit(a))||!(s&bit(b)));
function acquire(n,arcs,bad,L){
  let C=[],seen=new Set(),active=L.reduce((s,a,i)=>a?s|bit(i):s,0n);
  for(let v=0;v<n;v++){let s=bit(v),old=-1n;while(old!==s){old=s;for(const [a,b] of arcs)if(s&bit(a))s|=bit(b)}
    if(feasible(s,arcs,bad)&&!seen.has(s)){seen.add(s);C.push(s)}}
  let A=C.map(()=>[]),forbid=new Set(),ov=new Map();
  for(let i=0;i<C.length;i++)for(let j=i+1;j<C.length;j++){
    let badpair=!feasible(C[i]|C[j],arcs,bad),over=C[i]&C[j]&active;
    if(badpair||over){A[i].push(j);A[j].push(i);let key=i+','+j;if(badpair)forbid.add(key);ov.set(key,tag(over,L))}
  }
  return {C,A,forbid,ov,L,arcs,bad,delta:Math.max(0,...A.map(x=>x.length))};
}
function brute(n,arcs,bad,L){let out=new Map();for(let s=0n;s<bit(n);s++)if(feasible(s,arcs,bad))out.set(tag(s,L),s);return out}
function extend(D,B){let E=new Map(D);for(const [a,x] of D)for(const [b,y] of B)if(!E.has(a^b))E.set(a^b,x|y);return E}
function addAll(D,B,shift=0){for(const [a,x] of B)if(!D.has(a^shift))D.set(a^shift,x)}
function redDP(G,red,k){
  let seen=new Set(),D=new Map([[0,0n]]);
  for(let i=0;i<G.C.length;i++)if((red&bit(i))&&!seen.has(i)){
    let Q=[i];seen.add(i);let u=0n;for(let h=0;h<Q.length;h++){let v=Q[h];u|=G.C[v];for(const w of G.A[v])if((red&bit(w))&&!seen.has(w)){seen.add(w);Q.push(w)}}
    if(Q.length<=k&&feasible(u,G.arcs,G.bad))D=extend(D,new Map([[tag(u,G.L),u]]));
  }return D;
}
const deg=x=>31-Math.clz32(x);
function rem(a,b){while(a&&deg(a)>=deg(b))a^=b<<(deg(a)-deg(b));return a}
function modulus(m){for(let f=(1<<m)|1;f<(1<<(m+1));f+=2){let ok=true;for(let d=1;d<=Math.floor(m/2)&&ok;d++)for(let g=1<<d;g<(1<<(d+1));g++)if(rem(f,g)===0){ok=false;break}if(ok)return f}throw Error('no irreducible')}
function mul(a,b,f,m){let r=0;while(b){if(b&1)r^=a;b>>=1;a<<=1;if(a&(1<<m))a^=f}return r}
function* colors(n,t,forceField=false){
  t=Math.min(t,n);if(n===0){yield 0n;return}
  let m=Math.max(1,Math.ceil(Math.log2(Math.max(1,n)))+t),q=2**m;
  if(!forceField&&2*m>=n){for(let z=0n;z<bit(n);z++)yield z;return}
  if(m>20)throw Error('DECLINE prototype field cap');
  let f=modulus(m);
  for(let b=0;b<q;b++){let powers=[1];for(let i=1;i<n;i++)powers.push(mul(powers[i-1],b,f,m));
    for(let a=0;a<q;a++){let z=0n;for(let i=0;i<n;i++)if(parity(BigInt(a&powers[i])))z|=bit(i);yield z}}
}
function separation(G,k,forceField=false){
  let S=new Map(),trials=0,t=k*(G.delta+1);
  for(const red of colors(G.C.length,t,forceField)){trials++;addAll(S,redDP(G,red,k));if(S.size===2**k)break}
  return {S,trials,t};
}
function forest(G){
  let seen=new Set(),order=[],roots=[],parent=Array(G.C.length).fill(-1);
  for(let i=0;i<G.C.length;i++)if(!seen.has(i)){roots.push(i);seen.add(i);let Q=[i];
    for(let h=0;h<Q.length;h++){let v=Q[h];order.push(v);for(const w of G.A[v])if(w!==parent[v]){
      if(seen.has(w))return null;seen.add(w);parent[w]=v;Q.push(w)}}}
  let D=[];for(const v of order.reverse()){
    D[v]=[new Map([[0,0n]]),new Map([[tag(G.C[v],G.L),G.C[v]]])];
    for(const w of G.A[v])if(parent[w]===v){
      let key=Math.min(v,w)+','+Math.max(v,w);
      for(let b=0;b<2;b++){
        let B=new Map(D[w][0]);if(!b||!G.forbid.has(key))addAll(B,D[w][1],b?(G.ov.get(key)||0):0);
        let E=new Map();for(const [a,x] of D[v][b])for(const [c,y] of B)if(!E.has(a^c))E.set(a^c,x|y);D[v][b]=E;
      }
    }
  }
  let S=new Map([[0,0n]]);for(const r of roots){let B=new Map(D[r][0]);addAll(B,D[r][1]);let E=new Map();for(const [a,x] of S)for(const [b,y] of B)if(!E.has(a^b))E.set(a^b,x|y);S=E}return S;
}
function verify(S,R,G){check(S.size===R.size&&[...R.keys()].every(x=>S.has(x)),'support mismatch');for(const [a,s] of S)check(feasible(s,G.arcs,G.bad)&&tag(s,G.L)===a,'bad witness')}
function kernel(C,n){
  let R=C.map(c=>c.reduce((s,i)=>s^bit(i),0n)),p=[],r=0;
  for(let i=0;i<n;i++){let j=R.findIndex((a,k)=>k>=r&&(a&bit(i)));if(j<0)continue;[R[r],R[j]]=[R[j],R[r]];for(let k=0;k<R.length;k++)if(k!==r&&(R[k]&bit(i)))R[k]^=R[r];p.push(i);r++}
  let free=Array.from({length:n},(_,i)=>i).filter(i=>!p.includes(i)),L=Array(n).fill(0n);
  free.forEach((v,j)=>{L[v]=bit(j);p.forEach((u,k)=>{if(R[k]&bit(v))L[u]|=bit(j)})});return L;
}
function chart(C,n){
 let L=kernel(C,n),h=Math.max(0,...L.map(a=>ids(a).length?ids(a).at(-1)+1:0)),W=new Map();
 for(const c of C){let U=[...new Set(c.map(i=>L[i]).filter(Boolean))];if(!U.length)return {status:'UNSAT',h};for(const a of U)W.set(a,(W.get(a)||0)+1)}
 let piv=new Map(),B=[];function reduce(a){let b=0n;for(const [v,[p,q]] of [...piv].sort((a,b)=>b[0]-a[0]))if(a&bit(v)){a^=p;b^=q}return [a,b]}
 for(const [a] of [...W].sort((a,b)=>b[1]-a[1]||(a[0]<b[0]?-1:1))){let [v,b]=reduce(a);if(v){piv.set(ids(v).at(-1),[v,b^bit(B.length)]);B.push(a)}}
 check(B.length===h,'basis');let bad=[],coeff=L.map(a=>{let [v,b]=reduce(a);check(!v,'coord');return b});
 for(const c of C){let U=[...new Set(c.map(i=>L[i]).filter(Boolean))],J=U.map(a=>B.indexOf(a)).filter(j=>j>=0),r=U.length===1?1:2;if(J.length<r)return {status:'DECLINE',h};bad.push([J[0],J[r-1]])}
 function lift(s){return coeff.reduce((a,c,i)=>a|(BigInt(1^parity(c)^parity(c&s))<<BigInt(i)),0n)}
 return {status:'OK',h,bad,B,L,coeff,lift}
}
function prism(n){return Array.from({length:n},(_,i)=>[(i+n-1)%n,i,(i+1)%n].sort((a,b)=>a-b))}
function grid(k){
 let C=[];for(let t=0;t<k*k;t++)C.push(...prism(24).map(c=>c.map(x=>24*t+x)));
 for(let i=0;i<k;i++)for(let j=0;j<k;j++)for(const [di,dj,p,q] of [[0,1,2,14],[1,0,8,20]]){if(i+di>=k||j+dj>=k)continue;let A=24*(i*k+j),B=24*((i+di)*k+j+dj),a=A+p,b=B+q,u=A+(p+1)%24,v=B+(q+1)%24;C[u]=C[u].map(x=>x===a?b:x).sort((a,b)=>a-b);C[v]=C[v].map(x=>x===b?a:x).sort((a,b)=>a-b)}
 return C;
}
const exact=(C,x)=>C.every(c=>c.reduce((s,i)=>s+Number(!!(x&bit(i))),0)===1);

/* General interaction-width terminal: tagged atom scopes are cliques.
   A factor table maps local choice assignments to exact syndrome->witness
   maps. Greedy min-fill ordering is charged; cap failure is DECLINE. */
function elimination(G,cap=12){
 const n=G.C.length,A=G.A.map(x=>new Set(x)),live=new Set(A.map((_,i)=>i)),order=[];let width=0,rows=0,joins=0;
 while(live.size){let v=-1,best=Infinity,bdeg=Infinity;for(const i of live){let a=[...A[i]],cost=0;for(let p=0;p<a.length;p++)for(let q=p+1;q<a.length;q++)if(!A[a[p]].has(a[q]))cost++;if(cost<best||(cost===best&&a.length<bdeg)){v=i;best=cost;bdeg=a.length}}
  let a=[...A[v]];width=Math.max(width,a.length);if(width>cap)return null;order.push(v);for(const i of a){A[i].delete(v);for(const j of a)if(i!==j)A[i].add(j)}live.delete(v);
 }
 let F=[];function make(scope,fn){let table=Array.from({length:2**scope.length},(_,i)=>fn(i));rows+=table.length;return {scope,table}}
 for(let i=0;i<n;i++)F.push(make([i],b=>new Map([[0,b?G.C[i]:0n]])));
 for(const key of G.forbid){let ij=key.split(',').map(Number);F.push(make(ij,b=>b===3?new Map():new Map([[0,0n]])))}
 for(let j=0;j<G.L.length;j++)if(G.L[j]){
  let scope=G.C.flatMap((s,i)=>s&bit(j)?[i]:[]);if(scope.length)F.push(make(scope,b=>new Map([[b?G.L[j]:0,0n]])));
 }
 const conv=(D,B)=>{let E=new Map();for(const [a,x] of D)for(const [b,y] of B){joins++;if(!E.has(a^b))E.set(a^b,x|y)}return E};
 for(const v of order){
  let take=F.filter(f=>f.scope.includes(v));F=F.filter(f=>!f.scope.includes(v));let scope=[...new Set(take.flatMap(f=>f.scope))].filter(i=>i!==v).sort((a,b)=>a-b);
  const pos=take.map(f=>f.scope.map(i=>i===v?-1:scope.indexOf(i)));
  F.push(make(scope,b=>{let out=new Map();for(let s=0;s<2;s++){let D=new Map([[0,0n]]);for(let j=0;j<take.length&&D.size;j++){let a=0;pos[j].forEach((i,q)=>{if(i===-1?s:(b>>i)&1)a|=1<<q});D=conv(D,take[j].table[a])}addAll(out,D)}return out}));
 }
 let S=new Map([[0,0n]]);for(const f of F){check(f.scope.length===0,'scope');S=conv(S,f.table[0])}return {S,width,rows,joins};
}
function auditWidth(){
 let result={random:0,referenceWords:0,joins:0,rows:0,native:[]};
 state=230511;
 for(let t=0;t<240;t++){let n=3+t%7,k=1+t%4,arcs=[],bad=[],L=Array.from({length:n},()=>rnd(2**k));for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){if(rnd(7)===0)arcs.push(rnd(2)?[i,j]:[j,i]);if(rnd(6)===0)bad.push([i,j])}let G=acquire(n,arcs,bad,L),A=elimination(G);check(A,'small decline');verify(A.S,brute(n,arcs,bad,L),G);result.random++;result.referenceWords+=2**n;result.joins+=A.joins;result.rows+=A.rows}
 for(let a=1;a<=5;a++){let C=grid(a),n=C.length,F=chart(C,n);check(F.status==='OK','chart');let k=Math.min(F.h,8);
  for(let mode=0;mode<2;mode++){
   let L=Array.from({length:F.h},(_,i)=>i<k?1<<i:(mode?rnd(2**k):0)),G=acquire(F.h,[],F.bad,L),A=elimination(G);
   if(!A){result.native.push({n,k,mode,status:'DECLINE'});continue}
   // Each coordinate corresponds to an actual original variable. The tag
   // is XOR of its selected bit with the specified column L[i].
   const original=F.B.map(b=>F.L.indexOf(b));check(original.every(i=>i>=0),'tag lift');
   const originalTag=x=>original.reduce((z,i,j)=>x&bit(i)?z^L[j]:z,0);
   for(const [z,s] of A.S){let x=F.lift(s);check(exact(C,x)&&originalTag(x)===z,'native tagged witness')}
   if(mode===0){for(let z=0;z<2**k;z++){let s=BigInt(z),ok=exact(C,F.lift(s));check(ok===A.S.has(z),'direct unit target reference');if(!ok){let j=F.bad.findIndex(([u,v])=>(s&bit(u))&&(s&bit(v)));check(j>=0,'missing target certificate');let [u,v]=F.bad[j],labs=C[j].map(i=>F.L[i]);check(labs.includes(F.B[u])&&labs.includes(F.B[v]),'source clause certificate')}}}
   if(F.h<=14){let S=new Set();for(let y=0n;y<bit(F.h);y++){let x=F.L.reduce((a,l,i)=>a|(BigInt(1^parity(l&y))<<BigInt(i)),0n);if(exact(C,x))S.add(originalTag(x))}check(S.size===A.S.size&&[...S].every(z=>A.S.has(z)),'native support')}
   result.native.push({n,h:F.h,k,mode,width:A.width,support:A.S.size,rows:A.rows,joins:A.joins,status:'OK',reference:F.h<=14?'full parity':(A.S.size===2**k?'all ambient tags independently witnessed':'direct source-clause obstruction and witness for each unit tag')});
  }
 }return result;
}

function run(){
 let stats={random:0,referenceWords:0,tagTargets:0,redTrials:0,forest:0,forestTargets:0,fieldChecks:0,fieldColors:0,fieldSolver:[],native:[],stress:[]};
 for(let t=0;t<360;t++){let n=3+t%7,k=1+t%4,arcs=[],bad=[],L=Array.from({length:n},()=>rnd(2**k));
   for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){if(rnd(9)===0)arcs.push(rnd(2)?[i,j]:[j,i]);if(rnd(8)===0)bad.push([i,j])}
   if(t%7===0)bad.push([0,0]);let G=acquire(n,arcs,bad,L),R=brute(n,arcs,bad,L),A=separation(G,k);verify(A.S,R,G);stats.random++;stats.referenceWords+=2**n;stats.tagTargets+=2**k;stats.redTrials+=A.trials;
   let B=forest(G);if(B){verify(B,R,G);stats.forest++;stats.forestTargets+=2**k}
 }
 // Independently verify universal color family on every subset of size <=t.
 for(const [n,t] of [[6,1],[7,2],[8,3]]){let cs=[...colors(n,t,true)];stats.fieldColors+=cs.length;
  for(let s=1n;s<bit(n);s++){let J=ids(s);if(J.length>t)continue;let a=new Set(cs.map(c=>J.reduce((u,j,i)=>u|(Number(!!(c&bit(j)))<<i),0)));check(a.size===2**J.length,'universality');stats.fieldChecks++}
 }
 // Exercise actual field-generated red DP: reachable rank-two tags are 0,1,2,3,
 // and a separate target-missing example has only 0,1 despite requested k=2.
 for(let mode=0;mode<2;mode++){let n=10,k=2,L=Array.from({length:n},(_,i)=>mode?1:1+i%2),G=acquire(n,[],[],L),R=brute(n,[],[],L),A=separation(G,k,true);verify(A.S,R,G);stats.fieldSolver.push({mode,trials:A.trials,support:A.S.size})}
 // Large shared untagged tail. All leaf closure sets overlap on w, but that
 // coordinate contributes zero tag. Conflicts form a path.
 for(const n of [64,256,512]){let k=8,L=Array.from({length:n+1},(_,i)=>i===n?0:1<<(i%k)),arcs=Array.from({length:n},(_,i)=>[i,n]),bad=Array.from({length:n-1},(_,i)=>[i,i+1]);
  let G=acquire(n+1,arcs,bad,L),S=forest(G);check(S!==null,'not forest');
  let D=[new Set([0]),new Set()];for(let i=0;i<n;i++)D=[new Set([...D[0],...D[1]]),new Set([...D[0]].map(x=>x^L[i]))];let R=new Set([...D[0],...D[1]]);check(S.size===R.size&&[...R].every(a=>S.has(a)),'path support');for(const [a,s] of S)check(feasible(s,arcs,bad)&&tag(s,L)===a,'path witness');
  stats.stress.push({n:n+1,k,delta:G.delta,support:S.size});
 }
 for(const a of [1,2,3,4,5]){let C=grid(a),n=C.length,F=chart(C,n);if(F.status!=='OK'){stats.native.push({n,...F});continue}
  let k=Math.min(F.h,8),L=Array.from({length:F.h},(_,i)=>i<k?1<<i:0),G=acquire(F.h,[],F.bad,L),S=forest(G),kind='forest';if(!S&&F.h<=14){S=separation(G,k).S;kind='separation'}
  if(!S){stats.native.push({n,h:F.h,k,delta:G.delta,status:'DECLINE'});continue}
  for(const [a,s] of S){let x=F.lift(s);check(exact(C,x),'native witness');check(tag(s,L)===a,'native tag');for(let i=0;i<k;i++){let v=F.L.indexOf(F.B[i]);check(v>=0&&Number(!!(x&bit(v)))===((a>>i)&1),'native original tag coordinate')}}
  if(F.h<=14){let R=new Set();let refL=kernel(C,n);for(let y=0n;y<bit(F.h);y++){let x=refL.reduce((a,l,i)=>a|(BigInt(1^parity(l&y))<<BigInt(i)),0n);if(exact(C,x)){let a=0;for(let i=0;i<k;i++)a|=Number(!!(x&bit(F.L.indexOf(F.B[i]))))<<i;R.add(a)}}check(S.size===R.size&&[...R].every(a=>S.has(a)),'native independent reference')}
  stats.native.push({n,h:F.h,k,delta:G.delta,status:'OK',kind,support:S.size,reference:F.h<=14?'full parity':'witness and forest certificate'});
 }
 // ERT04 B is VARIABLE-indexed; transpose before passing to clause-indexed solver.
 let V=[[0,1,11],[0,1,7],[3,4,10],[2,3,4],[2,3,10],[7,8,9],[5,6,7],[2,6,8],[4,6,10],[5,8,9],[1,9,11],[0,5,11]],C=Array.from({length:12},()=>[]);V.forEach((cs,i)=>cs.forEach(c=>C[c].push(i)));
 check(chart(C,12).status==='UNSAT'&&Array.from({length:4096},(_,i)=>!exact(C,BigInt(i))).every(Boolean),'native unsat control');stats.native.push({n:12,status:'UNSAT',reference:'4096 original words'});
 stats.width=auditWidth();return stats;
}
if(typeof module!=='undefined')module.exports={run,grid,chart,acquire,forest,separation,elimination};
if(typeof require!=='undefined'&&typeof module!=='undefined'&&require.main===module)console.log(JSON.stringify(run(),null,2));
