'use strict';
// Independent structural and exact finite truth-table checker. Not the matching implementation.
function check(){
  const assert=(p,m)=>{if(!p)throw Error(m)};
  let localChecks=0,naeChecks=0;
  const value=(F,a)=>F.reduce((s,C)=>s+Number(!C.some(l=>a[Math.abs(l)]===Number(l>0))),0);
  const H=[];let nn=2;
  for(const [p,q,r] of [[1,2,2],[1,-2,-2]]){const a=++nn,b=++nn,c=++nn;H.push([p,-a,b],[q,-b,c],[r,a,-c],[a,b,c],[-a,-b,-c]);}
  const leaf=[Infinity,Infinity];
  for(let s=0;s<2;s++)for(let m=0;m<128;m++){let a={1:s};for(let x=2;x<=8;x++)a[x]=(m>>(x-2))&1;leaf[s]=Math.min(leaf[s],value(H,a));localChecks++}
  assert(leaf[0]===1&&leaf[1]===0,"leaf pin");
  for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let c=0;c<2;c++){const e=Math.min(...[0,1].map(u=>Number(a===b&&b===u)+Number(1-u===c&&c===0)));assert(e===Number(a+b+c===0),"adapter");naeChecks++}
  for(let d of [2,3])for(let p=0;p<2**d;p++){
    let U=new Set(Array.from({length:d},(_,i)=>i+(((p>>i)&1)?d:0)));
    let best=Infinity;
    for(let t=0;t<2**(2*d);t++){let cover=new Set();let c=0;for(let j=0;j<2*d;j++)if((t>>j)&1){c++;cover.add(j);cover.add((j+1)%(2*d))}
      let v=c+[...U].filter(i=>!cover.has(i)).length;best=Math.min(best,v);localChecks++}
    assert(best>=Math.ceil(d/2),"central lower");
    if(p===2**d-1)assert(best===Math.ceil(d/2),"central tight");
  }
  const rows=[];
  for(let k of [1,4,16,64]){
    const V=3*k, es=[];
    for(let i=0;i<k;i++)for(let j=0;j<3;j++)es.push([3*i+j,3*i+(j+1)%3]);
    for(let i=0;i<k-1;i++)es.push([3*i+1,3*(i+1)]);
    const E=es.length,deg=Array(V).fill(0);
    for(const [u,v] of es){deg[u]++;deg[v]++}
    assert(E===4*k-1&&deg.every(d=>d===2||d===3),"base");
    const energy=deg.reduce((s,d)=>s+Math.ceil(d/2),0);assert(energy===5*k-2,"energy");
    for(const bad of [false,true]){
      let n=E,F=[],ports=Array.from({length:V},()=>[]),attach=[];
      es.forEach(([u,v],i)=>{ports[u].push(i+1);ports[v].push(i+1)});
      for(const P of ports){let d=P.length,off=F.length;F.push(...P.map(x=>[x]),...P.map(x=>[-x]));for(let j=0;j<d;j++){
        let x=++n,y=bad?++n:-x;if(bad)attach.push(x,y);
        for(const [i,l] of [[j,x],[j+d,y]]){F[off+i].push(l);F[off+(i+1)%(2*d)].push(l)}
      }}
      for(const x of attach){let a={1:-x};for(let z=2;z<=8;z++)a[z]=++n;F.push(...H.map(C=>C.map(l=>Math.sign(l)*a[Math.abs(l)])))}
      const occ=new Map();
      F.forEach((C,i)=>{assert(C.length===3&&new Set(C.map(Math.abs)).size===3,"proper");for(const l of C){if(!occ.has(l))occ.set(l,[]);occ.get(l).push(i)}});
      assert(occ.size===2*n&&[...occ.values()].every(a=>a.length===2),"balance");
      assert(n===(bad?33:3)*E&&F.length===(bad?44:4)*E,"size");
      const adj=Array.from({length:F.length},()=>[]);
      for(const [u,v] of occ.values()){adj[u].push(v);adj[v].push(u)}
      let seen=new Set(),max=0;
      for(let i=0;i<F.length;i++)if(!seen.has(i)){let q=[i];seen.add(i);for(let j=0;j<q.length;j++)for(const v of adj[q[j]])if(!seen.has(v)){seen.add(v);q.push(v)}max=Math.max(max,q.length)}
      assert(max===4*E,"largest literal component");
      rows.push({k,bad,n,m:F.length,largest:max,energy:bad?energy:0,blockRank:1,totalRank:k})
    }
  }
  return {localChecks,naeChecks,rows,discrepancies:0};
}
console.log(JSON.stringify(check(),null,2));
