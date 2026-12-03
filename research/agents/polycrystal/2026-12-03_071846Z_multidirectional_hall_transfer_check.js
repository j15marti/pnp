/* BHT-1: run with Node.js. Deterministic finite checks; work counts selected events, not bit operations. */
const main = function main(){
  let seed=58341;
  const rng=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
  function gen(cells,local){
    const pos=[[0,0]], seen=new Set(["0,0"]);
    for(let i=0;pos.length<cells;i++){
      const [x,y]=pos[i];
      for(const [a,b] of [[x-1,y],[x+1,y],[x,y+((x+y)%2===0?1:-1)]]){
        const k=a+","+b;
        if(!seen.has(k)){seen.add(k);pos.push([a,b]);if(pos.length===cells)break;}
      }
    }
    const sign=[[1,1,-1],[-1,-1,1],[1,-1,1],[-1,1,-1]];
    const f=Array.from({length:4*cells},(_,i)=>sign[i%4].map((s,j)=>s*(3*Math.floor(i/4)+j+1)));
    const cellMap=new Map(pos.map((p,i)=>[p.join(","),i]));
    for(let t=0;t<24*cells;t++){
      const a=rng(f.length), j=rng(3);
      let b;
      if(local){const [x,y]=pos[a>>2];const ns=[[x-1,y],[x+1,y],[x,y+((x+y)%2===0?1:-1)]].map(p=>cellMap.get(p.join(","))).filter(v=>v!==undefined);if(!ns.length)continue;b=4*ns[rng(ns.length)]+rng(4);}
      else b=rng(f.length);
      const k=rng(3),u=f[a][j],v=f[b][k];
      if(a===b||Math.sign(u)!==Math.sign(v)||f[a].some(l=>Math.abs(l)===Math.abs(v))||f[b].some(l=>Math.abs(l)===Math.abs(u)))continue;
      f[a][j]=v;f[b][k]=u;
    }
    return f;
  }
  const cap=2000000;
  function analyze(f,ids,method){
    let work=0;
    const tick=()=>{if(++work>cap)throw Error("CAP")};
    try{
      const deg=new Map(), sign=new Map();
      for(const c of f){if(c.length!==3||new Set(c.map(Math.abs)).size!==3)throw Error("bad source");for(const l of c){tick();const v=Math.abs(l);deg.set(v,(deg.get(v)||0)+1);sign.set(l,(sign.get(l)||0)+1);}}
      for(const [v,n] of deg){tick();if(n!==4||sign.get(v)!==2||sign.get(-v)!==2)throw Error("not balanced");}
      const count=new Map();
      for(const i of ids)for(const l of f[i]){tick();const v=Math.abs(l);count.set(v,(count.get(v)||0)+1);}
      const priv=new Set();let b=0;
      for(const [v,n] of count){tick();if(n===4)priv.add(v);else b+=n;}
      if(method==="count")return {d:(ids.length+b)/4,reached:ids.length,b,work};
      const adj=ids.map(i=>f[i].map(Math.abs).filter(v=>{tick();return priv.has(v)}));
      const owner=new Map(), matched=new Array(ids.length).fill(0);
      function aug(i,seen){for(const v of adj[i]){tick();if(seen.has(v))continue;seen.add(v);if(!owner.has(v)||aug(owner.get(v),seen)){owner.set(v,i);matched[i]=v;return true;}}return false;}
      for(let i=0;i<ids.length;i++){tick();aug(i,new Set());}
      const q=[];const visited=new Set();
      for(let i=0;i<ids.length;i++){tick();if(!matched[i]){q.push(i);visited.add(i);}}
      for(let i=0;i<q.length;i++)for(const v of adj[q[i]]){tick();if(!owner.has(v))throw Error("augmenting path");const j=owner.get(v);if(!visited.has(j)){visited.add(j);q.push(j);}}
      return {d:ids.length-owner.size,reached:visited.size,b,work};
    }catch(e){if(e.message!=="CAP")throw e;return {cap:true,work};}
  }
  const rows=[];let checks=0,merges=0;
  for(const n of [1,4,16,64,256])for(const local of [true,false]){
    const f=gen(n,local);
    const outward=Array.from({length:n},(_,i)=>i),two=[];
    for(let a=0,b=n-1;a<=b;a++,b--){two.push(a);if(a!==b)two.push(b);}
    for(const [name,order] of [["outward",outward],["alternating",two]]){
      const sizes=[...new Set([1,Math.max(1,n>>2),Math.max(1,n>>1),Math.max(1,3*n>>2),n])];
      let sumC=0,sumM=0;let last=0;
      for(const s of sizes){
        const ids=order.slice(0,s).flatMap(i=>[4*i,4*i+1,4*i+2,4*i+3]);
        const c=analyze(f,ids,"count"),m=analyze(f,ids,"matching");
        if(c.cap||m.cap)throw Error("unexpected cap");
        if(c.d!==m.d||c.reached!==m.reached||c.b!==m.b||m.d<ids.length/4)throw Error("mismatch");
        checks++;sumC+=c.work;sumM+=m.work;
        if(s>1&&s<n){
          const other=order.slice(s).flatMap(i=>[4*i,4*i+1,4*i+2,4*i+3]);
          const z=analyze(f,other,"matching"),all=analyze(f,[...ids,...other],"matching");
          const aVars=new Set(ids.flatMap(i=>f[i].map(Math.abs))), bVars=new Set(other.flatMap(i=>f[i].map(Math.abs)));
          const shared=[...aVars].filter(v=>bVars.has(v)).length;
          if(z.cap||all.cap||m.d+z.d-all.d!==shared||m.b+z.b!==4*shared)throw Error("merge mismatch");
          merges++;
        }
        if(s===Math.max(1,n>>1))last=m.d;
      }
      rows.push({cells:n,mix:local?"local":"global",schedule:name,halfD:last,totalCount:sumC,totalMatching:sumM,fullD:n});
    }
  }
  // Exhaustive conditional-energy tests of the general root-reach reduction.
  let energyChecks=0,removed=0;
  for(let t=0;t<300;t++){
    const p=1+rng(5),h=2,m=1+rng(8),f=[];
    for(let i=0;i<m;i++){
      const vs=new Set();const len=1+rng(3);
      while(vs.size<len)vs.add(1+rng(p+h));
      f.push([...vs].map(v=>rng(2)?v:-v));
    }
    const adj=f.map(c=>c.map(Math.abs).filter(v=>v<=p)),owner=new Map(),matched=Array(m).fill(0);
    function aug(i,seen){for(const v of adj[i]){if(seen.has(v))continue;seen.add(v);if(!owner.has(v)||aug(owner.get(v),seen)){owner.set(v,i);matched[i]=v;return true;}}return false;}
    for(let i=0;i<m;i++)aug(i,new Set());
    const q=[],R=new Set();for(let i=0;i<m;i++)if(!matched[i]){q.push(i);R.add(i);}
    for(let k=0;k<q.length;k++)for(const v of adj[q[k]]){const j=owner.get(v);if(j===undefined)throw Error("not maximum");if(!R.has(j)){R.add(j);q.push(j);}}
    removed+=m-R.size;
    const weights=f.map(()=>1+rng(5));
    for(let a=0;a<4;a++){
      let e=Infinity,er=Infinity;
      for(let b=0;b<(1<<p);b++){
        const bits=b|(a<<p);let x=0,y=0;
        for(let i=0;i<m;i++)if(!f[i].some(l=>Boolean(bits&(1<<(Math.abs(l)-1)))===(l>0))){x+=weights[i];if(R.has(i))y+=weights[i];}
        e=Math.min(e,x);er=Math.min(er,y);
      }
      if(e!==er)throw Error("energy mismatch");energyChecks++;
    }
  }
  return {checks,merges,energyChecks,removed,cap,rows};
}
console.log(JSON.stringify(main(),null,2));
