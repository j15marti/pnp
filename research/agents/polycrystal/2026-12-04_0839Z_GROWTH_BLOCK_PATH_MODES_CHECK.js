console.log((function checker(){
 let seed=0x2549aa39,checks=0,orders=0,patternChecks=0,projectionChecks=0;
 const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
 const ok=(b,m)=>{if(!b)throw Error(m)};
 const sat=(C,v)=>C.every(([d,a,b,c])=>d*(v[a]-v[b])>0||d*(v[a]-v[c])>0);
 function perm(a,i,cb){if(i===a.length){orders++;return cb(a)}for(let j=i;j<a.length;j++){[a[i],a[j]]=[a[j],a[i]];let b=perm(a,i+1,cb);[a[i],a[j]]=[a[j],a[i]];if(b)return true}return false}
 function dag(n,es){let d=Array(n).fill(0),g=Array.from({length:n},()=>[]);for(let [a,b] of es){g[a].push(b);d[b]++}let q=[];for(let i=0;i<n;i++)if(!d[i])q.push(i);for(let i=0;i<q.length;i++)for(let v of g[q[i]])if(!--d[v])q.push(v);return q.length===n}
 for(let trial=0;trial<160;trial++){
  let n=3+rnd(4),E=[],ids=new Map(),adj=Array.from({length:n},()=>[]),C=[];
  function add(a,b){let s=[Math.min(a,b),Math.max(a,b)],key=s.join(",");if(ids.has(key))return;ids.set(key,E.length);E.push(s);adj[a].push(b);adj[b].push(a)}
  for(let i=0;i<n;i++)add(i,(i+1)%n);
  for(let j=0;j<2;j++){let a=rnd(n),b=rnd(n);if(a!==b)add(a,b)}
  const idx=(a,b)=>ids.get([Math.min(a,b),Math.max(a,b)].join(","));
  for(let j=0;j<3+n+rnd(6);j++){let a=rnd(n),b=adj[a][rnd(adj[a].length)],c=adj[a].filter(x=>x!==b)[rnd(adj[a].length-1)];C.push([rnd(2)?1:-1,a,b,c])}
  let B=new Set(adj.map((a,i)=>a.length!==2?i:-1).filter(x=>x>=0));if(!B.size)B.add(0);
  let paths=[],used=new Set();
  for(let a of B)for(let b of adj[a]){if(used.has(idx(a,b)))continue;let p=[a,b];used.add(idx(a,b));while(!B.has(p.at(-1))){let c=adj[p.at(-1)].find(x=>x!==p.at(-2));used.add(idx(p.at(-1),c));p.push(c)}paths.push(p)}
  ok(used.size===E.length,"path partition");
  const val=(mask,e)=>Boolean(mask&(1<<e)),clause=(mask,[d,a,b,c])=>val(mask,idx(a,b))===((b<a)===(d===1))||val(mask,idx(a,c))===((c<a)===(d===1));
  const full=perm([...Array(n).keys()],0,v=>sat(C,v));
  let tables=paths.map(p=>{
   let es=p.slice(1).map((v,i)=>idx(p[i],v)),T=new Map(),local=C.filter(c=>p.slice(1,-1).includes(c[1]));
   for(let w=0;w<(1<<es.length);w++){let mask=0,mode=0;for(let j=0;j<es.length;j++){let b=val(w,j);if(b)mask|=1<<es[j];mode|=b===(p[j]<p[j+1])?1:2}
    patternChecks++;if(!local.every(c=>clause(mask,c)))continue;let key=Number(val(w,0))*2+Number(val(w,es.length-1));if(!T.has(key))T.set(key,new Set());T.get(key).add(mode);
   }return {p,es,T}
  });
  let boundary=[...new Set(tables.flatMap(t=>[t.es[0],t.es.at(-1)]))],found=false;
  for(let w=0;w<(1<<boundary.length)&&!found;w++){let mask=0;for(let i=0;i<boundary.length;i++)if(val(w,i))mask|=1<<boundary[i];if(!C.filter(c=>B.has(c[1])).every(c=>clause(mask,c)))continue;
   let modes=tables.map(({es,T})=>[...(T.get(Number(val(mask,es[0]))*2+Number(val(mask,es.at(-1))))||[])]);
   function go(i,arcs){if(i===tables.length)return dag(n,arcs);let p=tables[i].p;return modes[i].some(m=>go(i+1,m===3?arcs:[...arcs,m===1?[p[0],p.at(-1)]:[p.at(-1),p[0]]]))}
   found=go(0,[])
  }
  ok(found===full,"core vs order");checks++;
 }
 // Existential projection by binary resolution, independently compare truth tables.
 for(let trial=0;trial<240;trial++){
  let n=2+rnd(5),r=rnd(n),C=[];for(let j=0;j<10;j++){let a=1+rnd(n),b=1+rnd(n);C.push([rnd(2)?a:-a,rnd(2)?b:-b])}
  const evalC=(C,w)=>C.every(c=>c.some(l=>Boolean(w&(1<<(Math.abs(l)-1)))===(l>0)));
  let S=C.map(c=>[...new Set(c)]).filter(c=>!c.some(l=>c.includes(-l)));
  for(let z=n;z>r;z--){let pos=S.filter(c=>c.includes(z)),neg=S.filter(c=>c.includes(-z));S=S.filter(c=>!c.includes(z)&&!c.includes(-z));for(let a of pos)for(let b of neg){let c=[...new Set([...a.filter(l=>l!==z),...b.filter(l=>l!==-z)])];if(!c.some(l=>c.includes(-l)))S.push(c)}}
  for(let w=0;w<(1<<r);w++){let truth=false;for(let j=0;j<(1<<(n-r));j++)truth||=evalC(C,w|(j<<r));ok(truth===evalC(S,w),"projection");projectionChecks++}
 }
 // A K2,3 theta block has two feasible orientations. Adding opposite branch requirements
 // on two of its midpoints leaves a cyclic orientation but no total order.
 let C=[];for(let v of [0,3,4])C.push([1,v,1,2],[-1,v,1,2]);
 const base=perm([0,1,2,3,4],0,v=>sat(C,v));ok(base,"theta SAT");
 C.push([1,1,3,4],[-1,1,3,4]);ok(!perm([0,1,2,3,4],0,v=>sat(C,v)),"theta UNSAT");
 return {checks,orders,patternChecks,projectionChecks};
})());
