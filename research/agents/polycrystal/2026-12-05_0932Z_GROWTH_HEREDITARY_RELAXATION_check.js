// HAX-3 independent flow-relaxation checker; run with node.
function test(){
  let state=2026120510>>>0;const rand=n=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return Math.floor(state/4294967296*n)};
  let cnt={formulas:0,sat:0,unsat:0,relaxationSAT:0,sourceAssignments:0,arcsScanned:0,augmentations:0,nonmatroidBlocks:0,exchangePairs:0,checkedExactWitnesses:0};
  function src(n,F){for(let x=0;x<(1<<n);x++){cnt.sourceAssignments++;if(F.every(c=>c.some(l=>!!(x>>(Math.abs(l)-1)&1)===(l>0))))return x}return -1}
  function trial(n,F){const x=src(n,F);cnt.formulas++;cnt[x>=0?"sat":"unsat"]++;
    let uses=Array.from({length:n},()=>[]),old=[],G=F.map(c=>c.map(l=>{let v=old.length;old.push(Math.abs(l)-1);uses[Math.abs(l)-1].push(v);return l>0?v+1:-(v+1)}));
    for(let a of uses)if(a.length>1)for(let j=0;j<a.length;j++)G.push([-(a[j]+1),a[(j+1)%a.length]+1]);
    let V=old.length, C=G.length,inc=Array.from({length:V},()=>[]);G.forEach((c,i)=>c.forEach(l=>inc[Math.abs(l)-1].push([i,l>0])));
    let cap=inc.map(a=>Math.max(a.filter(e=>e[1]).length,a.filter(e=>!e[1]).length));
    for(let a of inc){let A=[];for(let s=0;s<1<<a.length;s++){let b=a.filter((_,i)=>s>>i&1);if(b.every(e=>e[1])||b.every(e=>!e[1]))A.push(s)}const pc=y=>y.toString(2).replace(/0/g,"").length;let bad=false;for(let u of A)for(let v of A)if(pc(u)<pc(v)){cnt.exchangePairs++;if(!a.some((_,i)=>(v>>i&1)&&!(u>>i&1)&&A.includes(u|1<<i)))bad=true}if(bad)cnt.nonmatroidBlocks++}
    // Different realization: unit-augmenting BFS on an explicit residual network.
    let S=V+C,T=S+1,adj=Array.from({length:T+1},()=>[]);
    function edge(u,v,c){let a={v,c,rev:adj[v].length},b={v:u,c:0,rev:adj[u].length};adj[u].push(a);adj[v].push(b)}
    for(let j=0;j<C;j++){edge(S,V+j,1);for(let l of G[j])edge(V+j,Math.abs(l)-1,1)}
    for(let v=0;v<V;v++)edge(v,T,cap[v]);
    let f=0;while(true){let prev=Array(T+1).fill(null),q=[S];prev[S]=[-1,-1];for(let h=0;h<q.length&&prev[T]===null;h++){let u=q[h];for(let i=0;i<adj[u].length;i++){cnt.arcsScanned++;let a=adj[u][i];if(a.c>0&&prev[a.v]===null){prev[a.v]=[u,i];q.push(a.v)}}}if(prev[T]===null)break;for(let v=T;v!==S;){let [u,i]=prev[v],a=adj[u][i];a.c--;adj[v][a.rev].c++;v=u}f++;cnt.augmentations++}
    if(f!==C)throw Error("relaxation failed");
    // Read back one variable per clause and authenticate the corresponding relaxed orientation.
    let loads=Array(V).fill(0);for(let j=0;j<C;j++){let chosen=adj[V+j].filter(a=>a.v<V&&a.c===0);if(chosen.length!==1)throw Error("flow choice");loads[chosen[0].v]++}if(loads.some((l,i)=>l>cap[i]))throw Error("capacity");
    cnt.relaxationSAT++;
    if(x>=0){for(let c of G)if(!c.some(l=>!!(x>>old[Math.abs(l)-1]&1)===(l>0)))throw Error("exact witness");cnt.checkedExactWitnesses++}
  }
  const eight=Array.from({length:8},(_,s)=>[1,2,3].map((v,j)=>s>>j&1?v:-v));
  for(let s=0;s<256;s++)trial(3,eight.filter((_,i)=>s>>i&1));
  for(let t=0;t<200;t++){let n=3+rand(4),m=4+rand(12),F=[];for(let j=0;j<m;j++){let c=[];while(c.length<3){let v=1+rand(n);if(!c.some(l=>Math.abs(l)===v))c.push(rand(2)?v:-v)}F.push(c)}if(t%4===0)F.push(...eight);trial(n,F)}
  return cnt;
}
console.log(JSON.stringify(test(),null,2));
