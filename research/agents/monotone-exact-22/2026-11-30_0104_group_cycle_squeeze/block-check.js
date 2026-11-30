// Reproduce finite test: node check.js. Brute-force base optima are test-only.
function run(){
const assert=(v)=>{if(!v)throw Error("assert")};let seed=20261130;function rnd(n){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n}
function solve(n,E,q,target){
 const G=2**q,L=n*G,w=Array(G).fill(null),adj=Array.from({length:n},()=>[]);E.forEach((e,i)=>adj[e.u].push(i));
 for(let root=0;root<n;root++){
  const d=Array(L).fill(Infinity),p=Array(L).fill(null),used=Array(L).fill(false);d[root*G]=0;
  for(let j=0;j<L;j++){let a=-1;for(let i=0;i<L;i++)if(!used[i]&&(a<0||d[i]<d[a]))a=i;if(a<0||!isFinite(d[a]))break;used[a]=true;for(let i of adj[Math.floor(a/G)]){let e=E[i],b=e.v*G+((a%G)^e.g),z=d[a]+e.c;if(z<d[b]){d[b]=z;p[b]=[a,i]}}}
  for(let g=1;g<G;g++){let a=root*G+g;if(!isFinite(d[a])||(w[g]&&w[g].cost<=d[a]))continue;let path=[];while(a!==root*G){assert(p[a]);path.push(p[a][1]);a=p[a][0]}w[g]={cost:d[root*G+g],path:path.reverse()}}
 }
 const d=Array(G).fill(Infinity),p=Array(G).fill(null),used=Array(G).fill(false);d[0]=0;
 for(let j=0;j<G;j++){let a=-1;for(let i=0;i<G;i++)if(!used[i]&&(a<0||d[i]<d[a]))a=i;if(a<0||!isFinite(d[a]))break;used[a]=true;for(let g=1;g<G;g++)if(w[g]&&d[a]+w[g].cost<d[a^g]){d[a^g]=d[a]+w[g].cost;p[a^g]=[a,g]}}
 if(!isFinite(d[target]))return {lb:null,exact:true,path:[],cycles:0};
 // Split each projected walk into simple directed cycles, then cancel dependent subsets.
 let t=target,cycles=[];while(t){const path=w[p[t][1]].path;let verts=[E[path[0]].u],stack=[];for(let i of path){assert(verts.at(-1)===E[i].u);let pos=verts.indexOf(E[i].v);if(pos<0){stack.push(i);verts.push(E[i].v)}else{const c=stack.slice(pos).concat(i);cycles.push({path:c,g:c.reduce((a,j)=>a^E[j].g,0)});stack.length=pos;verts.length=pos+1}}assert(stack.length===0);t=p[t][0]}
 let keep=[];for(const c of cycles){let span=new Map([[0,[]]]);for(let j=0;j<keep.length;j++)for(const [g,s] of [...span])span.set(g^keep[j].g,s.concat(j));if(span.has(c.g)){const remove=new Set(span.get(c.g));keep=keep.filter((_,i)=>!remove.has(i))}else keep.push(c)}
 assert(keep.length<=q);assert(keep.reduce((a,c)=>a^c.g,0)===target);
 const path=keep.flatMap(c=>c.path);assert(path.reduce((a,i)=>a+E[i].c,0)===d[target]);const counts=Array(E.length).fill(0);path.forEach(i=>counts[i]++);
 return {lb:d[target],exact:counts.every((c,i)=>c<=E[i].cap),path,cycles:keep.length};
}
function formulaCase(k,q){
 let pairs=[];for(let j=0;j<3;j++){let p=Array.from({length:k},(_,i)=>i);for(let i=k-1;i>0;i--){let a=rnd(i+1);[p[a],p[i]]=[p[i],p[a]]}for(let i=0;i<k;i++)pairs.push([i,k+p[i]])}
 const n=pairs.length,G=2**q,scopes=Array.from({length:2*k},()=>[]);pairs.forEach(([u,v],i)=>{scopes[u].push(i);scopes[v].push(i)});assert(scopes.every(s=>s.length===3&&new Set(s).size===3));
 if(new Set(scopes.map(s=>s.join(","))).size!==scopes.length)return null;
 const labels=pairs.map(()=>rnd(G)),guard=pairs.map(()=>rnd(5)===0?rnd(2):-1);
 const energy=x=>scopes.reduce((a,s)=>{let v=s.reduce((z,i)=>z+(x>>i&1),0);return a+ +(v===0||v===3)},0);
 const group=x=>labels.reduce((s,g,i)=>s^((x>>i&1)?g:0),0);
 const opt=Array(G).fill(Infinity);let best=-1,bv=Infinity,checked=0;
 for(let x=0;x<(1<<n);x++){if(guard.some((g,i)=>g>=0&&g!==(x>>i&1)))continue;checked++;let e=energy(x),g=group(x);opt[g]=Math.min(opt[g],e);if(e<bv){bv=e;best=x}}
 assert(best>=0);const source=2*k,sink=source+1,V=sink+1,d=Array(2*k).fill(0),raw=[];
 function arc(u,v,c,g,f,cap,edge=-1){if(f<cap)raw.push({u,v,c,g,cap:cap-f,edge});if(f>0)raw.push({u:v,v:u,c:-c,g,cap:f,edge})}
 pairs.forEach(([u,v],i)=>{let f=best>>i&1;d[u]+=f;d[v]+=f;if(guard[i]<0)arc(u,v,0,labels[i],f,1,i)});
 for(let u=0;u<2*k;u++)for(let j=0;j<3;j++)arc(u<k?source:u,u<k?u:sink,j-1,0,+(j<d[u]),1);
 arc(sink,source,0,0,d.slice(0,k).reduce((a,b)=>a+b,0),n);
 let pot=Array(V).fill(0);for(let j=0;j<V;j++)for(const e of raw)pot[e.v]=Math.min(pot[e.v],pot[e.u]+e.c);
 const E=raw.map(e=>({...e,c:e.c+pot[e.u]-pot[e.v]}));assert(E.every(e=>e.c>=0));
 let exact=0,unknown=0,infeasible=0,strict=0,sat=0,unsat=0;
 for(let g=0;g<G;g++){const a=solve(V,E,q,g^group(best)),truth=opt[g];if(truth===0)sat++;else unsat++;
 if(a.lb===null){assert(truth===Infinity);infeasible++;continue}assert(bv+a.lb<=truth);
 if(a.exact){assert(bv+a.lb===truth);let x=best;for(const i of a.path)if(E[i].edge>=0)x^=1<<E[i].edge;assert(group(x)===g&&energy(x)===truth&&!guard.some((z,i)=>z>=0&&z!==(x>>i&1)));exact++}
 else{unknown++;if(bv+a.lb<truth)strict++}}
 return {checked,exact,unknown,infeasible,strict,sat,unsat};
}
const results={};for(let q=1;q<=3;q++){let z={cases:0,rejected:0,checked:0,exact:0,unknown:0,infeasible:0,strict:0,sat:0,unsat:0};for(let i=0;i<90;i++){let a=formulaCase(2+i%3,q);if(a){z.cases++;for(let k in a)z[k]+=a[k]}else z.rejected++}results[q]=z}
const E=[{u:0,v:1,c:0,g:0,cap:1},{u:1,v:0,c:0,g:1,cap:1},{u:1,v:0,c:0,g:2,cap:1},{u:2,v:3,c:5,g:3,cap:1},{u:3,v:2,c:0,g:0,cap:1}];const a=solve(4,E,2,3);assert(a.lb===0&&!a.exact);results.counterexample={relaxed:a.lb,actual:5,capacityReplay:a.exact};
// Rank-one cycle-block controls: petals share vertex 0, but have disjoint arc capacities.
let blockQueries=0;for(let q=2;q<=4;q++)for(let b=2;b<=7;b++){
 const G=2**q,E=[],costs=[],labels=[];
 for(let i=1;i<=b;i++){const g=1+rnd(G-1),c=rnd(7);labels.push(g);costs.push(c);E.push({u:0,v:i,g:0,c:0,cap:1},{u:i,v:0,g,c,cap:1},{u:i,v:0,g,c:c+1,cap:1})}
 let truth=Array(G).fill(Infinity);for(let x=0;x<2**b;x++){let g=0,c=0;for(let i=0;i<b;i++)if(x>>i&1){g^=labels[i];c+=costs[i]}truth[g]=Math.min(truth[g],c)}
 for(let g=0;g<G;g++){const a=solve(b+1,E,q,g);assert(a.exact);assert(a.lb===null?truth[g]===Infinity:a.lb===truth[g]);blockQueries++}
}results.rankOneBlockQueries=blockQueries;

return results;
}
console.log(JSON.stringify(run(),null,2));
