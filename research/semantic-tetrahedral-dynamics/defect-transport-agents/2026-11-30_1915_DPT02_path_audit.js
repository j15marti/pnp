// DPT02 square-path phase compiler audit. Node.js, no dependencies.
const FIXTURES=[{"n":12,"C":[[0,1,11],[0,1,7],[3,4,10],[2,3,4],[2,3,10],[7,8,9],[5,6,7],[2,6,8],[4,6,10],[5,8,9],[1,9,11],[0,5,11]],"sha256":"6569ca04d1691fed827aed175898aa7ba3d8a192cc29b2e2c73fcee37071f2d1"},{"n":18,"C":[[0,1,4],[1,2,6],[0,3,4],[0,1,2],[7,10,15],[5,7,14],[5,7,8],[5,8,12],[6,8,10],[4,12,17],[6,9,11],[11,13,16],[10,11,13],[12,14,17],[13,15,16],[14,15,16],[3,9,17],[2,3,9]],"sha256":"9cea5cce9422c80c4c32fa38d0b304af864a75f5c1520c6d501684a15a2a4a5e"},{"n":24,"C":[[0,1,23],[0,1,2],[1,2,3],[2,3,4],[0,4,5],[4,5,6],[5,6,7],[6,7,8],[3,8,12],[8,10,20],[9,10,11],[10,11,12],[11,12,13],[9,13,18],[13,14,15],[14,15,16],[15,16,17],[14,16,17],[9,18,19],[17,18,19],[19,20,21],[20,21,22],[21,22,23],[7,22,23]],"sha256":"5c16beca7b343499e520762ce8b2708a79dbbe2374356e878b8fccfcd520d24d"},{"n":30,"C":[[0,1,29],[0,1,2],[3,8,28],[0,2,13],[3,4,5],[4,5,6],[3,5,6],[6,7,8],[7,9,26],[2,9,10],[9,10,11],[10,11,12],[7,11,12],[12,13,14],[13,21,29],[14,15,16],[15,16,17],[15,17,18],[16,17,19],[18,19,20],[19,20,21],[18,20,25],[22,23,26],[22,23,27],[22,24,25],[21,24,25],[8,27,28],[23,26,27],[1,24,29],[4,14,28]],"sha256":"7b141199ad84d7f981b9049ff6b95a141894d2409758b8f9aac049969f1b659a"}];
function audit(FIXTURES){
 const R=n=>Array.from({length:n},(_,i)=>i),assert=(x,msg)=>{if(!x)throw Error(msg)},sum=a=>a.reduce((a,b)=>a+b,0),uniq=a=>[...new Set(a)];
 function prism(n){return R(n).map(i=>[(i+n-1)%n,i,(i+1)%n].sort((a,b)=>a-b))}
 function grid(r){let C=R(24*r*r).map(i=>prism(24)[i%24].map(j=>j+24*Math.floor(i/24)));function swap(a,i,b,j){let x=24*a+i,y=24*b+j,u=24*a+(i+1)%24,v=24*b+(j+1)%24;C[x]=C[x].map(c=>c===u?v:c).sort((a,b)=>a-b);C[y]=C[y].map(c=>c===v?u:c).sort((a,b)=>a-b)}for(let i=0;i<r;i++)for(let j=0;j<r;j++){let k=i*r+j;if(i+1<r)swap(k,14,k+r,2);if(j+1<r)swap(k,8,k+1,20)}return C}
 function verify(C,x){let s=Array(C.length).fill(0);for(let v of R(C.length))for(let c of C[v])s[c]+=x[v];return s.every(y=>y===1)}
 function allReference(C){let n=C.length,inc=R(n).map(c=>R(n).filter(v=>C[v].includes(c))),nodes=0;
  function rec(U){assert(++nodes<500000,"reference cap");if(!U.size)return {leaf:true,count:1};let opts=c=>inc[c].filter(v=>C[v].every(d=>U.has(d))),c=[...U].reduce((a,b)=>opts(a).length<=opts(b).length?a:b),children=opts(c).map(v=>[v,rec(new Set([...U].filter(d=>!C[v].includes(d))))]);return {c,children,count:sum(children.map(a=>a[1].count))}}
  function check(U,t){if(t.leaf)return U.size===0&&t.count===1;let opts=inc[t.c].filter(v=>C[v].every(d=>U.has(d)));return U.has(t.c)&&opts.length===t.children.length&&opts.every(v=>{let b=t.children.find(a=>a[0]===v);return b&&check(new Set([...U].filter(d=>!C[v].includes(d))),b[1])})&&t.count===sum(t.children.map(a=>a[1].count))}
  let U=new Set(R(n)),t=rec(U);assert(check(U,t),"bad exact count certificate");return {count:t.count,nodes}
 }
 function compile(C){
  let n=C.length,inc=R(n).map(c=>R(n).filter(v=>C[v].includes(c))),H=R(n).map(v=>R(n).filter(w=>v!==w&&C[v].filter(c=>C[w].includes(c)).length===2));
  assert(inc.every(a=>a.length===3)&&C.every(a=>uniq(a).length===3),"cubic");
  assert(H.every(a=>a.length<=3),"double degree");let forced=R(n).filter(v=>H[v].length===3),F=new Set(forced),seen=new Set(F),groups=[],usedClauses=new Set(),localAudits=0,chords=0,maxPath=0,ex=[];
  const hs=v=>H[v].filter(w=>!F.has(w));
  for(let v of forced)groups.push({type:"forced",vs:[v],states:[[1]],clauses:[],ports:[]});
  for(let v of R(n))if(!seen.has(v)){
   let comp=[v];seen.add(v);for(let i=0;i<comp.length;i++)for(let w of hs(comp[i]))if(!seen.has(w)){seen.add(w);comp.push(w)}
   let k=comp.length,ends=comp.filter(w=>hs(w).length<=1),type=k===1?"singleton":ends.length?"path":k===3?"triangle":"cycle",vs=comp.slice(),clauses=[],phases=[],pred=[];
   if(type==="singleton"){groups.push({type,vs,clauses,ports:[],states:[[0],[1]]});continue}
   if(type==="path"){
    vs=[ends[0]];while(vs.length<k){let next=hs(vs.at(-1)).find(w=>!vs.includes(w));assert(next!==undefined,"path order");vs.push(next)}
    let common=(a,b)=>C[a].filter(c=>C[b].includes(c)),mid=[];
    for(let i=1;i<k-1;i++){let a=common(vs[i-1],vs[i]).filter(c=>C[vs[i+1]].includes(c));assert(a.length===1,"unique triple clause");mid.push(a[0])}
    if(k===2)clauses=common(vs[0],vs[1]);else{
     let a=common(vs[0],vs[1]).filter(c=>c!==mid[0]),b=common(vs[k-2],vs[k-1]).filter(c=>c!==mid.at(-1));assert(a.length===1&&b.length===1,"end pair");clauses=[a[0],...mid,b[0]]}
    assert(uniq(clauses).length===k,"distinct chain clauses");phases=R(3).map(t=>R(k).map(i=>Number(i%3===t)));maxPath=Math.max(maxPath,k)
   }else if(type==="triangle"){clauses=uniq(vs.flatMap(v=>C[v]));assert(clauses.length===4,"triangle clauses");phases=R(3).map(t=>R(3).map(i=>Number(i===t)))}
   else{
    vs=[v,hs(v)[0]];while(vs.length<k){let next=hs(vs.at(-1)).find(w=>!vs.includes(w));assert(next!==undefined,"cycle order");vs.push(next)}
    assert(k>=5&&hs(vs.at(-1)).includes(vs[0]),"cycle closure");clauses=R(k).map(i=>{let q=C[vs[i]].filter(c=>C[vs[(i+k-1)%k]].includes(c)&&C[vs[(i+1)%k]].includes(c));assert(q.length===1,"cycle triple");return q[0]});assert(uniq(clauses).length===k,"cycle clauses");phases=k%3===0?R(3).map(t=>R(k).map(i=>Number(i%3===t))):[]
   }
   for(let c of clauses){assert(!usedClauses.has(c),"overlapping region clauses");usedClauses.add(c)}
   let V=new Set(vs),CS=new Set(clauses),ports=[];
   for(let w of vs)for(let c of C[w])if(!CS.has(c))ports.push({kind:"out",v:w,c});
   for(let c of clauses)for(let w of inc[c])if(!V.has(w))ports.push({kind:"in",v:w,c});
   assert(type==="path"?ports.length<=4:type==="triangle"?ports.length===3:ports.length===0,"boundary cap");
   if(type==="path")chords+=(4-ports.length)/2;
   function signature(x){
    let values=new Map(vs.map((v,i)=>[v,x[i]])),req=new Map();
    for(let c of clauses){let inside=inc[c].filter(v=>V.has(v)),outside=inc[c].filter(v=>!V.has(v)),s=sum(inside.map(v=>values.get(v)));assert(outside.length<=1,"included clause not pair");if(!outside.length){if(s!==1)return null}else{if(s>1)return null;req.set(c,1-s)}}
    return ports.map(p=>p.kind==="out"?values.get(p.v):req.get(p.c)).join("")
   }
   let states=phases.filter(x=>signature(x)!==null),mask=uniq(states.map(signature)).sort();
   if(k<=12){let brute=[];for(let b=0;b<2**k;b++){let x=R(k).map(i=>(b>>i)&1);if(signature(x)!==null)brute.push(x.join(""))}assert(JSON.stringify(brute.sort())===JSON.stringify(states.map(x=>x.join("")).sort()),"local phase mismatch");localAudits++}
   if(type==="path"&&k%3===0){let S=new Set(mask);for(let a of mask)for(let b of mask)for(let c of mask){let maj=R(a.length).map(i=>Number(+a[i]+ +b[i]+ +c[i]>=2)).join("");assert(S.has(maj),"mod3-zero path not bijunctive")}}
   groups.push({type,vs,clauses,ports,states,mask});
   if(type==="path"&&ex.length<2)ex.push({vs,clauses,ports,mask})
  }
  assert(sum(groups.map(g=>g.vs.length))===n,"partition");
  return {groups,forced,localAudits,chords,maxPath,examples:ex}
 }
 function quotient(C,K,all=true){
  let n=C.length,G=K.groups,owner=Array(n),idx=Array(n);G.forEach((g,j)=>g.vs.forEach((v,i)=>{owner[v]=j;idx[v]=i}));let constraints=R(n).map(c=>{let vars=R(n).filter(v=>C[v].includes(c));return uniq(vars.map(v=>owner[v])).map(g=>({g,ix:vars.filter(v=>owner[v]===g).map(v=>idx[v])}))});let nodes=0,first=null,decline=false;
  function rec(D){if(++nodes>100000){decline=true;return 0}D=D.map(a=>a.slice());let change=true;while(change){change=false;for(let C of constraints){let poss=C.map(({g,ix})=>D[g].map(s=>sum(ix.map(i=>G[g].states[s][i]))));for(let j=0;j<C.length;j++){let g=C[j].g,rest=new Set([0]);for(let t=0;t<C.length;t++)if(t!==j)rest=new Set([...rest].flatMap(a=>poss[t].map(b=>a+b)));let keep=D[g].filter((s,i)=>rest.has(1-poss[j][i]));if(!keep.length)return 0;if(keep.length<D[g].length){D[g]=keep;change=true;break}}}}
   if(D.some(a=>!a.length))return 0;let g=R(G.length).filter(g=>D[g].length>1).sort((a,b)=>D[a].length-D[b].length)[0];if(g===undefined){let x=R(n).map(v=>G[owner[v]].states[D[owner[v]][0]][idx[v]]);assert(verify(C,x),"quotient lift");if(!first)first=x;return 1}
   let count=0;for(let s of D[g]){let E=D.slice();E[g]=[s];count+=rec(E);if(decline||(!all&&count))break}return count
  }
  let count=rec(G.map(g=>R(g.states.length)));return {count,nodes,decline,witness:first?R(n).filter(i=>first[i]):null}
 }
 let result={families:{},abstractMasks:[],abstractChecks:0};
 // Independent open-chart audit: enumerate every internal binary word up to length 14.
 for(let k=2;k<=14;k++){let got=new Set();for(let b=0;b<2**k;b++){let x=R(k).map(i=>(b>>i)&1);if(R(k-2).some(i=>x[i]+x[i+1]+x[i+2]!==1))continue;let u=1-x[0]-x[1],v=1-x[k-2]-x[k-1];if(u<0||v<0)continue;got.add([u,1-x[0],1-x[k-1],v].join(""))}let expected=new Set(R(3).map(t=>[Number(2===t),1-Number(t===0),1-Number((k-1)%3===t),Number((k+0)%3===t)].join("")));assert(JSON.stringify([...got].sort())===JSON.stringify([...expected].sort()),"abstract phase chart");result.abstractChecks++;if(k<=4)result.abstractMasks.push({k,oriented:[...got].sort()})}
 function test(id,C,small){let K=compile(C),Q=quotient(C,K,small),stats={n:C.length,groups:K.groups.length,forced:K.forced,localAudits:K.localAudits,chords:K.chords,maxPath:K.maxPath,pathCount:K.groups.filter(g=>g.type==="path").length,pathVariables:sum(K.groups.filter(g=>g.type==="path").map(g=>g.vs.length)),bijunctivePaths:K.groups.filter(g=>g.type==="path"&&g.vs.length%3===0).length,triangles:K.groups.filter(g=>g.type==="triangle").length,cycles:K.groups.filter(g=>g.type==="cycle").length,singletons:K.groups.filter(g=>g.type==="singleton").length,examples:K.examples,quotient:Q};if(small){assert(!Q.decline,"small quotient decline");let ref=allReference(C);assert(ref.count===Q.count,"source count mismatch");stats.reference=ref}result.families[id]=stats}
 for(let n of [6,12,18,24])test("prism-"+n,prism(n),true);for(let r of [2,3,4])test("grid-"+r,grid(r),false);for(let f of FIXTURES)test("native-UNSAT-"+f.n,f.C,true);
 return result
}
console.log(JSON.stringify(audit(FIXTURES),null,2));
