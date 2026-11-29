const P=require("../2026-11-29_FP75_cut_routing/pilot.js");
function cutContract(J,cap=2000,onlySingleton=false){
 let E=J.edges.map(e=>e.slice()),C=J.C,live=new Set(E.flatMap(e=>e.slice(0,2))),trace=[],reads=0,queries=0,failed=0,single=0,strict=0,weak=0,stalled=false;
 function adj(){let a=Array.from({length:J.n},()=>[]),d=new Array(J.n).fill(0);E.forEach(([u,v,w],i)=>{a[u].push(i);a[v].push(i);d[u]+=w;d[v]+=w});return [a,d]}
 function mincut(i){queries++;let [s,t,w]=E[i],a=Array.from({length:J.n},()=>[]),res=E.map(e=>[e[2],e[2]]);E.forEach(([u,v],j)=>{if(i!==j){a[u].push([j,0,v]);a[v].push([j,1,u])}});let val=0;
 while(val<=w){let pr=new Array(J.n).fill(null),q=[s];pr[s]=[-1,-1,-1];for(let k=0;k<q.length&&!pr[t];k++){let u=q[k];for(let [j,d,v] of a[u]){reads++;if(res[j][d]>0&&!pr[v]){pr[v]=[u,j,d];q.push(v)}}}
 if(!pr[t])return q;let f=w+1-val;for(let v=t;v!==s;){let [u,j,d]=pr[v];f=Math.min(f,res[j][d]);v=u}for(let v=t;v!==s;){let [u,j,d]=pr[v];res[j][d]-=f;res[j][1-d]+=f;v=u}val+=f}
 failed++;return null}
 function checkCut(i,D){let S=new Set(D),[u,v,w]=E[i];if(S.has(u)===S.has(v))throw Error("invalid separation");let cost=0;E.forEach(([a,b,w],j)=>{if(i!==j&&S.has(a)!==S.has(b))cost+=w});if(cost>w)throw Error("invalid cut bound");return cost}
 function merge(i,D,kind){let [u,v,w,s]=E[i],cost=checkCut(i,D),oldC=C,oldEdges=E.length;let map=new Map();for(let [a,b,q,t] of E){if(a===v){a=u;t^=s}if(b===v){b=u;t^=s}if(a===b){if(t)C+=q;continue}if(a>b)[a,b]=[b,a];let k=a+","+b;if(!map.has(k))map.set(k,[0,0]);map.get(k)[t]+=q}E=[];for(let [k,[a,b]] of map){C+=Math.min(a,b);if(a!==b){let [u,v]=k.split(",").map(Number);E.push([u,v,Math.abs(a-b),Number(b>a)])}}E.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);live.delete(v);trace.push({edge:[u,v,w,s],cut:D.slice().sort((a,b)=>a-b),cost,kind,offsetBefore:oldC,offsetAfter:C,edgesBefore:oldEdges,edgesAfter:E.length});if(cost<w)strict++;else weak++;if(kind==="singleton")single++}
 while(E.length){let [a,d]=adj(),i=E.findIndex(([u,v,w])=>d[u]-w<=w||d[v]-w<=w);if(i>=0){let [u,v,w]=E[i];merge(i,[d[u]-w<=w?u:v],"singleton");continue}
 if(onlySingleton){stalled=true;break}let found=false;for(let j=0;j<E.length;j++){if(queries>=cap)break;let D=mincut(j);if(D){merge(j,D,"cut");found=true;break}}if(!found){stalled=true;break}}
 return {n:J.n,C,edges:E,trace,reads,queries,failed,single,strict,weak,stalled,active:live.size,capHit:queries>=cap};
}

function lift(R,x){let y=x.slice();for(let i=R.trace.length-1;i>=0;i--){let [u,v,w,s]=R.trace[i].edge;y[v]=y[u]^s}return y}

function audit(J,R){let E=J.edges.map(e=>e.slice()),C=J.C;for(let t of R.trace){let [u,v,w,s]=t.edge,S=new Set(t.cut),idx=E.findIndex(e=>e.every((a,i)=>a===t.edge[i]));if(idx<0||S.has(u)===S.has(v))throw Error("audit edge");let cost=E.reduce((z,[a,b,w],i)=>z+(i!==idx&&S.has(a)!==S.has(b)?w:0),0);if(cost!==t.cost||cost>w||C!==t.offsetBefore)throw Error("audit cut");let signed=new Map;for(let [a,b,w,p] of E){if(a===v){a=u;p^=s}if(b===v){b=u;p^=s}if(a===b){C+=p*w;continue}if(a>b)[a,b]=[b,a];let key=a+","+b;let z=signed.get(key)||{pos:0,neg:0};if(p)z.neg+=w;else z.pos+=w;signed.set(key,z)}E=[];for(let [k,z] of signed){C+=Math.min(z.pos,z.neg);if(z.pos!==z.neg){let [a,b]=k.split(",").map(Number);E.push([a,b,Math.abs(z.pos-z.neg),+(z.neg>z.pos)])}}E.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);if(C!==t.offsetAfter||E.length!==t.edgesAfter)throw Error("audit substitution")}if(C!==R.C||JSON.stringify(E)!==JSON.stringify(R.edges))throw Error("audit final");return true}

function run(J,cap){const base=P.descend(J,new Array(J.n).fill(0)),r0=cutContract(J,0,true),R=cutContract(J,cap);audit(J,R);audit(J,r0);const q=P.descend(R,new Array(J.n).fill(0)),x=lift(R,q.x);if(P.energy(J,x)!==q.H)throw Error("lift energy");const route=P.route(R,q.x);P.check(R,q.x,route);return {baselineH:base.H,singletonOnly:r0.trace.length,hybridH:q.H,lowerScaled:Math.max(0,route.L),remaining:R.active,edges:R.edges.length,merges:R.trace.length,nonlocal:R.trace.length-R.single,strict:R.strict,weak:R.weak,queries:R.queries,failed:R.failed,reads:R.reads,capHit:R.capHit,trace:R.trace,finalEdges:R.edges,finalC:R.C,assignment:x,route:{routes:route.routes,unmet:route.unmet,L:route.L,H:route.H,total:route.total,reads:route.reads},reducedAssignment:q.x,baseAssignment:base.x}}
module.exports={cutContract,lift,audit,run};
// FP75 dependency: commit 209258802010bdc27a51aaba37d48d43a7432e9b.
