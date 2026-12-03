'use strict';
function checker(){
  const assert=(x,s)=>{if(!x)throw Error(s)}
  let seed=20261203,rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}
  const bit=i=>1n<<BigInt(i),par=x=>{let p=0;while(x){x&=x-1n;p^=1}return p}
  const xorRank=xs=>{let b=[];for(let x of xs){for(let y of b)if((x^y)<x)x^=y;if(x){b.push(x);b.sort((a,c)=>a>c?-1:1)}}return b.length}
  const span=xs=>{let a=new Set([0n]);for(let x of xs)for(let y of [...a])a.add(x^y);return a}
  const coords=(bs,x)=>{let a=new Map();for(let i=0;i<bs.length;i++){let y=bs[i],c=bit(i);while(y){let j=y.toString(2).length-1;if(!a.has(j)){a.set(j,[y,c]);break}let [v,w]=a.get(j);y^=v;c^=w}assert(y!==0n,"basis dependence")}let c=0n;while(x){let j=x.toString(2).length-1;assert(a.has(j),"outside basis");let [v,w]=a.get(j);x^=v;c^=w}return c}
  function project(cols,rhs,kernel){
    let pivot=kernel?bit(kernel.toString(2).length-1):0n
    let p=x=>kernel&&(x&pivot)?x^kernel:x
    let q=[...new Set(cols.map(p).filter(x=>x!==0n))]
    if(xorRank(q)!==q.length)return null
    let bs=kernel?[...q,kernel]:q
    return {cols:cols.map(x=>coords(bs,x)),rhs:coords(bs,rhs),core:q.length,kernel}
  }
  function discover(cols,rhs){
    let a=project(cols,rhs,0n);if(a)return a
    let s=new Set(cols.filter(x=>x!==0n))
    for(let x of cols)for(let y of cols)if(x!==y)s.add(x^y)
    for(let x of s){a=project(cols,rhs,x);if(a)return a}
    return null
  }
  function build(F,n){
    let g=n,edges=[],tri=[],adj=Array.from({length:n+1+F.length},()=>[])
    function triangle(lits){let m=0n;for(let i=0;i<3;i++){let [a,sa]=lits[i],[b,sb]=lits[(i+1)%3],e=edges.length;edges.push([a,b,1^sa^sb]);m|=bit(e)}tri.push(m)}
    for(let i=0;i<F.length;i++){let [a,b,c]=F[i],u=n+1+i;triangle([a,b,[u,0]]);triangle([[u,1],c,[g,0]])}
    let parent=adj.map((_,i)=>i),root=x=>{while(parent[x]!==x)x=parent[x];return x},cycles=[]
    edges.forEach(([a,b],i)=>{let x=root(a),y=root(b);if(x!==y){parent[x]=y;adj[a].push([b,i]);adj[b].push([a,i])}else{let q=[[a,-1,0n]];for(let j=0;j<q.length;j++){let [v,p,path]=q[j];if(v===b){cycles.push(path|bit(i));break}for(let [w,e] of adj[v])if(w!==p)q.push([w,v,path|bit(e)])}}})
    let basis=[...tri],extra=[];for(let row of cycles)if(xorRank([...basis,row])>basis.length){basis.push(row);extra.push(row)}
    let sign=0n;edges.forEach((e,i)=>{if(e[2])sign|=bit(i)})
    let cols=edges.map((_,i)=>extra.reduce((v,row,j)=>v|((row&bit(i))?bit(j):0n),0n))
    let rhs=extra.reduce((v,row,j)=>v|(par(row&sign)?bit(j):0n),0n)
    return {edges,tri,basis,cols,rhs,sign,g}
  }
  function makeGadget(P,triCount){
    let adj=[], links=[], groups=Array.from({length:triCount+P.core},()=>[]),pool=[]
    const v=()=>{adj.push(new Set());return adj.length-1}
    const edge=(a,b)=>{adj[a].add(b);adj[b].add(a)}
    const clique=xs=>{for(let a of xs)for(let b of xs)if(a<b)edge(a,b)}
    P.cols.forEach((c,i)=>{let a=v(),b=v();groups[Math.floor(i/3)].push(a);let x=c&((1n<<BigInt(P.core))-1n);if(x)groups[triCount+x.toString(2).length-1].push(b);else pool.push(b);edge(a,b);links.push([a,b])})
    const specs=[]
    for(let i=0;i<groups.length;i++){let ports=groups[i];if(i<triCount){let d=Array.from({length:ports.length-1},v);for(let a of ports)for(let b of d)edge(a,b);specs.push({ports,d,one:true})}else{let need=Number((P.rhs>>BigInt(i-triCount))&1n),d=(ports.length-need)&1?[v()]:[];clique([...ports,...d]);specs.push({ports,d,one:false})}}
    let p=(triCount+par(P.rhs&((1n<<BigInt(P.core))-1n)))&1,d=(pool.length-p)&1?[v()]:[];clique([...pool,...d]);specs.push({ports:pool,d,one:false})
    return {adj,links,specs}
  }
  function witness(G,chosen){
    let mate=Array(G.adj.length).fill(-1)
    function pair(a,b){assert(a!==b&&mate[a]<0&&mate[b]<0&&G.adj[a].has(b),"bad match");mate[a]=b;mate[b]=a}
    G.links.forEach(([a,b],i)=>{if(chosen.includes(i))pair(a,b)})
    for(let {ports,d,one} of G.specs){let free=ports.filter(a=>mate[a]<0);if(one){assert(free.length===d.length,"exact one");free.forEach((a,i)=>pair(a,d[i]))}else{free.push(...d);assert(free.length%2===0,"parity");for(let i=0;i<free.length;i+=2)pair(free[i],free[i+1])}}
    assert(mate.every(x=>x>=0),"unmatched");return mate
  }
  let stats={native:0,admitted0:0,admitted1:0,rejected:0,assignmentChecks:0,gadgetWitnesses:0,relaxedSelections:0,wrongParitySelections:0,abstractMatrices:0,rankOneComponentChecks:0}
  for(let rep=0;rep<240;rep++){
    let n=3+rand(4),m=1+rand(4),F=[]
    for(let j=0;j<m;j++){let v=[];while(v.length<3){let x=rand(n);if(!v.includes(x))v.push(x)}F.push(v.map(x=>[x,rand(2)]))}
    let D=build(F,n),P=discover(D.cols,D.rhs);stats.native++
    if(!P){stats.rejected++;continue}
    P.kernel?stats.admitted1++:stats.admitted0++
    let G=makeGadget(P,D.tri.length),sat=false,fromMatch=false
    for(let x=0;x<(1<<n);x++){let ok=F.every(C=>C.some(([v,s])=>(((x>>v)&1)^s)===0));sat ||=ok;stats.assignmentChecks++}
    function rec(i,chosen,syn,orig){
      if(i===D.tri.length){
        let coreMask=(1n<<BigInt(P.core))-1n;if((syn&coreMask)!==(P.rhs&coreMask))return
        stats.relaxedSelections++;let mat=witness(G,chosen);stats.gadgetWitnesses++
        assert(G.links.every(([a,b],i)=>(mat[a]===b)===chosen.includes(i)),"extract")
        if(syn!==P.rhs){stats.wrongParitySelections++;assert(orig!==D.rhs,"bad parity");return}
        assert(orig===D.rhs,"reconciliation");let x=Array(n+1+F.length).fill(-1);x[D.g]=1;for(let root of [D.g,...x.keys()]){if(x[root]<0)x[root]=0;let todo=[root];for(let k=0;k<todo.length;k++){let v=todo[k];for(let e=0;e<D.edges.length;e++){let [a,b,p]=D.edges[e];if(a!==v&&b!==v)continue;let w=a===v?b:a, val=x[v]^p^Number(chosen.includes(e));if(x[w]<0){x[w]=val;todo.push(w)}else assert(x[w]===val,"cycle lift")}}}assert(F.every(C=>C.some(([v,s])=>(x[v]^s)===0)),"source lift");fromMatch=true;return
      }
      for(let j=0;j<3;j++){let e=3*i+j;rec(i+1,[...chosen,e],syn^P.cols[e],orig^D.cols[e])}
    }
    rec(0,[],0n,0n);assert(sat===fromMatch,"SAT mismatch")
  }
  for(let rep=0;rep<300;rep++){let d=1+rand(5),cols=Array.from({length:4+rand(8)},()=>BigInt(rand(1<<d)));let r=xorRank(cols);if(r!==d)continue;let got=discover(cols,0n);let brute=Array.from({length:1<<d},(_,i)=>BigInt(i)).some(k=>!!project(cols,0n,k));assert(!!got===brute,"kernel completeness");stats.abstractMatrices++}
  for(let rep=0;rep<300;rep++){let k=1+rand(7),C=Array.from({length:1+rand(7)},()=>[BigInt(rand(1<<k)),BigInt(rand(1<<k))]);let a=C.reduce((s,c)=>s^c[0],0n),D=C.map(c=>c[0]^c[1]);let possible=new Set([0n]);for(let c of C){let next=new Set();for(let x of possible)for(let y of c)next.add(x^y);possible=next}let q=span(D);assert(possible.size===q.size&&[...possible].every(x=>q.has(x^a)),"affine combination");stats.rankOneComponentChecks++}
  // K4's three perfect matchings: labels 00, 01, 10, but not 11.
  assert(span([1n,2n]).size===4,"rank two counterexample")
  
  // Independently enumerate the three K4 matchings, then compute syndrome
  // feasibility by matching-label DP, without consulting the coloring solver.
  function k4Labels(labels){
    const match=(vs)=>{if(!vs.length)return [0n];let a=vs[0],out=[];for(let j=1;j<vs.length;j++){let b=vs[j],key=Math.min(a,b)+","+Math.max(a,b);for(let x of match(vs.filter(v=>v!==a&&v!==b)))out.push(x^(labels[key]??0n))}return out}
    return match([0,1,2,3])
  }
  let colorGraphs=0,colorYes=0,colorNo=0,colorDPTransitions=0;
  for(let n=1;n<=4;n++){
    let es=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)es.push([i,j])
    for(let mask=0;mask<(1<<es.length);mask++){
      let E=es.filter((_,i)=>(mask>>i)&1),C=[];
      function labelsFor(f){return k4Labels({"0,1":f(1),"0,2":f(2),"0,3":f(3)})}
      for(let v=0;v<n;v++)C.push(labelsFor(c=>E.reduce((a,[i,j],e)=>i===v||j===v?a^(BigInt(c)<<BigInt(2*e)):a,0n)))
      E.forEach((_,e)=>C.push(labelsFor(c=>BigInt(c)<<BigInt(2*e))))
      let S=new Set([0n]);for(let L of C){let next=new Set();for(let x of S)for(let y of L){next.add(x^y);colorDPTransitions++}S=next}
      let coloring=false;for(let code=0;code<3**n;code++){let x=code,col=[];for(let i=0;i<n;i++){col.push(1+x%3);x=Math.floor(x/3)}if(E.every(([i,j])=>col[i]!==col[j])){coloring=true;break}}
      assert(S.has(0n)===coloring,"K4 3-color reduction");colorGraphs++;if(coloring)colorYes++;else colorNo++;
    }
  }
  stats.colorGraphs=colorGraphs;stats.colorYes=colorYes;stats.colorNo=colorNo;stats.colorDPTransitions=colorDPTransitions;
  let controls=[];for(let k=1;k<=5;k++){let F=Array.from({length:k},(_,i)=>[[0,i&1],[1,(i>>1)&1],[2,(i>>2)&1]]);let D=build(F,3),P=discover(D.cols,D.rhs);controls.push({k,rank:xorRank(D.cols),core:P?.core??null,residual:P?Number(!!P.kernel):null})}stats.repeatedTripleControls=controls;

  return stats
}
console.log(JSON.stringify(checker(),null,2));
