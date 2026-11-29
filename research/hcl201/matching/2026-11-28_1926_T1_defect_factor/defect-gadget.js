
function graph(C,pins,def){
 let A=[],cost=[],occ=new Map(),ds=[],local=[],ct={calls:0,match:0},cap=10000000;
 const node=()=>{A.push([]);return A.length-1},edge=(a,b,c=0)=>{A[a].push(b);A[b].push(a);cost.push([a,b,c])};
 for(let i=0;i<C.length;i++){
 let lit=[],m=node(),d=node();ds.push(d);
 for(let l of C[i]){let x=Math.abs(l),s=Number(l<0);if(pins.has(x)&&!(pins.get(x)^s))continue;let v=node();lit.push(v);if(!pins.has(x)){if(!occ.has(x))occ.set(x,[]);occ.get(x).push([v,s])}}
 const L=lit.concat(def===null||def.has(i)?[d]:[]);
 for(let v of lit)edge(m,v);
 for(let j=0;j<L.length;j++)for(let k=j+1;k<L.length;k++)edge(L[j],L[k],Number(L[j]===d||L[k]===d));
 local.push({m,d,lit});
 }
 for(let [x,O] of occ){if(O.length!==2)throw Error("unfixed multiplicity");let [[a,s],[b,t]]=O;if(s===t)edge(a,b);else{let v=node();edge(v,a);edge(v,b)}}
 const outside=ds.filter((_,i)=>def===null||!def.has(i));if(A.length%2)outside.push(node());
 for(let j=0;j<outside.length;j++)for(let k=j+1;k<outside.length;k++)edge(outside[j],outside[k]);
 return {A,cost,occ,local,ds,ct,cap,pins};
}
function query(C,pins,def){
 const G=graph(C,pins,def),{A,ct,cap}=G;
 function match(A,del=-1){ct.calls++;let n=A.length,m=Array(n).fill(-1),p,b,used,bl;
 function lca(a,c){let s=new Set();while(true){a=b[a];s.add(a);if(m[a]===-1)break;a=p[m[a]]}while(true){c=b[c];if(s.has(c))return c;c=p[m[c]]}}
 function mark(v,B,x){while(b[v]!==B){bl[b[v]]=bl[b[m[v]]]=true;p[v]=x;x=m[v];v=p[m[v]]}}
 function find(root){used=Array(n).fill(false);p=Array(n).fill(-1);b=Array.from({length:n},(_,i)=>i);let Q=[root];used[root]=true;for(let v of Q)for(let u of A[v]){ct.match++;if(ct.match>cap)throw Error("CAP");if(u===del||b[v]===b[u]||m[v]===u)continue;if(u===root||(m[u]!==-1&&p[m[u]]!==-1)){let B=lca(v,u);bl=Array(n).fill(false);mark(v,B,u);mark(u,B,v);for(let i=0;i<n;i++)if(i!==del&&bl[b[i]]){b[i]=B;if(!used[i]){used[i]=true;Q.push(i)}}}else if(p[u]===-1){p[u]=v;if(m[u]===-1)return u;u=m[u];used[u]=true;Q.push(u)}}return -1}
 for(let i=0;i<n;i++)if(i!==del&&m[i]===-1){let v=find(i);while(v!==-1){let j=p[v],nv=j===-1?-1:m[j];m[v]=j;if(j!==-1)m[j]=v;v=nv}}
 return m}
 
 let m=match(A),perfect=m.every((v,i)=>v>=0&&m[v]===i&&A[i].includes(v));
 if(!perfect)return {yes:false,ct,n:A.length,e:G.cost.length};
 let x=new Map(pins);
 for(let [v,O] of G.occ){let [a,s]=O[0],row=G.local.find(r=>r.lit.includes(a)),inside=m[a]===row.m||row.lit.includes(m[a])||m[a]===row.d;x.set(v,Number(inside)^s)}
 let even=[];for(let i=0;i<C.length;i++){let k=C[i].reduce((n,l)=>n+Number(x.get(Math.abs(l))===Number(l>0)),0);if(!k)throw Error("false lift");if(k%2===0)even.push(i)}
 if(even.length!==def.size||even.some(i=>!def.has(i)))throw Error("defect lift");
 return {yes:true,ct,n:A.length,e:G.cost.length,x:[...x],matching:m,even}
}
function exact(C){
 let V=sort(C.flatMap(c=>c.map(Math.abs))),deg=new Map(V.map(v=>[v,C.flat().filter(l=>Math.abs(l)===v).length])),H=V.filter(v=>deg.get(v)!==2);
 let pos=new Map(V.map((v,i)=>[v,i])),compiled=C.map(c=>c.map(l=>[1<<pos.get(Math.abs(l)),Number(l>0)])),min=Array(2**H.length).fill(C.length+1),minword=Array(min.length).fill(-1),tables=Array.from({length:min.length},()=>[]),ops=0,allmin=C.length+1,feasible=0;
 if(V.length>20||H.length>8)throw Error("control cap");
 for(let w=0;w<2**V.length;w++){let e=0,ok=true;for(let row of compiled){let k=0;for(let [b,s] of row){ops++;k+=Number(Number(!!(w&b))===s)}if(!k){ok=false;break}e+=Number(k%2===0)}if(!ok)continue;feasible++;let t=H.reduce((q,v,i)=>q+(((w>>pos.get(v))&1)<<i),0);if(e<min[t]){min[t]=e;minword[t]=w;tables[t]=[]}if(e===min[t])tables[t].push(w);allmin=Math.min(allmin,e)}
 let tests=[],calls=0,matchVisits=0,certs=[];
 // Exact decision queries for defect count 0 and 1; when direct min>1 do not claim a matching optimum.
 for(let t=0;t<min.length;t++){let pins=new Map(H.map((v,i)=>[v,t>>i&1])),found=null,zero=query(C,pins,new Set());calls++;matchVisits+=zero.ct.match;
 if(zero.yes)found={k:0,def:[],q:zero};else for(let j=0;j<C.length;j++){let q=query(C,pins,new Set([j]));calls++;matchVisits+=q.ct.match;if(q.yes){found={k:1,def:[j],q};break}}
 if((found?.k??2)!==Math.min(min[t],2))throw Error("matching/reference mismatch");
 tests.push({tag:t,exactMin:min[t]===C.length+1?null:min[t],found:found?.k??null});
 if(found)certs.push({tag:t,def:found.def,matching:found.q.matching,x:found.q.x,n:found.q.n,e:found.q.e});
 }
 return {V,H,min:min.map(x=>x===C.length+1?null:x),minword,allmin:allmin===C.length+1?null:allmin,feasible,ops,calls,matchVisits,tests,certs,minimumOneWords:tables.flatMap((t,i)=>min[i]===1?t:[])};
}
function semijoin(G){
 let rows=G.map(g=>g.minimumOneWords.slice()),E=[],checks=0,deletions=[],peak=rows.reduce((s,r)=>s+r.length,0),iterations=0;
 for(let i=0;i<G.length;i++)for(let j=i+1;j<G.length;j++){let a=G[i].V.filter(v=>G[j].V.includes(v));if(!a.length)continue;E.push([i,j,a.map(v=>G[i].V.indexOf(v)),a.map(v=>G[j].V.indexOf(v))])}
 let project=(w,p)=>{let z=0;for(let j=0;j<p.length;j++){checks++;z|=((w>>p[j])&1)<<j}return z};
 let change=true;while(change){change=false;iterations++;for(let [i,j,p,q] of E){for(let [a,b,u,v] of [[i,j,p,q],[j,i,q,p]]){let S=new Set(rows[b].map(w=>project(w,v))),old=rows[a],next=old.filter(w=>S.has(project(w,u)));if(next.length<old.length){deletions.push([a,b,old.length-next.length]);rows[a]=next;change=true}}}}
 return {initial:peak,final:rows.reduce((s,r)=>s+r.length,0),counts:rows.map(r=>r.length),edges:E.length,checks,iterations,deletions,empty:rows.some(r=>!r.length)}
}
function run(G){let results=G.map(g=>({...exact(g.clauses),ids:g.ids,clauses:g.clauses}));let J=semijoin(results);
 let seed=23;function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n}
 let controls=[];for(let k=0;k<36;k++){let m=2+2*(k%4),C=Array.from({length:m},()=>[]),ports=Array.from({length:3*m},(_,i)=>Math.floor(i/3));for(let i=ports.length-1;i>0;i--){let j=rnd(i+1);[ports[i],ports[j]]=[ports[j],ports[i]]}for(let i=0;i<ports.length;i+=2){let v=i/2+1;C[ports[i]].push(rnd(2)?v:-v);C[ports[i+1]].push(rnd(2)?v:-v)}let r=exact(C);controls.push({C,...r})}
 for(let C of [[[1],[-1]],[[1],[1]],[[1,1,1],[-1,-1,-1]],[[1,2],[-1,-2]]])controls.push({C,...exact(C)});
 return {results,J,controls};
}

// Evaluate after pinned check.js. run(intake[1].groups).
