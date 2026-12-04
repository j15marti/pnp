// NHC-1 checker; Node.js, no dependencies. Exact small integer controls, not asymptotic evidence.
function check() {
  const assert=(b,msg)=>{if(!b)throw Error(msg)};
  const stats={localTriples:0,localOptima:0,graphs:0,graphHeightEnergy:0,endpointAssignments:0,colorAssignments:0,spectralBounds:0,substitutionPairs:0,naeChecks:0};
  function cost(a,b,t){return Number(!(t>a||t>b))+Number(!(t<a||t<b))}
  function mincost(a,b,x){let best=2;for(let t=1;t<=x;t++){best=Math.min(best,cost(a,b,t));}return best}
  for(let x=1;x<=12;x++)for(let a=1;a<=x;a++)for(let b=1;b<=x;b++){
    let mn=2;for(let t=1;t<=x;t++){mn=Math.min(mn,cost(a,b,t));stats.localTriples++}
    assert(mn===(x===1?2:Number(Math.abs(a-b)<2)),"local optimum");stats.localOptima++;
  }
  function assignments(n,x,fn){const a=Array(n).fill(1);for(let j=0;j<x**n;j++){fn(a);for(let i=0;i<n;i++){if(++a[i]<=x)break;a[i]=1;}}}
  for(let n=1;n<=4;n++){
    const all=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)all.push([i,j]);
    for(let mask=0;mask<2**all.length;mask++){
      const e=all.filter((_,i)=>mask&(1<<i)).map(([u,v],i)=>[u,v,1+(i+mask)%3]);
      const W=e.reduce((s,a)=>s+a[2],0), deg=Array(n).fill(0);
      for(const [u,v,w] of e){deg[u]+=w;deg[v]+=w}
      stats.graphs++;
      let chi=0,h=0;
      for(let x=1;x<=2*n-1;x++){
        let k=Math.ceil(x/2), best=Infinity,bc=Infinity;
        assignments(n,x,a=>{let s=0;for(const [u,v,w] of e)s+=w*mincost(a[u],a[v],x);best=Math.min(best,s);stats.endpointAssignments++;});
        assignments(n,k,a=>{let s=0;for(const [u,v,w] of e)s+=w*Number(a[u]===a[v]);bc=Math.min(bc,s);stats.colorAssignments++;});
        assert(best===(x===1?2*W:bc),"global energy");
        if(!h&&best===0)h=x;if(!chi&&bc===0)chi=k;
        stats.graphHeightEnergy++;
        if(x>=2){const B=2*Math.max(...deg);
          assert(2*k*best>=2*k*W-B*n*(k-1),"spectral bound");stats.spectralBounds++;
          if(e.length===all.length&&e.every(z=>z[2]===e[0]?.[2])){const b=n*(e[0]?.[2]??0);assert(2*k*best>=2*k*W-b*n*(k-1),"complete graph spectral bound");stats.spectralBounds++;}
        }
      }
      assert(h===2*chi-1,"height");
    }
  }
  for(let c=1;c<=3;c++)for(let d=1;d<=3;d++){
    const a=2*c-1,b=2*d-1,t=c===d?1:2*Math.min(c,d);
    assert(a>=1&&a<=5&&b>=1&&b<=5&&t>=1&&t<=5,"substitution domain");
    if(c!==d)assert(cost(a,b,t)===0,"local substitution extension");
    stats.substitutionPairs++;
  }
  const nae=(a,b,c)=>Number(a===b&&b===c);
  for(const a of [-1,1])for(const b of [-1,1])for(const g of [-1,1]){assert(nae(a,b,g)+nae(a,b,-g)===Number(a===b),"NAE edge identity");stats.naeChecks++;}
  return stats;
}
console.log(JSON.stringify(check(),null,2));
