function check(){
  let cases=0, localTrials=0, blockChecks=0, maxRank=0, maxPorts=0, maxComponentRank=0;
  function solve(n,F){
    const V=n+F.length,E=F.flatMap((c,i)=>c.map(l=>({a:n+i,b:Math.abs(l)-1,pos:l>0}))),adj=Array.from({length:V},()=>[]);
    E.forEach(({a,b},i)=>{adj[a].push(i);adj[b].push(i)});
    const other=(e,v)=>E[e].a===v?E[e].b:E[e].a;
    function reach(v,allowed){let s=new Set([v]),q=[v];for(let u of q)for(let e of adj[u])if(allowed(e)&&!s.has(other(e,u))){let w=other(e,u);s.add(w);q.push(w)}return s}
    const bridges=new Set(E.map((e,i)=>i).filter(i=>!reach(E[i].a,e=>e!==i).has(E[i].b)));
    const ids=Array(V).fill(-1),blocks=[];
    for(let v=0;v<V;v++)if(ids[v]<0){let vs=[...reach(v,e=>!bridges.has(e))],j=blocks.length;vs.forEach(u=>ids[u]=j);blocks.push(vs)}
    const ports=blocks.map(vs=>vs.flatMap(v=>adj[v].filter(e=>bridges.has(e))));
    let ranks=blocks.map(vs=>vs.reduce((s,v)=>s+adj[v].filter(e=>!bridges.has(e)).length,0)/2-vs.length+1);
    maxRank=Math.max(maxRank,...ranks,0);maxPorts=Math.max(maxPorts,...ports.map(x=>x.length),0);
    let visited=new Set();
    for(let v=0;v<V;v++)if(!visited.has(v)){let a=reach(v,()=>true);for(let u of a)visited.add(u);maxComponentRank=Math.max(maxComponentRank,[...a].reduce((s,u)=>s+adj[u].length,0)/2-a.size+1)}
    function local(j,portMasks){
      let vs=blocks[j],root=vs[0],forest=new Set(),seen=new Set([root]),queue=[root];
      for(let v of queue)for(let e of adj[v])if(!bridges.has(e)&&!seen.has(other(e,v))){forest.add(e);seen.add(other(e,v));queue.push(other(e,v))}
      let cut=[...new Set(vs.flatMap(v=>adj[v].filter(e=>!bridges.has(e)&&!forest.has(e))))];
      if(cut.length!==ranks[j])throw Error("rank");
      for(let guard=0;guard<2**cut.length;guard++){
        localTrials++;
        let masks=new Map(portMasks);cut.forEach((e,i)=>masks.set(e,1<<((guard>>i)&1)));
        function rec(v,pe){
          let entries=[];
          for(let e of adj[v])if(e!==pe)entries.push([e,forest.has(e)?rec(other(e,v),e):masks.get(e)]);
          function ok(a){
            let es=pe<0?entries:[...entries,[pe,1<<a]];
            if(v<n)return [0,1].some(x=>es.every(([e,mask])=>(mask&1)||((mask&2)&&((x===1)===E[e].pos))));
            let parity=1;for(let [,m] of es){let next=0;for(let x=0;x<2;x++)for(let y=0;y<2;y++)if((parity&(1<<x))&&(m&(1<<y)))next|=1<<(x^y);parity=next}return !!(parity&2)
          }
          return pe<0?(ok(0)?1:0):Number(ok(0))+2*Number(ok(1))
        }
        if(rec(root,-1))return true
      }return false
    }
    const done=new Set();
    function block(j,parent){
      done.add(j);const pm=new Map();
      for(let e of ports[j])if(e!==parent){let {a,b}=E[e],child=ids[a]===j?ids[b]:ids[a];if(done.has(child))throw Error("quotient cycle");pm.set(e,block(child,e))}
      blockChecks++;
      if(parent<0)return local(j,pm)?1:0;
      let result=0;for(let a=0;a<2;a++){pm.set(parent,1<<a);if(local(j,pm))result|=1<<a}return result
    }
    let ans=true;for(let j=0;j<blocks.length;j++)if(!done.has(j)){let a=block(j,-1);ans=ans&&!!a}
    return {ans,ranks,ports:ports.map(x=>x.length)}
  }
  function brute(n,F){for(let i=0;i<2**n;i++)if(F.every(c=>c.some(l=>!!(i&(1<<(Math.abs(l)-1)))===(l>0))))return true;return false}
  function test(n,F,expected){let a=solve(n,F);if(a.ans!==(expected===undefined?brute(n,F):expected))throw Error(JSON.stringify({n,F,a,expected}));cases++;return a}
  let clauses=Array.from({length:8},(_,i)=>[1,2,3].map((x,j)=>(i&(1<<j))?-x:x));
  for(let i=0;i<256;i++)test(3,clauses.filter((_,j)=>i&(1<<j)));
  let seed=12345;function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
  for(let t=0;t<300;t++){let n=1+rand(6),m=rand(7);let F=Array.from({length:m},()=>Array.from({length:3},()=> (rand(2)?1:-1)*(1+rand(n))));test(n,F)}
  for(let t of [1,2,4,8,16,32,64]){
    let F=[],n=0,prev=null;
    for(let i=0;i<t;i++){let x=++n,y=++n,z=++n,w=++n;F.push([x,y,z],[x,y,w]);if(prev!==null)F.push([prev,x,++n]);prev=y}
    let a=test(n,F,true);if(Math.max(...a.ranks)!==1)throw Error("chain rank");
    F.push([++n,n,n],[-n,-n,-n],[prev,n,++n]);test(n,F,false)
  }
  return {cases,localTrials,blockChecks,maxRank,maxPorts,maxComponentRank,unexpectedDiscrepancies:0}
}
console.log(JSON.stringify(check(), null, 2));
