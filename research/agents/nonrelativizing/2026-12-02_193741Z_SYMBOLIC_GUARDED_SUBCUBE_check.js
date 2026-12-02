function check(){
 let seed=0x3ad52f91; const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;};
 const assert=x=>{if(!x)throw Error("mismatch")};
 const sat=(C,a)=>C.every(c=>c.some(l=>a[Math.abs(l)-1]===+(l>0)));
 const bits=(v,n)=>Array.from({length:n},(_,i)=>(v>>i)&1);
 const norm=c=>{let s=new Set(c);return [...s].some(l=>s.has(-l))?null:[...s]};
 function transform(r,active){
   let a=active.slice(),z=3**r;
   for(let i=0;i<r;i++){let n=z/3,b=Array(2**(i+1)*n);for(let p=0;p<2**i;p++)for(let v=0;v<2;v++)for(let j=0;j<n;j++)b[(2*p+v)*n+j]=a[p*z+j]||a[p*z+(v+1)*n+j];a=b;z=n;}
   return a;
 }
 function select(r,bad){let w=bad.map(x=>!x),levels=[w];while(w.length>1){let t=[];for(let i=0;i<w.length;i+=2)t.push(w[i]||w[i+1]);levels.push(t);w=t;}let reach=[w[0]],v=[];for(let i=r-1;i>=0;i--){let next=[];let bit=0;for(let j=0;j<reach.length;j++){let left=reach[j]&&levels[i][2*j],right=reach[j]&&!levels[i][2*j]&&levels[i][2*j+1];next.push(left,right);bit|=+right;}v.push(bit);reach=next;}return {ok:w[0],v};}
 function compile(C,U,r,l){
  C=C.map(norm).filter(c=>c!==null);let m=C.length;let adj=Array.from({length:m},()=>[]),fixed=Array(l).fill(0),pure=Array(m).fill(false),edges=[];
  for(let i=0;i<l;i++){let id=U+r+i+1,occ=[];C.forEach((c,j)=>{if(c.includes(id))occ.push([j,1]);if(c.includes(-id))occ.push([j,0]);});assert(occ.length<=2);if(occ.length===2&&occ[0][1]!==occ[1][1]){let k=edges.length;edges.push({i,occ});adj[occ[0][0]].push([occ[1][0],k]);adj[occ[1][0]].push([occ[0][0],k]);}else if(occ.length){fixed[i]=occ[0][1];occ.forEach(o=>pure[o[0]]=true);}}
  let seen=new Set(),comps=[],P=[];
  for(let root=0;root<m;root++)if(!seen.has(root)){let vs=[root],es=new Set();seen.add(root);for(let j=0;j<vs.length;j++)for(let [v,k] of adj[vs[j]]){es.add(k);if(!seen.has(v)){seen.add(v);vs.push(v);}}let tree=es.size===vs.length-1;comps.push({vs,es,tree});if(tree&&!vs.some(v=>pure[v])){let c=norm(vs.flatMap(v=>C[v].filter(x=>Math.abs(x)<=U+r)));if(c!==null)P.push(c);}}
  function orient(u,b){let a=[...u,...b],out=fixed.slice(),mark=C.map((c,j)=>pure[j]||c.some(x=>Math.abs(x)<=U+r&&a[Math.abs(x)-1]===+(x>0)));
   const set=(k,v)=>{let e=edges[k];out[e.i]=e.occ.find(o=>o[0]===v)[1];};
   for(let {vs,es,tree} of comps){let root=vs[0],extra=-1;if(!tree){ // pick one edge whose deletion keeps component connected
     for(let k of es){let visited=new Set([root]),todo=[root];for(let j=0;j<todo.length;j++)for(let [v,h] of adj[todo[j]])if(h!==k&&!visited.has(v)){visited.add(v);todo.push(v);}if(visited.size===vs.length){extra=k;root=edges[k].occ[0][0];break;}}assert(extra>=0);set(extra,root);}
    let order=[root],parent=new Map([[root,[-1,-1]]]);for(let j=0;j<order.length;j++)for(let [v,k] of adj[order[j]])if(k!==extra&&!parent.has(v)){parent.set(v,[order[j],k]);order.push(v);}
    let flag=new Map(order.map(v=>[v,mark[v]]));for(let j=order.length-1;j>0;j--){let v=order[j],[p,k]=parent.get(v);set(k,tree&&flag.get(v)?p:v);flag.set(p,flag.get(p)||flag.get(v));}
   }return out;
  }return {P,orient};
 }
 function aggregate(P,u,U,r){let active=Array(3**r).fill(false);for(let c of P){if(c.some(x=>Math.abs(x)<=U&&u[Math.abs(x)-1]===+(x>0)))continue;let code=0;for(let i=0;i<r;i++){let id=U+i+1;code=3*code+(c.includes(id)?1:c.includes(-id)?2:0);}active[code]=true;}return transform(r,active);}
 let patternFamilies=0,patternCells=0,cnfs=0,freeRows=0,projectionCells=0,qbfControls=0;
 for(let r=0;r<=4;r++){let z=3**r,limit=r<=2?2**z:500;for(let t=0;t<limit;t++){let active=Array.from({length:z},(_,i)=>r<=2?!!(t&(1<<i)):rand(7)<2);let bad=transform(r,active);for(let b=0;b<2**r;b++){let bs=bits(b,r).reverse();let brute=active.some((x,j)=>{if(!x)return false;for(let i=r-1;i>=0;i--){let d=j%3;j=Math.floor(j/3);if(d&&d!==bs[i]+1)return false;}return true;});assert(bad[b]===brute);patternCells++;}let d=select(r,bad);assert(d.ok===bad.some(x=>!x));if(d.ok)assert(!bad[d.v.reduce((x,y)=>2*x+y,0)]);patternFamilies++;}}
 for(let t=0;t<1200;t++){let U=3,r=1+rand(3),l=1+rand(4),m=1+rand(9),C=Array.from({length:m},()=>[]);for(let j=0;j<m;j++)for(let i=1;i<=U+r;i++)if(rand(4)===0)C[j].push(rand(2)?i:-i);for(let i=0;i<l;i++){let id=U+r+i+1;for(let j=0,n=rand(3);j<n;j++)C[rand(m)].push(rand(2)?id:-id);}let {P,orient}=compile(C,U,r,l);for(let u0=0;u0<2**U;u0++){let u=bits(u0,U),bad=aggregate(P,u,U,r);for(let b0=0;b0<2**r;b0++){let b=bits(b0,r).reverse(),brute=false;for(let a0=0;a0<2**l;a0++)brute||=sat(C,[...u,...b,...bits(a0,l)]);assert(!bad[b0]===brute);assert(sat(C,[...u,...b,...orient(u,b)])===brute);projectionCells++;}let d=select(r,bad);assert(sat(C,[...u,...d.v,...orient(u,d.v)])===d.ok);freeRows++;}cnfs++;}
 for(let t=0;t<500;t++){let n=4,m=2+rand(8),C=Array.from({length:m},()=>{let c=[];for(let j=0;j<1+rand(3);j++){let x=1+rand(n);c.push(rand(2)?x:-x);}return c;});let r=Math.ceil(Math.log2(m)),D=[];for(let i=0;i<2**r;i++){let mismatch=bits(i,r).map((b,j)=>(b?-1:1)*(n+j+1));if(i>=m)D.push(mismatch);else for(let x of C[i])D.push([...mismatch,-x]);}for(let u0=0;u0<2**n;u0++){let u=bits(u0,n),exists=false;for(let b=0;b<2**r;b++)exists||=sat(D,[...u,...bits(b,r)]);assert(exists===!sat(C,u));qbfControls++;}}
 return {patternFamilies,patternCells,cnfs,freeRows,projectionCells,qbfControls,discrepancies:0};
}
console.log(JSON.stringify(check(),null,2));
