// Run with node. Exact source and projection comparisons.
function checkHardness(){
 let seed=2026120513;function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n}
 let stats={formulas:0,sat:0,unsat:0,sourceAssignments:0,selectorTrials:0,projectionPairs:0,arcScans:0,connected:0,verifiedOrientations:0,maxDegree:0,maxIsland:0,maxConflictComponent:0};
 function run(F,n){let C=[],copies=Array.from({length:n},()=>[]),nv=0;for(let cl of F){C.push(cl.map(([v,s])=>{let x=nv++;copies[v].push(x);return [x,s]}))}for(let cs of copies)if(cs.length>1)for(let i=0;i<cs.length;i++)C.push([[cs[i],0],[cs[(i+1)%cs.length],1]]);
 let occ=[],by=Array.from({length:nv},()=>[]),groups=C.map(cl=>cl.map(([v,s])=>{let i=occ.length;occ.push({v,s});by[v].push(i);return i})),b=occ.length,conf=Array.from({length:b},()=>new Set()),edges=[];
 for(let a of by)for(let i of a)for(let j of a)if(i<j&&occ[i].s!==occ[j].s){edges.push([i,j]);conf[i].add(j);conf[j].add(i)}
 let reps=by.map(a=>a.find(i=>conf[i].size<=1));if(reps.some(i=>i===undefined))throw Error("representative");
 for(let j=0;j<reps.length;j++){edges.push([reps[j],b+j]);if(j)edges.push([b+j-1,b+j])}
 let N=b+reps.length,inc=Array.from({length:N},()=>[]),adj=Array.from({length:N},()=>[]);edges.forEach(([u,v],i)=>{inc[u].push(2*i);inc[v].push(2*i+1);adj[u].push(v);adj[v].push(u)});let m=edges.length,bans=[],g=Array.from({length:2*(m+b)},()=>[]);for(let i=0;i<b;i++){let p=2*(m+i);inc[i].push(p);for(let l of inc[i])if(l!==p){bans.push([l,p]);g[l].push(p^1);g[p].push(l^1)}}
 let seen=new Set([0]),q=[0];for(let i=0;i<q.length;i++)for(let j of adj[q[i]])if(!seen.has(j)){seen.add(j);q.push(j)}if(seen.size!==N)throw Error("connectivity");stats.connected++;
 stats.maxDegree=Math.max(stats.maxDegree,...inc.map(x=>x.length));if(stats.maxDegree>3)throw Error("degree");stats.maxIsland=Math.max(stats.maxIsland,N);
 for(let i=0;i<b;i++){let p=2*(m+i),vis=new Set([p]),queue=[p];for(let k=0;k<queue.length;k++)for(let u of g[queue[k]]){stats.arcScans++;if(!vis.has(u)){vis.add(u);queue.push(u)}}if(vis.has(p^1))throw Error("unary");for(let j=0;j<b;j++){stats.projectionPairs++;if(vis.has(2*(m+j)+1)!==conf[i].has(j))throw Error("pair")}}
 for(let a of by)stats.maxConflictComponent=Math.max(stats.maxConflictComponent,a.length);
 let truth=false;for(let a=0;a<2**n;a++){stats.sourceAssignments++;if(F.every(cl=>cl.some(([v,s])=>(a>>v&1)===s))){truth=true;break}}
 let selected=new Set();function search(t){stats.selectorTrials++;if(t===groups.length)return true;for(let i of groups[t])if(![...conf[i]].some(j=>selected.has(j))){selected.add(i);if(search(t+1))return true;selected.delete(i)}return false}let sat=search(0);if(sat!==truth)throw Error("SAT mismatch");
 if(sat){let active=new Set();for(let i of selected)active.add(2*(m+i));edges.forEach(([u,v],i)=>{let endpoint=v>=b?v:u>=b?u:!selected.has(u)?u:v;if(endpoint<b&&selected.has(endpoint))throw Error("conflicting selection");active.add(2*i+(endpoint===v?1:0))});if(bans.some(([a,b])=>active.has(a)&&active.has(b)))throw Error("orientation");if(groups.some(cl=>cl.every(i=>!selected.has(i))))throw Error("clause cap");stats.verifiedOrientations++}
 stats.formulas++;stats[sat?"sat":"unsat"]++
 }
 let all=Array.from({length:8},(_,a)=>Array.from({length:3},(_,v)=>[v,a>>v&1]));
 for(let mask=1;mask<256;mask++)run(all.filter((_,i)=>mask>>i&1),3);
 for(let t=0;t<150;t++){let n=3+rand(4),F=[];for(let j=0;j<2+rand(12);j++){let vs=[];while(vs.length<3){let v=rand(n);if(!vs.includes(v))vs.push(v)}F.push(vs.map(v=>[v,rand(2)]))}run(F,n)}
 return stats
}
console.log(JSON.stringify(checkHardness(),null,2));
// Recorded: {"formulas":405,"sat":404,"unsat":1,"sourceAssignments":845,"selectorTrials":2366865,"projectionPairs":724651,"arcScans":47389,"connected":405,"verifiedOrientations":404,"maxDegree":3,"maxIsland":132,"maxConflictComponent":3}