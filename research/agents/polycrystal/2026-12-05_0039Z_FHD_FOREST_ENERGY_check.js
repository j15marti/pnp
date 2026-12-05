function forestEnergyCheck(){
  // Weighted min-sum DP. Each clause [pivot,b,c,d,weight]; d=-1 for lower.
  function solve(n,cs,x){
    const nb=Array.from({length:n},()=>new Set()),loc=nb.map(()=>[]);
    for(const [v,b,c,d,w] of cs){loc[v].push([b,c,d,w]);nb[v].add(b);nb[v].add(c);nb[b].add(v);nb[c].add(v)}
    const p=Array(n).fill(-2),order=[],roots=[];
    function visit(v,parent){if(p[v]!==-2)throw Error("cycle");p[v]=parent;for(const u of nb[v])if(u!==parent)visit(u,v);order.push(v)}
    for(let v=0;v<n;v++)if(p[v]===-2){roots.push(v);visit(v,-1)}
    const F=Array(n);
    for(const v of order){
      const neighbors=[...nb[v]],ix=new Map(neighbors.map((u,i)=>[u,i])),child=neighbors.filter(u=>u!==p[v]),M=new Map();
      for(const u of child){const a=Array.from({length:x+1},()=>[Infinity,Infinity,Infinity]);let lo=Infinity,hi=Infinity;
        for(let j=1;j<=x;j++){a[j][0]=lo;a[j][1]=F[u][j][1];lo=Math.min(lo,F[u][j][2])}
        for(let j=x;j>=1;j--){a[j][2]=hi;hi=Math.min(hi,F[u][j][0])}
        M.set(u,a);
      }
      F[v]=Array.from({length:x+1},()=>[Infinity,Infinity,Infinity]);
      for(let a=1;a<=x;a++)for(let r=-1;r<=1;r++){
        if(p[v]===-1&&r!==0)continue;const signs=Array(neighbors.length).fill(0);
        if(p[v]>=0)signs[ix.get(p[v])]=r;
        function rec(i,cost){if(!Number.isFinite(cost))return;if(i===child.length){
          for(const [b,c,d,w] of loc[v])if(signs[ix.get(b)]!==d&&signs[ix.get(c)]!==d)cost+=w;
          F[v][a][r+1]=Math.min(F[v][a][r+1],cost);return}
          const u=child[i];for(let t=-1;t<=1;t++){signs[ix.get(u)]=t;rec(i+1,cost+M.get(u)[a][t+1])}}
        rec(0,0)
      }
    }
    return roots.reduce((s,v)=>s+Math.min(...F[v].slice(1).map(a=>a[1])),0)
  }
  function brute(n,cs,x){
    let min=Infinity,count=0;const a=Array(n).fill(0);
    function rec(i){if(i===n){let s=0;for(const[v,b,c,d,w]of cs)if(d*(a[b]-a[v])<=0&&d*(a[c]-a[v])<=0)s+=w;min=Math.min(min,s);count++;return}for(let j=1;j<=x;j++){a[i]=j;rec(i+1)}}rec(0);return {min,count};
  }
  let seed=483921;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  let controls=0,assignments=0;
  for(let z=0;z<900;z++){
    const n=3+z%5,x=1+Math.floor(z/5)%4,adj=Array.from({length:n},()=>[]);
    for(let i=1;i<n;i++)if(rand()<.92){const j=Math.floor(rand()*i);adj[i].push(j);adj[j].push(i)}
    const cs=[];for(let v=0;v<n;v++)for(let i=0;i<adj[v].length;i++)for(let j=i+1;j<adj[v].length;j++)for(const d of [-1,1])if(rand()<.65)cs.push([v,adj[v][i],adj[v][j],d,1+Math.floor(rand()*17)]);
    const a=solve(n,cs,x),b=brute(n,cs,x);if(a!==b.min)throw Error(JSON.stringify({n,x,cs,a,b}));controls++;assignments+=b.count;
  }
  return {weightedControls:controls,bruteAssignments:assignments,discrepancies:0};
}
console.log(JSON.stringify(forestEnergyCheck()));
