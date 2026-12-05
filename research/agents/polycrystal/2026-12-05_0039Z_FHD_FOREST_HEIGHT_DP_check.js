function forestHeightCheck(){
  // Each clause [v,b,c,d], d=-1: neighbor lower; +1: neighbor higher.
  function sat2(k,clauses){
    const g=Array.from({length:2*k},()=>[]), h=g.map(()=>[]);
    const edge=(a,b)=>{g[a].push(b);h[b].push(a)};
    for(const [a,b] of clauses){edge(a^1,b);edge(b^1,a)}
    const seen=Array(2*k).fill(false),order=[];
    function dfs(v){if(seen[v])return;seen[v]=true;for(const w of g[v])dfs(w);order.push(v)}
    for(let v=0;v<2*k;v++)dfs(v);
    const comp=Array(2*k).fill(-1);
    function mark(v,id){if(comp[v]>=0)return;comp[v]=id;for(const w of h[v])mark(w,id)}
    for(let i=order.length-1;i>=0;i--)mark(order[i],i);
    for(let v=0;v<2*k;v+=2)if(comp[v]===comp[v+1])return false;
    return true;
  }
  function solve(n,cs,x){
    const adj=Array.from({length:n},()=>new Set()),local=adj.map(()=>[]);
    for(const [v,b,c,d] of cs){local[v].push([b,c,d]);for(const u of [b,c]){adj[v].add(u);adj[u].add(v)}}
    const parent=Array(n).fill(-2),order=[],roots=[];
    function visit(v,p){if(parent[v]!==-2)throw Error("not forest");parent[v]=p;for(const u of adj[v])if(u!==p)visit(u,v);order.push(v)}
    for(let v=0;v<n;v++)if(parent[v]===-2){roots.push(v);visit(v,-1)}
    const f=Array(n);
    let calls=0;
    for(const v of order){
      const nb=[...adj[v]],idx=new Map(nb.map((u,i)=>[u,i])),allowed=new Map();
      for(const u of nb)if(u!==parent[v]){
        const a=Array.from({length:x+1},()=>[false,false,false]);
        let pre=false,post=false;
        for(let j=1;j<=x;j++){a[j][0]=pre;a[j][1]=f[u][j][1];pre=pre||f[u][j][2]}
        for(let j=x;j>=1;j--){a[j][2]=post;post=post||f[u][j][0]}
        allowed.set(u,a);
      }
      f[v]=Array.from({length:x+1},()=>[false,false,false]);
      for(let a=1;a<=x;a++)for(let r=-1;r<=1;r++){
        if(parent[v]===-1&&r!==0)continue;
        const q=[];
        for(let i=0;i<nb.length;i++){
          const u=nb[i], L=4*i,R=4*i+2;
          const m=u===parent[v]?[r===-1,r===0,r===1]:allowed.get(u)[a];
          q.push([L^1,R^1]);
          if(!m[0])q.push([L^1,L^1]);
          if(!m[2])q.push([R^1,R^1]);
          if(!m[1])q.push([L,R]);
        }
        for(const [b,c,d] of local[v]){const s=d===-1?0:2;q.push([4*idx.get(b)+s,4*idx.get(c)+s])}
        f[v][a][r+1]=sat2(2*nb.length,q);calls++;
      }
    }
    return {yes:roots.every(v=>f[v].slice(1).some(a=>a[1])),calls};
  }
  function brute(n,cs,x){const a=Array(n).fill(1);let best=Infinity,visits=0;function rec(i){if(i===n){visits++;let e=0;for(const [v,b,c,d] of cs)if(d*(a[b]-a[v])<=0&&d*(a[c]-a[v])<=0)e++;best=Math.min(best,e);return}for(let j=1;j<=x;j++){a[i]=j;rec(i+1)}}rec(0);return {best,visits}}
  function possible(n,edges){const nb=Array.from({length:n},()=>[]),out=[];for(const [a,b] of edges){nb[a].push(b);nb[b].push(a)}for(let v=0;v<n;v++)for(let i=0;i<nb[v].length;i++)for(let j=i+1;j<nb[v].length;j++)for(const d of [-1,1])out.push([v,nb[v][i],nb[v][j],d]);return out}
  let cases=0,calls=0,assignments=0,starCases=0,starAssignments=0;
  function compare(n,cs,x){const a=solve(n,cs,x),b=brute(n,cs,x);if(a.yes!==(b.best===0))throw Error(JSON.stringify({n,cs,x,a,b}));cases++;calls+=a.calls;assignments+=b.visits}
  // Enumerate every labeled graph on four vertices that is a forest, and every possible clause subset.
  const edges=[];for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)edges.push([i,j]);
  for(let mask=0;mask<1<<edges.length;mask++){
    const es=edges.filter((_,i)=>mask>>i&1),p=[0,1,2,3];function root(i){while(p[i]!==i)i=p[i];return i}
    let forest=true;for(const [u,v] of es){const a=root(u),b=root(v);if(a===b){forest=false;break}p[a]=b}
    if(!forest)continue;const all=possible(4,es);
    for(let s=0;s<1<<all.length;s++){const cs=all.filter((_,i)=>s>>i&1);for(let x=1;x<=4;x++)compare(4,cs,x)}
  }
  let seed=7331;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  for(let z=0;z<600;z++){const n=5+z%3,es=[];for(let i=1;i<n;i++)if(rand()<.9)es.push([i,Math.floor(rand()*i)]);const cs=possible(n,es).filter(()=>rand()<.55);compare(n,cs,1+z%4)}
  // Betweenness paths force height n.
  for(let n=3;n<=9;n++){const cs=[];for(let i=1;i<n-1;i++)for(const d of [-1,1])cs.push([i,i-1,i+1,d]);if(solve(n,cs,n-1).yes||!solve(n,cs,n).yes)throw Error("path")}
  // Exact star frustration = edge count - max cut.
  for(let n=2;n<=5;n++){const es=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)es.push([i,j]);
    for(let mask=0;mask<1<<es.length;mask++){const sub=es.filter((_,i)=>mask>>i&1),cs=[];for(const [a,b] of sub)for(const d of [-1,1])cs.push([n,a,b,d]);
      let max=0;for(let m=0;m<1<<n;m++)max=Math.max(max,sub.filter(([a,b])=>((m>>a)^(m>>b))&1).length);
      const b=brute(n+1,cs,3);if(b.best!==sub.length-max)throw Error("maxcut");starCases++;starAssignments+=b.visits;
    }
  }
  return {cases,calls,assignments,starCases,starAssignments,pathChecks:14,discrepancies:0};
}
console.log(JSON.stringify(forestHeightCheck()));
