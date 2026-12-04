const run = function run(){
 const check=(v,msg)=>{if(!v)throw Error(msg)};
 const range=n=>Array.from({length:n},(_,i)=>i);
 function reach(edges,open,s=0){let R=new Set([s]);let change=true;while(change){change=false;for(const [u,v,g] of edges)if((g===-1||!open.has(g))&&R.has(u)&&!R.has(v)){R.add(v);change=true}}return R}
 function complete(edges,g){const a=edges.filter(e=>e[2]===g);return edges.concat(a.flatMap(e=>a.map(f=>[e[0],f[1],g])))}
 function reduction(n,clauses){let v=2,edges=[];for(let i=0;i<n;i++){let u=v++;edges.push([0,u,2*i],[u,1,2*i+1])}let u=0;for(const c of clauses){let w=v++;for(const a of c)edges.push([u,w,a]);u=w}let a=v++,dead=v++,b=v++;edges.push([u,a,-1],[a,dead,2*n],[b,1,2*n]);return edges}
 let maskChecks=0,formulas=0;
 for(let f=0;f<256;f++){let cs=range(8).filter(i=>(f>>i)&1).map(i=>range(3).map(j=>2*j+((i>>j)&1)));let e=reduction(3,cs),h=complete(e,6),unsafe=false;
 for(let m=0;m<128;m++){let op=new Set(range(7).filter(j=>(m>>j)&1));let a=reach(e,op).has(1),b=reach(h,op).has(1);check(!a||b,"monotone completion");let expected=!op.has(6)&&cs.every(c=>c.some(g=>!op.has(g)))&&range(3).every(i=>op.has(2*i)||op.has(2*i+1));check((!a&&b)===expected,"mask equivalence");unsafe||=!a&&b;maskChecks++}
 let sat=range(8).some(m=>cs.every(c=>c.some(g=>((m>>(g>>1))&1)===(g&1))));check(unsafe===sat,"SAT reduction");formulas++}
 function labels(e){return [...new Set(e.map(a=>a[2]).filter(g=>g>=0))]}
 function safe(e,g){let es=e.filter(a=>a[2]===g),f=e.filter(a=>a[2]===g||a[2]===-1);return es.every(a=>{let r=reach(f,new Set(),a[0]);return es.every(b=>r.has(b[1]))})}
 let flowCalls=0,localBranches=0;
 function flowCut(edges,weights){let n=1+Math.max(1,...edges.flatMap(a=>a.slice(0,2))),A=[];let M=1+[...weights.values()].reduce((a,b)=>a+b,0),gate=new Map();
 for(const g of labels(edges)){let p=n++,q=n++;gate.set(g,[p,q]);A.push([p,q,weights.get(g)])}
 for(const [u,v,g] of edges)if(g<0)A.push([u,v,M]);else{const [p,q]=gate.get(g);A.push([u,p,M],[q,v,M])}
 let cap=range(n).map(()=>Array(n).fill(0));for(const [u,v,c] of A)cap[u][v]+=c;let total=0;let parent;
 while(true){parent=Array(n).fill(-1);parent[0]=0;let q=[0];for(let i=0;i<q.length&&parent[1]<0;i++){let u=q[i];for(let v=0;v<n;v++)if(parent[v]<0&&cap[u][v]>0){parent[v]=u;q.push(v)}}if(parent[1]<0)break;let c=Infinity;for(let v=1;v!==0;v=parent[v])c=Math.min(c,cap[parent[v]][v]);for(let v=1;v!==0;v=parent[v]){let u=parent[v];cap[u][v]-=c;cap[v][u]+=c}total+=c;if(total>=M)break}
 flowCalls++;if(total>=M)return {cost:Infinity,open:new Set()};let op=new Set([...gate].filter(([g,[p,q]])=>parent[p]>=0&&parent[q]<0).map(a=>a[0]));check(!reach(edges,op).has(1),"flow witness");return {cost:total,open:op}}
 function local(e,cost,pins){let fixed=new Map(pins),free=labels(e).filter(g=>!fixed.has(g));for(const g of free)if(cost.get(g)<0)fixed.set(g,1);let bad=labels(e).filter(g=>!fixed.has(g)&&!safe(e,g));let best={cost:Infinity,open:new Set()};
 for(let m=0;m<2**bad.length;m++){localBranches++;let fix=new Map(fixed);bad.forEach((g,i)=>fix.set(g,(m>>i)&1));let op=new Set([...fix].filter(a=>a[1]).map(a=>a[0]));let base=[...op].reduce((s,g)=>s+cost.get(g),0);let es=e.filter(a=>!op.has(a[2])).map(([u,v,g])=>[u,v,fix.has(g)?-1:g]);let w=new Map(labels(es).map(g=>[g,cost.get(g)]));let r=flowCut(es,w);if(base+r.cost<best.cost)best={cost:base+r.cost,open:new Set([...op,...r.open])}}
 return best}
 function forestSolve(mods,weights){let ls=mods.map(labels),inc=new Map();ls.forEach((a,i)=>a.forEach(g=>{if(!inc.has(g))inc.set(g,[]);inc.get(g).push(i)}));let seen=new Set(),open=new Set(),total=0;
 function varmsg(g,p){let children=inc.get(g).filter(i=>i!==p).map(i=>facmsg(i,g));return [0,1].map(b=>({cost:b*weights.get(g)+children.reduce((s,x)=>s+x[b].cost,0),open:new Set([...(b?[g]:[]),...children.flatMap(x=>[...x[b].open])])}))}
 function facmsg(i,p){check(!seen.has(i),"not forest");seen.add(i);let ch=new Map(ls[i].filter(g=>g!==p).map(g=>[g,varmsg(g,i)]));return (p===null?[null]:[0,1]).map(b=>{let base=0,w=new Map(),pin=new Map();if(p!==null){w.set(p,0);pin.set(p,b)}for(const [g,a] of ch){let [x,y]=a.map(z=>z.cost);if(x===Infinity&&y===Infinity)return {cost:Infinity,open:new Set()};if(x===Infinity){pin.set(g,1);base+=y;w.set(g,0)}else if(y===Infinity){pin.set(g,0);base+=x;w.set(g,0)}else{base+=x;w.set(g,y-x)}}let r=local(mods[i],w,pin);if(r.cost===Infinity)return r;let op=new Set(r.open);for(const [g,a] of ch)for(const h of a[r.open.has(g)?1:0].open)op.add(h);return {cost:base+r.cost,open:op}})}
 for(let i=0;i<mods.length;i++)if(!seen.has(i)){let r=facmsg(i,null)[0];total+=r.cost;for(const g of r.open)open.add(g)}
 if(total<Infinity){check(mods.every(e=>!reach(e,open).has(1)),"tree witness");check([...open].reduce((s,g)=>s+weights.get(g),0)===total,"tree cost")}
 return total}
 let seed=123456789;function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}
 let treeChecks=0,bruteMasks=0;
 for(let z=0;z<160;z++){let m=2+rnd(3),mods=[],weights=new Map(),g=m-1;
 for(let i=0;i<m;i++){let shared=[...(i>0?[i-1]:[]),...(i<m-1?[i]:[])],p=g++;let a=[...shared,p];let edges=[];let n=2;for(const h of a){let u=n++;edges.push([0,u,h],[u,1,a[rnd(a.length)]])}if(z%3===0)edges.push([0,1,-1]);if(z%5===0){let u=n++;edges.push([0,u,p],[u,1,p])}mods.push(edges)}
 for(let i=0;i<g;i++)weights.set(i,1+rnd(4));let ans=forestSolve(mods,weights),best=Infinity;for(let mask=0;mask<2**g;mask++){let op=new Set(range(g).filter(j=>(mask>>j)&1));if(mods.every(e=>!reach(e,op).has(1)))best=Math.min(best,[...op].reduce((s,j)=>s+weights.get(j),0));bruteMasks++}check(ans===best,"tree optimum");treeChecks++}
 let scale=[];for(const m of [8,32,128]){let mods=[],w=new Map();for(let i=0;i<m;i++){let g=3*i,a=g+1,b=g+2;mods.push([[0,2,g],[2,1,a]],[[0,2,b],[2,1,g]]);w.set(g,1);w.set(a,1);w.set(b,1)}let old=flowCalls,cost=forestSolve(mods,w);check(cost===m,"scale");scale.push({pairs:m,globalUnsafe:m,opt:cost,flowCalls:flowCalls-old})}
 return {formulas,maskChecks,treeChecks,bruteMasks,flowCalls,localBranches,scale}
};
console.log(JSON.stringify(run(),null,2));
