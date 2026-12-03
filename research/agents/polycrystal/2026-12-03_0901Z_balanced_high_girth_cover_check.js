"use strict";
function main(){
  function gen(Q) {
    const mod=x=>((x%Q)+Q)%Q, I=[1,0,0,1], mul=(a,b)=>[mod(a[0]*b[0]+a[1]*b[2]),mod(a[0]*b[1]+a[1]*b[3]),mod(a[2]*b[0]+a[3]*b[2]),mod(a[2]*b[1]+a[3]*b[3])], inv=a=>[a[3],mod(-a[1]),mod(-a[2]),a[0]];
    const gs=Array.from({length:6},(_,k)=>{const i=k+1;return [1-4*i,2,-8*i*i,4*i+1].map(mod)});
    const G=[I], idx=new Map([[I.join(","),0]]);
    for(let t=0;t<G.length;t++) for(const g of gs){const v=mul(G[t],g),s=v.join(",");if(!idx.has(s)){idx.set(s,G.length);G.push(v)}}
    const h=G.length; if(h>200000)throw Error("cap");
    const C=[],adj=Array.from({length:7*h},()=>[]), pos=Array(3*h).fill(0),neg=Array(3*h).fill(0),pair=new Set(),dups={n:0};
    for(let j=0;j<4;j++)for(let t=0;t<h;t++){
      const a=t,b=h+(j?idx.get(mul(G[t],gs[j-1]).join(",")):t),c=2*h+(j?idx.get(mul(G[t],gs[j+2]).join(",")):t),v=[a,b,c],s=j>=2;
      C.push(v);const u=3*h+j*h+t;for(const x of v){adj[x].push(u);adj[u].push(x);(s?neg:pos)[x]++}for(let k=0;k<3;k++){const e=[v[k],v[(k+1)%3]].sort((a,b)=>a-b).join(",");if(pair.has(e))dups.n++;pair.add(e)}
      if(!(s?v.some(x=>x>=h):v.some(x=>x<h)))throw Error("SAT")
    }
    if(!pos.every(x=>x===2)||!neg.every(x=>x===2)||!adj.every((a,i)=>a.length===(i<3*h?4:3)))throw Error("degree");
    let girth=Infinity;
    for(let j=0;j<7;j++){
      const root=j*h,d=new Int32Array(7*h).fill(-1),parent=new Int32Array(7*h).fill(-1),q=[root];d[root]=0;
      for(let t=0;t<q.length;t++){const u=q[t];if(2*d[u]+1>=girth)continue;for(const v of adj[u]){if(d[v]<0){d[v]=d[u]+1;parent[v]=u;q.push(v)}else if(parent[u]!==v&&parent[v]!==u)girth=Math.min(girth,d[u]+d[v]+1)}}
    }
    if((girth>4)!==(dups.n===0))throw Error("linearity");
    let seed=Q,pivots=0;
    for(let j=0;j<8;j++){const used=new Set();for(const v of C){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const k=(seed>>>8)%3;used.add([v[k],v[(k+1)%3]].sort((a,b)=>a-b).join(","))}if(!dups.n&&used.size!==4*h)throw Error("pair count");pivots++}
    return {modulus:Q,group_order:h,variables:3*h,clauses:4*h,girth,duplicate_source_pairs:dups.n,pivot_samples:pivots};
  }
  return [16,32,64,128,256].map(gen);
}
console.log(JSON.stringify(main(),null,2));
