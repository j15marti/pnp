// DPT-01: deterministic native transport path audit. Node.js, no dependencies.
function audit(){
let rng=0x92d68ca1;const rand=n=>{rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng%n};
const range=n=>Array.from({length:n},(_,i)=>i),set=a=>new Set(a),inter=(a,b)=>a.filter(x=>b.includes(x)),sum=a=>a.reduce((x,y)=>x+y,0);
const pick=(a,k)=>{a=a.slice();for(let i=0;i<k;i++){let j=i+rand(a.length-i);[a[i],a[j]]=[a[j],a[i]]}return a.slice(0,k)};
function prism(n){return range(n).map(i=>[(i+n-1)%n,i,(i+1)%n].sort((a,b)=>a-b))}
function grid(r){let C=range(24*r*r).map(i=>prism(24)[i%24].map(j=>j+24*Math.floor(i/24)));function swap(a,i,b,j){let x=24*a+i,y=24*b+j,u=24*a+(i+1)%24,v=24*b+(j+1)%24;C[x]=C[x].map(c=>c===u?v:c).sort((a,b)=>a-b);C[y]=C[y].map(c=>c===v?u:c).sort((a,b)=>a-b)}for(let i=0;i<r;i++)for(let j=0;j<r;j++){let k=i*r+j;if(i+1<r)swap(k,14,k+r,2);if(j+1<r)swap(k,8,k+1,20)}return C}
function packing(C){let P=[],used=set([]);for(let p of pick(range(C.length),C.length))if(C[p].every(c=>!used.has(c))){P.push(p);C[p].forEach(c=>used.add(c))}return P.sort((a,b)=>a-b)}
function classify(C,P){let owner=Array(C.length).fill(-1),D=[],R=[],owned=new Map(P.map(p=>[p,[]]));for(let p of P)for(let c of C[p]){if(owner[c]>=0)throw Error('not packing');owner[c]=p}for(let v of range(C.length))if(!P.includes(v)){let a=P.filter(p=>inter(C[p],C[v]).length>=2);if(a.length>1)throw Error('ambiguous owner');if(!a.length)R.push(v);else {let p=a[0],missing=C[p].filter(c=>!C[v].includes(c));if(missing.length===1)owned.get(p).push({v,p,i:missing[0],j:C[v].find(c=>!C[p].includes(c))});else D.push(v)}}return {owner,R,owned,D}}
function branchFrom(C,P,Q,K){let Z=Q.filter(v=>K.R.includes(v)),O=P.filter(p=>!Q.includes(p)&&!K.owned.get(p).some(a=>Q.includes(a.v)));return {Z,O}}
function prepare(C,P,K,Z,O){const n=C.length, fixed=set([]),orph=set(O),sources=[],demands=[],rows=new Map,allowed=[];let reject=()=>null;
if(new Set(Z).size!==Z.length||new Set(O).size!==O.length||Z.some(v=>!K.R.includes(v))||O.some(p=>!P.includes(p))||3*(Z.length-O.length)!==n-3*P.length)return reject();
for(let z of Z)for(let c of C[z]){if(fixed.has(c))return reject();fixed.add(c)}
for(let c=0;c<n;c++)if(!fixed.has(c)&&(K.owner[c]<0||orph.has(K.owner[c])))demands.push(c);
for(let p of P)if(!orph.has(p)){
 let f=C[p].filter(c=>fixed.has(c));if(f.length>1)return reject();if(!f.length)allowed.push({v:p,p,cs:C[p]});else sources.push(f[0]);
 for(let a of K.owned.get(p))if(C[a.v].every(c=>!fixed.has(c))){if(!rows.has(a.i))rows.set(a.i,[]);rows.get(a.i).push(a);allowed.push({v:a.v,p,cs:C[a.v]})}
}
if(sources.length!==demands.length)throw Error('balance');
let dest=set([...rows.keys(),...demands]);for(let [i,as] of rows)rows.set(i,as.filter(a=>!fixed.has(a.j)&&dest.has(a.j)));
return {fixed,sources,demands,rows,allowed,orph};
}
function witness(C,P,K,Z,O,Q){if(!Q||set(Q).size!==Q.length)return false;let counts=Array(C.length).fill(0);for(let v of Q)for(let c of C[v])counts[c]++;return counts.every(x=>x===1)&&Z.every(z=>Q.includes(z))&&Q.filter(v=>K.R.includes(v)).length===Z.length&&P.every(p=>O.includes(p)?!Q.includes(p)&&!K.owned.get(p).some(a=>Q.includes(a.v)):Number(Q.includes(p))+K.owned.get(p).filter(a=>Q.includes(a.v)).length===1)}
// Independent exact-cover reference; auxiliary owner column disallows unlisted orphans.
function reference(C,P,K,Z,O,B){if(!B)return {sat:false,kind:'fixed-coverage'};let n=C.length,cols=[...range(n).filter(c=>!B.fixed.has(c)),...P.filter(p=>!B.orph.has(p)).map(p=>n+p)];let A=B.allowed.map(a=>({v:a.v,cs:[...a.cs,n+a.p]}));let work=0;
function node(U){if(++work>150000)throw Error('reference budget');if(!U.length)return {q:[]};let S=set(U),valid=A.filter(a=>a.cs.every(c=>S.has(c))),col=U.reduce((best,c)=>valid.filter(a=>a.cs.includes(c)).length<valid.filter(a=>a.cs.includes(best)).length?c:best,U[0]);let choices=valid.filter(a=>a.cs.includes(col));let proof={col,children:[]};for(let a of choices){let child=node(U.filter(c=>!a.cs.includes(c)));if(child.q)return {q:[a.v,...child.q]};proof.children.push({v:a.v,child})}return proof}
function verify(U,t){if(!U.includes(t.col))return false;let S=set(U),choices=A.filter(a=>a.cs.includes(t.col)&&a.cs.every(c=>S.has(c)));return choices.length===t.children.length&&choices.every(a=>{let r=t.children.find(x=>x.v===a.v);return r&&verify(U.filter(c=>!a.cs.includes(c)),r.child)})}
let t=node(cols);if(t.q){let Q=[...Z,...t.q];if(!witness(C,P,K,Z,O,Q))throw Error('reference bad witness');return {sat:true,Q,work}}if(!verify(cols,t))throw Error('bad refutation');return {sat:false,work,kind:'checked-exact-cover-tree',proof:t}
}
// Polynomial capped path acquisition: no exploration of a prefix unless a sink is reachable.
function paths(B,s,cap){let sinks=set(B.demands),out=[],work=0;function reach(v,blocked){let seen=set([v]),queue=[v];for(let i=0;i<queue.length;i++){let x=queue[i];work++;if(sinks.has(x))return true;for(let a of B.rows.get(x)||[])if(!blocked.has(a.j)&&!seen.has(a.j)){seen.add(a.j);queue.push(a.j)}}return false}
function dfs(v,seen,as){if(out.length>cap)return;if(sinks.has(v)){out.push({as:as.slice(),d:v});return}for(let a of B.rows.get(v)||[]){if(seen.has(a.j)||!reach(a.j,seen))continue;seen.add(a.j);as.push(a);dfs(a.j,seen,as);as.pop();seen.delete(a.j);if(out.length>cap)return}}
if(reach(s,set([])))dfs(s,set([s]),[]);return {out,work}}
function pathSolver(C,P,K,Z,O,B){if(!B)return {answer:'UNSAT',work:0};let ps=[],work=0;for(let s of B.sources){let r=paths(B,s,2);work+=r.work;if(r.out.length>2)return {answer:'DECLINE',work};let valid=r.out.filter(p=>set(p.as.map(a=>a.p)).size===p.as.length);if(!valid.length)return {answer:'UNSAT',work};ps.push(valid)}
// Boolean bit per source; pin absent second choice; binary clauses exclude pair conflicts.
let clauses=[];for(let i=0;i<ps.length;i++){if(ps[i].length===1)clauses.push([2*i,2*i]);for(let j=0;j<i;j++)for(let a=0;a<ps[i].length;a++)for(let b=0;b<ps[j].length;b++){let p=ps[i][a],q=ps[j][b];if(p.d===q.d||p.as.some(x=>q.as.some(y=>x.p===y.p)))clauses.push([2*i+(1-a),2*j+(1-b)])}}
let adj=range(2*ps.length).map(()=>[]),rev=adj.map(()=>[]);for(let [a,b] of clauses){adj[a^1].push(b);rev[b].push(a^1);adj[b^1].push(a);rev[a].push(b^1)}
let seen=set([]),ord=[];function visit(x){if(seen.has(x))return;seen.add(x);for(let y of adj[x])visit(y);ord.push(x)}for(let x of range(adj.length))visit(x);let comp=Array(adj.length).fill(-1);function label(x,c){if(comp[x]>=0)return;comp[x]=c;for(let y of rev[x])label(y,c)}let c=0;for(let x of ord.reverse())if(comp[x]<0)label(x,c++);let chosen=[];for(let i=0;i<ps.length;i++){if(comp[2*i]===comp[2*i+1])return {answer:'UNSAT',work};chosen.push(comp[2*i]>comp[2*i+1]?0:1)}
if(clauses.some(cl=>!cl.some(l=>chosen[l>>1]===(l&1))))throw Error('2SAT assignment');let as=chosen.flatMap((a,i)=>ps[i][a].as),active=set(as.map(a=>a.p)),Q=[...Z,...as.map(a=>a.v),...P.filter(p=>!O.includes(p)&&!active.has(p))];if(!witness(C,P,K,Z,O,Q))throw Error('bad path witness');return {answer:'SAT',work,Q}
}
function maskAudit(){let cnt={masks:0,rect:0,nonrect:0,exchangeFail:0,nativeTwo:0,nativeTwoNonrect:0};for(let m=1;m<512;m++){let E=range(9).filter(i=>m>>i&1).map(i=>[Math.floor(i/3),3+i%3]),I=set(E.map(e=>e[0])),J=set(E.map(e=>e[1])),rect=E.length===I.size*J.size,S=set([0,...E.map(([i,j])=>(1<<i)|(1<<j))]);let ok=true;for(let x of S)for(let y of S)for(let e of range(6).filter(i=>(x^y)>>i&1)){if(!range(6).some(f=>f!==e&&((x^y)>>f&1)&&S.has(x^(1<<e)^(1<<f))))ok=false}if(rect!==ok)throw Error('delta mismatch');cnt.masks++;cnt[rect?'rect':'nonrect']++;if(!ok)cnt.exchangeFail++;if(E.length<=2){cnt.nativeTwo++;if(!rect)cnt.nativeTwoNonrect++}}return cnt}
let result={seed:'0x92d68ca1',masks:maskAudit(),families:{},sampleNonrect:null,sampleUnsat:null};function test(id,C,trials,known){let stats={n:C.length,branches:0,sat:0,unsat:0,decline:0,referenceNodes:0,reachVisits:0,maxNonrect:0,maxBranching:0,maxSources:0,controls:[]};let degrees=Array(C.length).fill(0);for(let a of C){if(set(a).size!==3)throw Error('noncubic');for(let c of a)degrees[c]++}if(!degrees.every(x=>x===3))throw Error('noncubic');for(let t=0;t<trials;t++){let P=packing(C),K=classify(C,P),Q=known&&known(t),Z,O;if(Q){let b=branchFrom(C,P,Q,K);Z=b.Z;O=b.O;if(!witness(C,P,K,Z,O,Q))throw Error('bad planted branch');if(t%3===2&&Z.length&&K.R.some(v=>!Z.includes(v))){Z=Z.slice();Z[rand(Z.length)]=pick(K.R.filter(v=>!Z.includes(v)),1)[0]}}else{let lo=(C.length-3*P.length)/3;if(lo%1)continue;let hi=Math.min(K.R.length,lo+P.length);if(hi<lo)continue;let q=lo+rand(hi-lo+1);Z=pick(K.R,q);O=pick(P,q-lo)}
let B=prepare(C,P,K,Z,O),ref=reference(C,P,K,Z,O,B),sol=pathSolver(C,P,K,Z,O,B);stats.branches++;stats[ref.sat?'sat':'unsat']++;stats.referenceNodes+=ref.work||0;stats.reachVisits+=sol.work;stats.decline+=Number(sol.answer==='DECLINE');if(sol.answer!=='DECLINE'&&(sol.answer==='SAT')!==ref.sat)throw Error('decision mismatch');let nonrect=0,branch=0;for(let p of P){let as=K.owned.get(p);if(as.length===2&&as[0].i!==as[1].i&&as[0].j!==as[1].j){nonrect++;if(!result.sampleNonrect)result.sampleNonrect={id,C,P,p,as}}}if(B){for(let a of B.rows.values())if(set(a.map(x=>x.j)).size>1)branch++;stats.maxSources=Math.max(stats.maxSources,B.sources.length)}stats.maxNonrect=Math.max(stats.maxNonrect,nonrect);stats.maxBranching=Math.max(stats.maxBranching,branch);if(!ref.sat&&ref.kind==='checked-exact-cover-tree'&&!result.sampleUnsat)result.sampleUnsat={id,C,P,Z,O,proof:ref.proof};if(t<3)stats.controls.push({P,Z,O,reference:ref.sat?'SAT':'UNSAT',terminal:sol.answer,witness:sol.Q||ref.Q||null})}result.families[id]=stats}
for(let n of [6,12,18,24]){let C=prism(n);test('prism-'+n,C,60,t=>t%4===3?null:range(n).filter(i=>i%3===t%3))}
for(let r of [2,3,4]){let C=grid(r);test('grid-'+r,C,18,t=>range(C.length).filter(i=>i%3===(Math.floor(i/24)+t)%2))}
const FIXTURES=[{"n":12,"C":[[0,1,11],[0,1,7],[3,4,10],[2,3,4],[2,3,10],[7,8,9],[5,6,7],[2,6,8],[4,6,10],[5,8,9],[1,9,11],[0,5,11]],"sha256":"6569ca04d1691fed827aed175898aa7ba3d8a192cc29b2e2c73fcee37071f2d1"},{"n":18,"C":[[0,1,4],[1,2,6],[0,3,4],[0,1,2],[7,10,15],[5,7,14],[5,7,8],[5,8,12],[6,8,10],[4,12,17],[6,9,11],[11,13,16],[10,11,13],[12,14,17],[13,15,16],[14,15,16],[3,9,17],[2,3,9]],"sha256":"9cea5cce9422c80c4c32fa38d0b304af864a75f5c1520c6d501684a15a2a4a5e"},{"n":24,"C":[[0,1,23],[0,1,2],[1,2,3],[2,3,4],[0,4,5],[4,5,6],[5,6,7],[6,7,8],[3,8,12],[8,10,20],[9,10,11],[10,11,12],[11,12,13],[9,13,18],[13,14,15],[14,15,16],[15,16,17],[14,16,17],[9,18,19],[17,18,19],[19,20,21],[20,21,22],[21,22,23],[7,22,23]],"sha256":"5c16beca7b343499e520762ce8b2708a79dbbe2374356e878b8fccfcd520d24d"},{"n":30,"C":[[0,1,29],[0,1,2],[3,8,28],[0,2,13],[3,4,5],[4,5,6],[3,5,6],[6,7,8],[7,9,26],[2,9,10],[9,10,11],[10,11,12],[7,11,12],[12,13,14],[13,21,29],[14,15,16],[15,16,17],[15,17,18],[16,17,19],[18,19,20],[19,20,21],[18,20,25],[22,23,26],[22,23,27],[22,24,25],[21,24,25],[8,27,28],[23,26,27],[1,24,29],[4,14,28]],"sha256":"7b141199ad84d7f981b9049ff6b95a141894d2409758b8f9aac049969f1b659a"}];

function globalRef(C){let n=C.length,work=0;function rec(U){work++;if(!U.length)return null;let S=set(U),opts=U.map(c=>({c,A:range(n).filter(v=>C[v].includes(c)&&C[v].every(j=>S.has(j)))}));opts.sort((a,b)=>a.A.length-b.A.length);let {c,A}=opts[0],children=[];for(let v of A){let t=rec(U.filter(j=>!C[v].includes(j)));if(t===null)return null;children.push({v,t})}return {c,children}}
function check(U,t){if(!t||!U.includes(t.c))return false;let S=set(U),A=range(n).filter(v=>C[v].includes(t.c)&&C[v].every(j=>S.has(j)));return A.length===t.children.length&&A.every(v=>{let child=t.children.find(z=>z.v===v);return child&&check(U.filter(j=>!C[v].includes(j)),child.t)})}let proof=rec(range(n));if(!check(range(n),proof))throw Error('global refutation missing');return {work,proof}}
result.nativeUnsat=[];
for(let f of FIXTURES){let ref=globalRef(f.C);result.nativeUnsat.push({...f,reference:ref});test('native-UNSAT-'+f.n,f.C,80,null);}


function stopper(C,P,K,Z) {
 const n=C.length, F=new Set(), row=new Map(), A=new Set();
 for(const z of Z) for(const c of C[z]) {
  if(F.has(c)) return {ans:0,s:0,b:0,w:0};
  F.add(c);
 }
 const o=Z.length-(n-3*P.length)/3;
 if(o<0||o%1) return {ans:0,s:0,b:0,w:0};
 for(const p of P) for(const a of K.owned.get(p)) if(C[a.v].every(c=>!F.has(c))) {
  if(row.has(a.i)) throw Error("functional violation");
  row.set(a.i,a);A.add(p);
 }
 const end=new Set();let w=0;
 for(let c of F) {
  const seen=new Set();
  while(row.has(c)&&!seen.has(c)) {seen.add(c);c=row.get(c).j;w++}
  if(!row.has(c)) end.add(c);
 }
 const S=P.filter(p=>K.owned.get(p).length===1&&A.has(p)&&C[p].filter(c=>!row.has(c)).every(c=>end.has(c)));
 if(2*S.length>3*Z.length)throw Error("endpoint bound");
 if(S.length>16)return {ans:-1,s:S.length,b:0,w};
 let b=0;
 for(let m=0;m<2**S.length;m++) {
  const stop=new Set(S.filter((p,i)=>(m>>i)&1));
  if(stop.size>o)continue;
  b++;
  const queue=[...F], seen=new Set(), used=new Set(), add=[];
  let fail=false;
  for(let k=0;k<queue.length;k++) {
   const c=queue[k],p=K.owner[c];
   if(seen.has(c)){fail=true;break}
   seen.add(c);
   if(p<0||!A.has(p)||stop.has(p))continue;
   const a=row.get(c);
   if(!a||used.has(p)){fail=true;break}
   used.add(p);add.push(a.v);queue.push(a.j);
  }
  if(fail)continue;
  const retain=[],O=[];
  for(const p of P) {
   const cnt=C[p].filter(c=>seen.has(c)).length;
   if(used.has(p)){if(cnt!==1)fail=true;continue}
   if(stop.has(p)){if(cnt!==3)fail=true;else O.push(p)}
   else if(!A.has(p)){if(cnt===0)retain.push(p);else if(cnt===3)O.push(p);else fail=true}
   else {if(cnt!==0)fail=true;else retain.push(p)}
  }
  if(fail||range(n).some(c=>K.owner[c]<0&&!seen.has(c))||O.length!==o)continue;
  const Q=[...Z,...add,...retain];
  if(!witness(C,P,K,Z,O,Q))throw Error("bad witness");
  return {ans:1,s:S.length,b,w,Q,O}
 }
 return {ans:0,s:S.length,b,w}
}
function freeRef(C,P,K,Z){
 const U=new Set(range(C.length));
 for(const z of Z)for(const c of C[z])if(!U.delete(c))return {ans:0,nodes:0};
 const A=[...P,...P.flatMap(p=>K.owned.get(p).map(a=>a.v))];
 let nodes=0;
 const opts=(c,U)=>A.filter(v=>C[v].includes(c)&&C[v].every(j=>U.has(j)));
 function rec(U) {
  if(++nodes>300000)throw Error("reference cap");
  if(!U.size)return {Q:[]};
  const c=[...U].sort((a,b)=>opts(a,U).length-opts(b,U).length)[0],children=[];
  for(const v of opts(c,U)) {
   const t=rec(new Set([...U].filter(j=>!C[v].includes(j))));
   if(t.Q)return {Q:[v,...t.Q]};
   children.push({v,t})
  }
  return {c,children}
 }
 function check(U,t) {
  if(!U.has(t.c))return false;
  const a=opts(t.c,U);
  return a.length===t.children.length&&a.every(v=>{
   const ch=t.children.find(z=>z.v===v);
   return ch&&check(new Set([...U].filter(j=>!C[v].includes(j))),ch.t)
  });
 }
 const t=rec(U);
 if(t.Q) {
  const Q=[...Z,...t.Q],B=branchFrom(C,P,Q,K);
  if(!witness(C,P,K,Z,B.O,Q))throw Error("bad ref witness");
  return {ans:1,nodes,Q}
 }
 if(!check(U,t))throw Error("bad reference tree");
 return {ans:0,nodes,proof:t}
}
function stopTest(id,C,trials,known) {
 const stat={n:C.length,tested:0,sat:0,unsat:0,decline:0,maxS:0,maxQ:0,branches:0,maxBranches:0,walk:0,referenceNodes:0,sNonzero:0,examples:[]},seen=new Set();
 for(let t=0;t<trials;t++) {
  const P=packing(C),K=classify(C,P),Zs=[];
  if(C.length<=18&&K.R.length<=10) {
   for(let m=0;m<2**K.R.length;m++)Zs.push(K.R.filter((v,i)=>(m>>i)&1));
  } else {
   if(known) {
    const Q=known(t),Z=branchFrom(C,P,Q,K).Z;
    Zs.push(Z);
    if(Z.length&&K.R.some(v=>!Z.includes(v))) {
     const a=Z.slice();a[rand(a.length)]=pick(K.R.filter(v=>!Z.includes(v)),1)[0];Zs.push(a)
    }
   }
   const lo=(C.length-3*P.length)/3,hi=Math.min(K.R.length,lo+P.length);
   if(lo<=hi)Zs.push(pick(K.R,lo+rand(hi-lo+1)));
  }
  for(let Z of Zs) {
   Z=Z.slice().sort((a,b)=>a-b);const key=JSON.stringify([P,Z]);if(seen.has(key))continue;seen.add(key);
   const a=stopper(C,P,K,Z),ref=freeRef(C,P,K,Z);
   stat.tested++;stat[ref.ans?"sat":"unsat"]++;stat.referenceNodes+=ref.nodes;
   stat.maxS=Math.max(stat.maxS,a.s);stat.maxQ=Math.max(stat.maxQ,Z.length);stat.maxBranches=Math.max(stat.maxBranches,a.b);
   stat.branches+=a.b;stat.walk+=a.w;stat.sNonzero+=Number(a.s>0);
   if(a.ans===-1)stat.decline++;
   else if(a.ans!==ref.ans)throw Error("stopper mismatch");
   if(a.s>0&&stat.examples.length<2)stat.examples.push({P,Z,a,ref});
  }
 }
 return stat
}
result.stopper={};
for(const n of [6,12,18,24])result.stopper["prism-"+n]=stopTest("prism-"+n,prism(n),16,t=>range(n).filter(i=>i%3===t%3));
for(const r of [2,3,4])result.stopper["grid-"+r]=stopTest("grid-"+r,grid(r),12,t=>range(24*r*r).filter(i=>i%3===(Math.floor(i/24)+t)%2));
for(const f of FIXTURES)result.stopper["native-UNSAT-"+f.n]=stopTest("native-UNSAT-"+f.n,f.C,16,null);

return result;
}
if(typeof module!=='undefined')module.exports=audit;
if(typeof require!=='undefined'&&require.main===module)console.log(JSON.stringify(audit(),null,2));