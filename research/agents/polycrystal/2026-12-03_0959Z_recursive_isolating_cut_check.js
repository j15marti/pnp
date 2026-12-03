// PGC-ISC-1: deterministic exact small-integer checker; Node.js, no dependencies.
function run(){
  let checks={connectedGraphs:0,balancedFixtures:0,maximalCutChecks:0,fullMapChecks:0,fullAdmissions:0,partialAdmissions:0,partialSpinChecks:0,signedFixtures:0,signedAdmissions:0,signedSpinChecks:0,plantedNonplanar:0};
  function assert(x,msg){if(!x)throw Error(msg)}
  function cut(E,S){let z=0;for(let [u,v,w] of E)if(((S>>u)^(S>>v))&1)z+=w;return z}
  function energy(E,S){let z=0;for(let [u,v,j] of E)z+=(((S>>u)^(S>>v))&1)?-j:j;return z}
  function connected(n,E){let s=1,old=-1;while(old!==s){old=s;for(let [u,v] of E)if((s>>u&1)||(s>>v&1))s|=(1<<u)|(1<<v)}return s===(1<<n)-1}
  function isolating(n,E,B,t){
    const c=Array.from({length:n+1},()=>Array(n+1).fill(0)), sink=n, big=1+E.reduce((a,e)=>a+e[2],0);
    for(let [u,v,w] of E){c[u][v]+=w;c[v][u]+=w}
    for(let u of B)if(u!==t)c[u][sink]=big;
    let flow=0;
    while(true){const prev=Array(n+1).fill(-1),q=[t];prev[t]=t;
      for(let k=0;k<q.length&&prev[sink]<0;k++){let u=q[k];for(let v=0;v<=n;v++)if(prev[v]<0&&c[u][v]>0){prev[v]=u;q.push(v)}}
      if(prev[sink]<0)break;
      let d=Infinity;for(let v=sink;v!==t;v=prev[v])d=Math.min(d,c[prev[v]][v]);
      for(let v=sink;v!==t;v=prev[v]){let u=prev[v];c[u][v]-=d;c[v][u]+=d}flow+=d;
    }
    let reach=Array(n+1).fill(false),q=[sink];reach[sink]=true;
    for(let k=0;k<q.length;k++)for(let u=0;u<=n;u++)if(!reach[u]&&c[u][q[k]]>0){reach[u]=true;q.push(u)}
    let M=0;for(let u=0;u<n;u++)if(!reach[u])M|=1<<u;
    assert(cut(E,M)===flow,"maxflow/cut mismatch");return [flow,M];
  }
  function partition(n,E,B,verify){
    let cover=0;const parts=[],bmask=B.reduce((s,t)=>s|(1<<t),0);
    for(let t of B){let [lambda,M]=isolating(n,E,B,t);
      if(verify){let min=Infinity,union=0;for(let s=0;s<1<<n;s++)if((s&bmask)===(1<<t)){let f=cut(E,s);if(f<min){min=f;union=s}else if(f===min)union|=s}assert(min===lambda&&union===M,"maximal isolating cut");checks.maximalCutChecks++}
      let S=M&~cover;assert((S&bmask)===(1<<t)&&cut(E,S)===lambda,"uncross");parts.push([t,S]);cover|=M;
    }return {cover,parts,bmask};
  }
  function hasUniversal(n,E,B,bmask){
    let min=new Map();for(let s=0;s<1<<n;s++){let k=s&bmask,f=cut(E,s);min.set(k,Math.min(min.get(k)??Infinity,f))}
    let I=Array.from({length:n},(_,i)=>i).filter(i=>!(bmask>>i&1)),a=Array(n).fill(0);for(let t of B)a[t]=t;
    function recurse(i){if(i<I.length){for(let t of B){a[I[i]]=t;if(recurse(i+1))return true}return false}
      for(let [s,v] of min){let lift=0;for(let u=0;u<n;u++)if(s>>a[u]&1)lift|=1<<u;if(cut(E,lift)!==v)return false}return true}
    return recurse(0)
  }
  function gaugeFiber(n,E,t,S){
    let p=Array(n).fill(-1);p[t]=0;let q=[t];
    for(let k=0;k<q.length;k++){let u=q[k];for(let [a,b,j] of E){let v=a===u?b:b===u?a:-1;if(v<0||!(S>>v&1))continue;let x=p[u]^(j>0?1:0);if(p[v]<0){p[v]=x;q.push(v)}else if(p[v]!==x)return null}}
    for(let u=0;u<n;u++)if((S>>u&1)&&p[u]<0)throw Error("disconnected fiber");return p;
  }
  function checkMap(n,E,parts,kind){
    let maps=[];for(let [t,S] of parts){let p=gaugeFiber(n,E,t,S);if(p)maps.push([t,S,p])}
    let eliminated=maps.reduce((a,[t,S])=>a+Array.from({length:n},(_,u)=>u!==t&&(S>>u&1)?1:0).reduce((x,y)=>x+y,0),0);
    if(kind==="signed"&&eliminated)checks.signedAdmissions++;
    for(let s=0;s<1<<n;s++){let z=s;for(let [t,S,p] of maps)for(let u=0;u<n;u++)if(S>>u&1){let b=(s>>t&1)^p[u];z=(z&~(1<<u))|(b<<u)}assert(energy(E,z)<=energy(E,s),"pointwise improving map");checks[kind==="signed"?"signedSpinChecks":"partialSpinChecks"]++}
    return eliminated;
  }
  const n=5,pairs=[];for(let u=0;u<n;u++)for(let v=u+1;v<n;v++)pairs.push([u,v,1]);
  for(let em=0;em<1<<pairs.length;em++){let E=pairs.filter((_,i)=>em>>i&1);if(!connected(n,E))continue;checks.connectedGraphs++;
    for(let bm=1;bm<1<<n;bm++){let B=Array.from({length:n},(_,i)=>i).filter(i=>bm>>i&1);if(B.length<2||B.length===n)continue;
      checks.balancedFixtures++;let P=partition(n,E,B,true),full=P.cover===(1<<n)-1;
      assert(full===hasUniversal(n,E,B,bm),"universal existence");checks.fullMapChecks++;if(full)checks.fullAdmissions++;
      let el=checkMap(n,E.map(([u,v,w])=>[u,v,-w]),P.parts,"balanced");if(el&&!full)checks.partialAdmissions++;
    }
  }
  let seed=8675309;function rnd(k){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%k}
  for(let it=0;it<400;it++){const n=7,E=[];for(let u=0;u<n;u++)for(let v=u+1;v<n;v++)if(v===u+1||rnd(3)===0)E.push([u,v,(1+rnd(7))*(rnd(2)?1:-1)]);let B=[0,3,6],P=partition(n,E.map(([u,v,j])=>[u,v,Math.abs(j)]),B,true);checks.signedFixtures++;checkMap(n,E,P.parts,"signed")}
  // Nonplanar signed quotient: antiferromagnetic K5, each terminal has a heavy private leaf.
  {let E=[];for(let u=0;u<5;u++){for(let v=u+1;v<5;v++)E.push([u,v,1]);E.push([u,5+u,-20])}let P=partition(10,E.map(([u,v,j])=>[u,v,Math.abs(j)]),[0,1,2,3,4],true);assert(checkMap(10,E,P.parts,"signed")===5,"K5 contraction");checks.plantedNonplanar++}
  // Mixed-sign cross edges: every one-fiber move is stable for every terminal word,
  // but a two-fiber move improves energy by 4. a=0,b=1,y=2,z=3.
  {let E=[[0,2,-1],[1,3,-1],[2,3,2],[2,1,-2],[0,3,-2]];for(let a=0;a<2;a++)for(let b=0;b<2;b++){let s=a|(b<<1)|(a<<2)|(b<<3);assert(energy(E,s^4)>=energy(E,s)&&energy(E,s^8)>=energy(E,s),"single flip");if(a!==b)assert(energy(E,s^12)===energy(E,s)-4,"joint flip")}}
  checks.discrepancies=0;return checks
}
console.log(JSON.stringify(run(),null,2));
