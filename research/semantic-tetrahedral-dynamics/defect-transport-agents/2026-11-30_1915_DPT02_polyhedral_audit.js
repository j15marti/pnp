// DPT02 exact integer polyhedral projection audit. Node.js, no dependencies.
const FIXTURES=[{"n":12,"C":[[0,1,11],[0,1,7],[3,4,10],[2,3,4],[2,3,10],[7,8,9],[5,6,7],[2,6,8],[4,6,10],[5,8,9],[1,9,11],[0,5,11]],"sha256":"6569ca04d1691fed827aed175898aa7ba3d8a192cc29b2e2c73fcee37071f2d1"},{"n":18,"C":[[0,1,4],[1,2,6],[0,3,4],[0,1,2],[7,10,15],[5,7,14],[5,7,8],[5,8,12],[6,8,10],[4,12,17],[6,9,11],[11,13,16],[10,11,13],[12,14,17],[13,15,16],[14,15,16],[3,9,17],[2,3,9]],"sha256":"9cea5cce9422c80c4c32fa38d0b304af864a75f5c1520c6d501684a15a2a4a5e"},{"n":24,"C":[[0,1,23],[0,1,2],[1,2,3],[2,3,4],[0,4,5],[4,5,6],[5,6,7],[6,7,8],[3,8,12],[8,10,20],[9,10,11],[10,11,12],[11,12,13],[9,13,18],[13,14,15],[14,15,16],[15,16,17],[14,16,17],[9,18,19],[17,18,19],[19,20,21],[20,21,22],[21,22,23],[7,22,23]],"sha256":"5c16beca7b343499e520762ce8b2708a79dbbe2374356e878b8fccfcd520d24d"},{"n":30,"C":[[0,1,29],[0,1,2],[3,8,28],[0,2,13],[3,4,5],[4,5,6],[3,5,6],[6,7,8],[7,9,26],[2,9,10],[9,10,11],[10,11,12],[7,11,12],[12,13,14],[13,21,29],[14,15,16],[15,16,17],[15,17,18],[16,17,19],[18,19,20],[19,20,21],[18,20,25],[22,23,26],[22,23,27],[22,24,25],[21,24,25],[8,27,28],[23,26,27],[1,24,29],[4,14,28]],"sha256":"7b141199ad84d7f981b9049ff6b95a141894d2409758b8f9aac049969f1b659a"}];
function audit(FIXTURES){
 const R=n=>Array.from({length:n},(_,i)=>i),assert=(x,msg)=>{if(!x)throw Error(msg)},sum=a=>a.reduce((a,b)=>a+b,0);
 let seed=0x8211adef;function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}
 function prism(n){return R(n).map(i=>[(i+n-1)%n,i,(i+1)%n].sort((a,b)=>a-b))}
 function grid(r){let C=R(24*r*r).map(i=>prism(24)[i%24].map(j=>j+24*Math.floor(i/24)));function swap(a,i,b,j){let x=24*a+i,y=24*b+j,u=24*a+(i+1)%24,v=24*b+(j+1)%24;C[x]=C[x].map(c=>c===u?v:c).sort((a,b)=>a-b);C[y]=C[y].map(c=>c===v?u:c).sort((a,b)=>a-b)}for(let i=0;i<r;i++)for(let j=0;j<r;j++){let k=i*r+j;if(i+1<r)swap(k,14,k+r,2);if(j+1<r)swap(k,8,k+1,20)}return C}
 function pack(C){let order=R(C.length),used=new Set(),P=[];for(let i=order.length-1;i>0;i--){let j=rand(i+1);[order[i],order[j]]=[order[j],order[i]]}for(let v of order)if(C[v].every(c=>!used.has(c))){P.push(v);C[v].forEach(c=>used.add(c))}return P.sort((a,b)=>a-b)}
 function verify(C,x,scale=1){let s=Array(C.length).fill(0);for(let v of R(C.length)){if(x[v]<0||x[v]>scale)return false;for(let c of C[v])s[c]+=x[v]}return s.every(y=>y===scale)}
 function compile(C,P){
  const n=C.length,owner=Array(n).fill(-1),owned=new Map(P.map(p=>[p,[]])),rain=[],nodes=[],arr=R(n).map(()=>[]),ps=new Set(P);
  for(let p of P)for(let c of C[p]){assert(owner[c]<0,"packing");owner[c]=p}
  for(let v of R(n))if(!ps.has(v)){let counts=new Map();for(let c of C[v])if(owner[c]>=0)counts.set(owner[c],(counts.get(owner[c])||0)+1);let a=[...counts].find(x=>x[1]>=2);if(!a){rain.push(v);C[v].forEach(c=>arr[c].push(v));continue}let [p,k]=a;assert(k===2,"duplicate");let m=C[p].find(c=>!C[v].includes(c)),dest=C[v].find(c=>owner[c]!==p);assert(!owned.get(p).some(d=>d.m===m),"nonfunctional");owned.get(p).push({v,p,m,dest})}
  const group=Array(n).fill(-1);let forced=0;
  for(let p of P){let a=owned.get(p);assert(a.length<=3,"owner degree");if(a.length===3){forced++;continue}for(let d of a){let idx=nodes.length;let other=C[p].filter(c=>c!==d.m);nodes.push({...d,other:a.length===1?other:[],next:-1});for(let c of a.length===1?C[p]:[d.m])group[c]=idx;arr[d.dest].push(d.v)}}
  for(let d of nodes)d.next=group[d.dest];let indeg=Array(nodes.length).fill(0);for(let d of nodes)if(d.next>=0)indeg[d.next]++;
  const r=rain.length,L=1+r+nodes.length,zero=()=>Array(L).fill(0),unit=(j)=>{let a=zero();a[j]=1;return a},one=unit(0),add=(a,b,k=1)=>a.map((v,i)=>v+k*b[i]),neg=a=>a.map(x=>-x),X=Array(n).fill(null);
  for(let i=0;i<r;i++)X[rain[i]]=unit(i+1);for(let p of P)if(owned.get(p).length===3)for(let a of owned.get(p))X[a.v]=zero();
  const A=c=>arr[c].reduce((s,v)=>{assert(X[v]!==null,"unknown arrival");return add(s,X[v])},zero());
  function setNode(i,other){let d=nodes[i];X[d.v]=d.other.length?add(A(d.m),A(other??d.other[0]),-1):A(d.m)}
  let queue=R(nodes.length).filter(i=>indeg[i]===0);for(let j=0;j<queue.length;j++){let i=queue[j];setNode(i);let k=nodes[i].next;if(k>=0&&!--indeg[k])queue.push(k)}
  let seen=new Set(queue),pivots=[],extra=[],reset=0,cycles=0;
  for(let j of R(nodes.length))if(!seen.has(j)){let cyc=[],k=j;do{cyc.push(k);seen.add(k);k=nodes[k].next}while(k!==j);cycles++;let br=cyc.findIndex((i,t)=>nodes[i].other.includes(nodes[cyc[(t+cyc.length-1)%cyc.length]].dest));
   if(br>=0){reset++;cyc=cyc.slice(br).concat(cyc.slice(0,br));let prev=nodes[cyc[cyc.length-1]].dest;setNode(cyc[0],nodes[cyc[0]].other.find(c=>c!==prev));for(let i of cyc.slice(1))setNode(i)}
   else{let q=1+r+pivots.length;pivots.push(q);let last=nodes[cyc[cyc.length-1]].v;X[last]=unit(q);for(let i of cyc)setNode(i);extra.push(add(X[last],unit(q),-1))}
  }
  for(let p of P){let a=owned.get(p);if(a.length===3)X[p]=one.slice();else if(a.length===2)X[p]=add(add(one,X[a[0].v],-1),X[a[1].v],-1);else if(a.length===1)X[p]=add(one,A(a[0].m),-1);else X[p]=add(one,A(C[p][0]),-1)}
  assert(X.every(x=>x!==null),"missing forms");
  let eq=extra.slice(),ineq=[];
  for(let c of R(n)){let a=neg(one);for(let v of R(n))if(C[v].includes(c))a=add(a,X[v]);eq.push(a)}
  for(let v of R(n)){ineq.push(neg(X[v]));if(!ps.has(v)||owned.get(v).length!==2)ineq.push(add(X[v],one,-1))}
  for(let p of pivots){ineq.push(neg(unit(p)));ineq.push(add(unit(p),one,-1))}
  const low=new Map(pivots.map(p=>[p,[]])),up=[],short=a=>a.slice(0,r+1);let project=[];
  for(let a of eq){assert(pivots.every(p=>a[p]===0),"pivot equation");project.push(short(a),short(neg(a)))}
  for(let a of ineq){let pos=pivots.filter(p=>a[p]!==0);if(!pos.length){project.push(short(a));continue}let minus=pos.filter(p=>a[p]<0);
   if(minus.length){assert(pos.length===1&&a[minus[0]]===-1,"lower shape");low.get(minus[0]).push(short(a))}
   else{assert(pos.length<=2&&pos.every(p=>a[p]<=2),"upper shape");up.push([short(a),pos.map(p=>[p,a[p]])])}
  }
  for(let [a,pos] of up){let rows=[a];for(let [p,k] of pos)rows=rows.flatMap(b=>low.get(p).map(c=>add(b,c,k)));project.push(...rows)}
  let keys=new Set();project=project.filter(a=>{let k=a.join(",");if(keys.has(k))return false;keys.add(k);return true});
  function lift(z,scale=1){const val=a=>a[0]*scale+sum(z.map((x,i)=>x*a[i+1]));let bad=project.findIndex(a=>val(a)>0);if(bad>=0)return {ok:false,bad};let t=Array(L).fill(0);t[0]=scale;for(let i=0;i<r;i++)t[i+1]=z[i];for(let p of pivots)t[p]=Math.max(...low.get(p).map(val));let x=X.map(a=>sum(a.map((v,i)=>v*t[i])));assert(verify(C,x,scale),"bad lifted real/integer witness");assert(rain.every((v,i)=>x[v]===z[i]),"bad rainbow lift");return {ok:true,x}}
  let maxcoef=0;for(let a of project)for(let v of a)maxcoef=Math.max(maxcoef,Math.abs(v));
  return {rain,forced,cycles,reset,pivots:pivots.length,project,lift,maxcoef}
 }
 function ref(C,rain,z){
  const n=C.length,rs=new Set(rain),U=new Set(R(n)),Z=rain.filter((v,i)=>z[i]);let nodes=0;
  for(let v of Z)for(let c of C[v])if(!U.delete(c))return {ok:false,nodes};
  const A=R(n).filter(v=>!rs.has(v)),opts=(c,U)=>A.filter(v=>C[v].includes(c)&&C[v].every(d=>U.has(d)));
  function rec(U){assert(++nodes<500000,"reference cap");if(!U.size)return {Q:[]};let c=[...U].reduce((a,b)=>opts(a,U).length<=opts(b,U).length?a:b),children=[];for(let v of opts(c,U)){let t=rec(new Set([...U].filter(d=>!C[v].includes(d))));if(t.Q)return {Q:[v,...t.Q]};children.push([v,t])}return {c,children}}
  function check(U,t){let a=opts(t.c,U);return U.has(t.c)&&a.length===t.children.length&&a.every(v=>{let s=t.children.find(a=>a[0]===v);return s&&check(new Set([...U].filter(d=>!C[v].includes(d))),s[1])})}
  let t=rec(U);if(t.Q){let x=R(n).map(v=>Number(Z.includes(v)||t.Q.includes(v)));assert(verify(C,x),"reference lift");return {ok:true,x,nodes}}assert(check(U,t),"bad UNSAT tree");return {ok:false,nodes}
 }
 const results={seed:"0x8211adef",families:{},maskAudit:{all:0,rect:0,nonrect:0,functional:0,functionalRect:0}};
 for(let m=0;m<512;m++){let E=R(9).filter(i=>(m>>i)&1).map(i=>[Math.floor(i/3),3+i%3]),I=new Set(E.map(e=>e[0])),J=new Set(E.map(e=>e[1])),rect=E.length===I.size*J.size,S=new Set([0,...E.map(([i,j])=>(1<<i)|(1<<j))]);let ok=true;for(let x of S)for(let y of S)for(let e of R(6).filter(i=>((x^y)>>i)&1))if(!R(6).some(f=>f!==e&&((x^y)>>f&1)&&S.has(x^(1<<e)^(1<<f))))ok=false;assert(rect===ok,"mask exchange mismatch");results.maskAudit.all++;results.maskAudit[rect?"rect":"nonrect"]++;if(I.size===E.length){results.maskAudit.functional++;results.maskAudit.functionalRect+=Number(rect)}}
 function test(id,C,tries,known){
  let S={n:C.length,packings:0,comparisons:0,sat:0,unsat:0,referenceNodes:0,fractionalLiftChecks:0,maxRows:0,maxCoef:0,maxRain:0,maxPivots:0,cycles:0,resetCycles:0,forcedOwners:0,example:null};
  for(let t=0;t<tries;t++){
   let P=pack(C),K=compile(C,P),r=K.rain.length;S.packings++;S.maxRows=Math.max(S.maxRows,K.project.length);S.maxCoef=Math.max(S.maxCoef,K.maxcoef);S.maxRain=Math.max(S.maxRain,r);S.maxPivots=Math.max(S.maxPivots,K.pivots);S.cycles+=K.cycles;S.resetCycles+=K.reset;S.forcedOwners+=K.forced;
   let words=[];if(r<=9&&C.length<=30){for(let b=0;b<2**r;b++)words.push(R(r).map(i=>(b>>i)&1))}else{for(let j=0;j<16;j++)words.push(R(r).map(()=>rand(2)));if(known)for(let j=0;j<3;j++){let x=known(j);assert(verify(C,x),"known fixture");let z=K.rain.map(v=>x[v]);words.push(z);if(r){let b=z.slice();b[rand(r)]^=1;words.push(b)}}}
   let seen=new Set(),positive=[];for(let z of words){let key=z.join("");if(seen.has(key))continue;seen.add(key);let got=K.lift(z),expected=ref(C,K.rain,z);assert(got.ok===expected.ok,"discrepancy "+id+" "+JSON.stringify({P,z}));S.comparisons++;S.referenceNodes+=expected.nodes;S[got.ok?"sat":"unsat"]++;if(got.ok)positive.push(z);if(!got.ok&&!S.example)S.example={P,rain:K.rain,z,violatedInequality:K.project[got.bad]}}
   for(let j=0;j+1<positive.length&&j<8;j++){let z=positive[j].map((x,i)=>x+positive[j+1][i]);assert(K.lift(z,2).ok,"convex combination lost");S.fractionalLiftChecks++}
   if(known){let a=known(0),b=known(1);let z=K.rain.map(v=>a[v]+2*b[v]);assert(K.lift(z,3).ok,"known rational convex combination lost");S.fractionalLiftChecks++}
  }results.families[id]=S
 }
 for(let n of [6,12,18,24])test("prism-"+n,prism(n),10,j=>R(n).map(i=>Number(i%3===j)));
 for(let r of [2,3,4])test("grid-"+r,grid(r),5,j=>R(24*r*r).map(i=>Number(i%3===(Math.floor(i/24)+j)%2)));
 for(let f of FIXTURES)test("native-UNSAT-"+f.n,f.C,7,null);
 results.localThreeOwner={p:0,d:[0.5,0.5,0.5],localSums:[1,1,1],externalOutputs:[0.5,0.5,0.5],note:"local fractional mask only; no claim of feasible full cube"};
 return results
}
console.log(JSON.stringify(audit(FIXTURES),null,2));
