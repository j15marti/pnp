"use strict";
function pinnedAudit(){
const ok=(b,m)=>{if(!b)throw Error(m)};
const fixtures=[
{sha256:"6569ca04d1691fed827aed175898aa7ba3d8a192cc29b2e2c73fcee37071f2d1",C:[[0,1,11],[0,1,7],[3,4,10],[2,3,4],[2,3,10],[7,8,9],[5,6,7],[2,6,8],[4,6,10],[5,8,9],[1,9,11],[0,5,11]],rot:[[12,23,13],[12,13,19],[15,22,16],[14,15,16],[22,15,14],[21,20,19],[19,18,17],[20,14,18],[16,22,18],[17,20,21],[13,23,21],[17,23,12],[0,1,11],[1,0,10],[7,4,3],[3,4,2],[2,8,3],[6,9,11],[8,6,7],[5,6,1],[9,7,5],[10,9,5],[8,2,4],[11,10,0]],tree:{c:0,children:[{v:0,t:{c:5,children:[{v:6,t:{c:8,children:[]}},{v:9,t:{c:7,children:[]}}]}},{v:1,t:{c:11,children:[]}},{v:11,t:{c:1,children:[]}}]}},
{sha256:"9cea5cce9422c80c4c32fa38d0b304af864a75f5c1520c6d501684a15a2a4a5e",C:[[0,1,4],[1,2,6],[0,3,4],[0,1,2],[7,10,15],[5,7,14],[5,7,8],[5,8,12],[6,8,10],[4,12,17],[6,9,11],[11,13,16],[10,11,13],[12,14,17],[13,15,16],[14,15,16],[3,9,17],[2,3,9]],rot:[[18,22,19],[24,20,19],[18,21,22],[19,20,18],[25,33,28],[23,32,25],[26,23,25],[30,23,26],[24,26,28],[30,22,35],[27,24,29],[29,31,34],[28,31,29],[32,30,35],[31,33,34],[33,32,34],[21,27,35],[20,27,21],[0,3,2],[1,3,0],[3,1,17],[2,17,16],[9,0,2],[6,7,5],[10,1,8],[5,4,6],[8,7,6],[16,17,10],[4,12,8],[12,11,10],[13,7,9],[11,12,14],[15,5,13],[14,4,15],[15,11,14],[9,16,13]],tree:{c:0,children:[{v:0,t:{c:2,children:[{v:17,t:{c:6,children:[{v:8,t:{c:5,children:[{v:5,t:{c:12,children:[]}}]}}]}}]}},{v:2,t:{c:1,children:[{v:1,t:{c:9,children:[]}}]}},{v:3,t:{c:3,children:[{v:16,t:{c:4,children:[]}}]}}]}}
];
let results=[];
for(const F of fixtures){const {C,rot,tree}=F,n=C.length,all=(1<<n)-1,cm=C.map(a=>a.reduce((m,c)=>m|(1<<c),0));let certNodes=0;
function verify(t,m){certNodes++;ok(m!==all&&!(m>>t.c&1),"invalid negative leaf");let elig=C.map((a,v)=>a.includes(t.c)&&!(cm[v]&m)?v:-1).filter(v=>v>=0);ok(elig.join()===t.children.map(o=>o.v).sort((a,b)=>a-b).join(),"missing child");for(const o of t.children)verify(o.t,m|cm[o.v])}verify(tree,0);
for(let i=0;i<n;i++)ok(C[i].join()===rot[i].map(v=>v-n).sort((a,b)=>a-b).join(),"source");
for(let i=0;i<2*n;i++){ok(rot[i].length===3&&new Set(rot[i]).size===3,"cubic");for(const j of rot[i])ok((i<n)!==(j<n)&&rot[j].includes(i),"incidence")}
let seen=new Set(),faces=[];for(let i=0;i<2*n;i++)for(let j of rot[i]){if(seen.has(i+":"+j))continue;let a=i,b=j,f=[];do{ok(!seen.has(a+":"+b),"repeat");seen.add(a+":"+b);f.push(a);let k=rot[b][(rot[b].indexOf(a)+1)%3];a=b;b=k}while(a!==i||b!==j);ok(new Set(f).size===f.length,"facial cycle");faces.push(f)}ok(faces.length===n+2,"Euler");
let D=rot.slice(n).map(v=>v.map(i=>1<<i)),E=0,edges=[],long=new Set();
for(let f of faces){let v=f.filter(x=>x<n),k=v.length,id=D.length;E+=Math.floor(k/2)-1;if(k>3)long.add(id);let dom=[];for(let m=0;m<1<<k;m++){let w=0,good=true;for(let i=0;i<k;i++)if(m>>i&1){if(m>>((i+1)%k)&1)good=false;w|=1<<v[i]}if(good)dom.push(w)}D.push(dom);for(let i=0;i<f.length;i++)if(f[i]>=n)edges.push([f[i]-n,id,(1<<f[(i+1)%f.length])|(1<<f[(i+f.length-1)%f.length])])}
let q=8*E+7,counts={branches:0,longEdgeRejected:0,nontrivialBranches:0,contractedFaces:0,searchNodes:0,emptyDomains:0};let classes=new Map();let colors=edges.map(([a,b])=>{let key=a+","+b;if(!classes.has(key))classes.set(key,classes.size%q);return classes.get(key)});
for(let t=0;t<q;t++){counts.branches++;let selected=edges.filter((e,i)=>colors[i]===t);if(selected.some(e=>long.has(e[1]))){counts.longEdgeRejected++;continue}counts.nontrivialBranches++;let domains=D.map(a=>a.slice()),adj=domains.map(()=>[]);for(let [a,b,m] of selected){domains[b]=domains[b].filter(x=>x);adj[a].push([b,m]);adj[b].push([a,m])}
let owner=domains.map(()=>-1),states=[];for(let i=0;i<domains.length;i++)if(owner[i]===-1){let group=[i],g=states.length;owner[i]=g;for(let a of group)for(let [b] of adj[a])if(owner[b]===-1){owner[b]=g;group.push(b)}let vals=[];for(let x of domains[i]){let a=new Map([[i,x]]);let queue=[i],good=true;for(let u of queue)for(let [v,m] of adj[u]){let poss=domains[v].filter(y=>(a.get(u)&m)===(y&m));ok(poss.length<=1,"injectivity");if(!poss.length||(a.has(v)&&a.get(v)!==poss[0])){good=false;break}if(!a.has(v)){a.set(v,poss[0]);queue.push(v)}}if(good)vals.push(a)}states.push(vals)}
counts.contractedFaces+=domains.length-states.length;let inter=states.map(()=>[]);for(let [a,b,m] of edges){let i=owner[a],j=owner[b];if(i===j)states[i]=states[i].filter(s=>(s.get(a)&m)===(s.get(b)&m));else{inter[i].push([j,a,b,m]);inter[j].push([i,b,a,m])}}
if(states.some(a=>!a.length)){counts.emptyDomains++;continue}let assigned=states.map(()=>null);
function solve(k){counts.searchNodes++;if(k===states.length)return true;let i=-1,opts=null;for(let j=0;j<states.length;j++)if(assigned[j]===null){let a=states[j].filter(s=>inter[j].every(([v,a,b,m])=>assigned[v]===null||(s.get(a)&m)===(assigned[v].get(b)&m)));if(opts===null||a.length<opts.length){i=j;opts=a}}for(let s of opts){assigned[i]=s;if(solve(k+1))return true;assigned[i]=null}return false}
ok(!solve(0),"false SAT");
}results.push({n,E,N:8*JSON.stringify(C).length,sha256:F.sha256,certificateNodes:certNodes,...counts})}
return results;
}
console.log(JSON.stringify(pinnedAudit(),null,2));
