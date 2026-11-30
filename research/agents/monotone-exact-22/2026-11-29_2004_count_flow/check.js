function run(){
 const ok=(x,m)=>{if(!x)throw Error(m)}, cost=d=>+(d===0||d===3);
 function make(h,ell){let v=2*h, edges=[],g=0;for(let i=0;i<h;i++)for(let j=0;j<3;j++){let a=i,b=h+(i+j)%h;for(let k=0;k<ell;k++){let u=v++,w=v++;edges.push([a,u],[u,w],[u,w]);a=w;g++}edges.push([a,b])}let inc=Array.from({length:v},()=>[]);edges.forEach(([a,b],i)=>{inc[a].push(i+1);inc[b].push(i+1)});let C=inc.flatMap(a=>[a,a.map(x=>-x)]);return {C,n:edges.length,g}}
 function recognize(C,n){let keys=new Set(),positive=[],negative=new Set(),occ=Array.from({length:n},()=>[0,0]);for(let c of C){if(c.length!==3||new Set(c.map(Math.abs)).size!==3)return null;let key=c.slice().sort((a,b)=>a-b).join(",");if(keys.has(key))return null;keys.add(key);for(let x of c){if(!x||Math.abs(x)>n)return null;occ[Math.abs(x)-1][+(x<0)]++}if(c.every(x=>x>0))positive.push(c);else if(c.every(x=>x<0))negative.add(c.map(x=>-x).sort((a,b)=>a-b).join(","));else return null;}if(!occ.every(x=>x[0]===2&&x[1]===2)||positive.length!==negative.size||!positive.every(c=>negative.has(c.slice().sort((a,b)=>a-b).join(","))))return null;
 let inc=Array.from({length:n},()=>[]);positive.forEach((c,v)=>c.forEach(x=>inc[x-1].push(v)));if(!inc.every(a=>a.length===2&&a[0]!==a[1]))return null;
 let adj=positive.map(c=>c.map(x=>inc[x-1].find(y=>y!==inc[x-1][0]) )); // replace with correct neighbors below
 adj=positive.map((c,v)=>c.map(x=>inc[x-1].find(w=>w!==v)));
 let color=Array(positive.length).fill(-1);for(let v=0;v<color.length;v++)if(color[v]<0){color[v]=0;let q=[v];for(let i=0;i<q.length;i++){let a=q[i];for(let b of adj[a]){if(color[b]<0){color[b]=1-color[a];q.push(b)}else if(color[b]===color[a])return null}}}
 let pairs=new Map();inc.forEach(([a,b],e)=>{let key=[a,b].sort((x,y)=>x-y).join(",");if(!pairs.has(key))pairs.set(key,[]);pairs.get(key).push(e)});
 let gadgets=[...pairs.values()].filter(x=>x.length===2);return {inc,color,gadgets,positive,n};
 }
 function energy(G,x){let deg=G.positive.map(c=>c.reduce((a,b)=>a+x[b-1],0));return deg.reduce((a,b)=>a+cost(b),0)}
 function minflow(G,guard){let v=G.color.length,s=v,t=v+1,V=v+2,es=[],fixed=Array(v).fill(0),free=Array(v).fill(0),x=Array(G.n).fill(0),idx=Array(G.n).fill(-1),ledger={scans:0,relax:0,augment:0,certificateScans:0};
 const add=(a,b,c,cap=1)=>{let i=es.length;es.push({a,b,c,cap},{a:b,b:a,c:-c,cap:0});return i};
 for(let i=0;i<G.n;i++){let [a,b]=G.inc[i];if(G.color[a]===1)[a,b]=[b,a];if(guard.has(i)){x[i]=guard.get(i);fixed[a]+=x[i];fixed[b]+=x[i]}else{free[a]++;free[b]++;idx[i]=add(a,b,0)}}
 for(let i=0;i<v;i++)for(let j=1;j<=free[i];j++){let c=cost(fixed[i]+j)-cost(fixed[i]+j-1);if(G.color[i]===0)add(s,i,c);else add(i,t,c)}
 let objective=fixed.reduce((a,b)=>a+cost(b),0);
 for(;;){let d=Array(V).fill(Infinity),p=Array(V).fill(-1);d[s]=0;for(let j=0;j<V-1;j++){let change=false;for(let i=0;i<es.length;i++){ledger.scans++;let e=es[i];if(e.cap&&d[e.a]+e.c<d[e.b]){d[e.b]=d[e.a]+e.c;p[e.b]=i;ledger.relax++;change=true}}if(!change)break}if(!(d[t]<0))break;objective+=d[t];ledger.augment++;let a=t,h=0;while(a!==s){ok(++h<=V&&p[a]>=0,"path");let i=p[a],e=es[i];e.cap--;es[i^1].cap++;a=e.a}}
 for(let i=0;i<G.n;i++)if(idx[i]>=0)x[i]=es[idx[i]^1].cap;
 ok(energy(G,x)===objective,"primal objective");let flow=ledger.augment;add(t,s,0,G.n-flow);if(flow) add(s,t,0,flow);
 // No negative residual cycle: all-source shortest potentials, including return arc.
 let d=Array(V).fill(0);for(let j=0;j<V;j++){let change=false;for(let e of es){ledger.certificateScans++;if(e.cap&&d[e.a]+e.c<d[e.b]){d[e.b]=d[e.a]+e.c;change=true}}if(!change)break;ok(j<V-1,"negative cycle")}
 for(let e of es)if(e.cap)ok(e.c+d[e.a]-d[e.b]>=0,"dual");
 return {objective,x,ledger,arcs:es.length};
 }
 let gadget=[];for(let a=0;a<2;a++)for(let b=0;b<2;b++){let h=[0,0,0];for(let u=0;u<2;u++)for(let w=0;w<2;w++)h[+(a===u&&a===w)+ +(b===u&&b===w)]++;gadget.push({a,b,h})}
 let small=[],totalWords=0,cellChecks=0;
 for(let [h,l] of [[1,1],[3,0],[4,0]]){let B=make(h,l),G=recognize(B.C,B.n);ok(G,"recognized");let guards=[new Map(),new Map(G.positive[0].map(x=>[x-1,0])),new Map(G.positive[0].map((x,i)=>[x-1,i%2])),new Map([[0,1],[1,0]])];for(let guard of guards){let hist=Array(G.color.length+1).fill(0);for(let i=0;i<2**B.n;i++){let x=Array.from({length:B.n},(_,j)=>(i>>j)&1);if([...guard].every(([j,b])=>x[j]===b)){hist[energy(G,x)]++;totalWords++}}let R=minflow(G,guard);ok(hist.findIndex(x=>x>0)===R.objective,"exhaustive min");for(let e=0;e<hist.length;e++)if(hist[e]){ok(hist[e]>=2**Math.max(0,G.gadgets.length-guard.size-e),"exact energy floor");cellChecks++}small.push({h,l,n:B.n,guard:[...guard],opt:R.objective,count:hist[0],hist,ledger:R.ledger})}}
 let growing=[];for(let h of [3,4,8,16,32]){let B=make(h,h<=4?3:2),G=recognize(B.C,B.n);ok(G&&G.gadgets.length===B.g,"g");let dimacs=`p cnf ${B.n} ${B.C.length}\n`+B.C.map(c=>c.join(" ")+" 0\n").join("");let rows=[];for(let guard of [new Map(),new Map(G.positive[0].map(x=>[x-1,0])),new Map(G.positive[0].map((x,i)=>[x-1,i%2]))]){let R=minflow(G,guard);ok(R.objective<=2*guard.size,"min bound");let L=Math.ceil(2*Math.log2(B.n));rows.push({guard:[...guard],opt:R.objective,zeroCountStatus:R.objective>0?"0":G.gadgets.length-guard.size>=L?"K":"not certified",allCumulativeSaturation:G.gadgets.length-3*guard.size>=L,ledger:R.ledger,arcs:R.arcs})}growing.push({h,n:B.n,m:B.C.length,N:8*dimacs.length,g:G.gadgets.length,rows})}
 return {gadget,small,totalWords,cellChecks,growing};
}
console.log(JSON.stringify(run(),null,2));
