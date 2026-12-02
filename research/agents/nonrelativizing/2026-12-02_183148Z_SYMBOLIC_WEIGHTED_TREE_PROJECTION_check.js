"use strict";
function solve(n, edges, marks, weights){
 const adj=Array.from({length:n},()=>[]), dest=edges.map(e=>e[0]), seen=Array(n).fill(false);
 edges.forEach(([a,b],i)=>{adj[a].push([b,i]);adj[b].push([a,i])});
 let cost=0, sat=true;
 for(let start=0;start<n;start++)if(!seen[start]){
  let vs=[start], es=new Set();seen[start]=true;
  for(let i=0;i<vs.length;i++)for(const [v,e] of adj[vs[i]]){es.add(e);if(!seen[v]){seen[v]=true;vs.push(v)}}
  let root=vs.reduce((a,b)=>weights[a]<=weights[b]?a:b);
  const parent=Array(n).fill(-2), pe=Array(n).fill(-1), order=[root];parent[root]=-1;
  for(let i=0;i<order.length;i++)for(const [v,e] of adj[order[i]])if(parent[v]===-2){parent[v]=order[i];pe[v]=e;order.push(v)}
  const tree=new Set(pe.filter(e=>e>=0));
  if(es.size>=vs.length){
   const extra=[...es].find(e=>!tree.has(e));
   root=edges[extra][0];
   parent.fill(-2);pe.fill(-1);order.splice(0,order.length,root);parent[root]=-1;
   for(let i=0;i<order.length;i++)for(const [v,e] of adj[order[i]])if(e!==extra&&parent[v]===-2){parent[v]=order[i];pe[v]=e;order.push(v)}
   dest[extra]=root;for(const v of order.slice(1))dest[pe[v]]=v;
  }else{
   const flag=marks.slice();
   for(const v of order.slice(1).reverse()){dest[pe[v]]=flag[v]?parent[v]:v;flag[parent[v]]|=flag[v]}
   if(!flag[root]){cost+=weights[root];sat=false}
  }
 }
 return {cost,sat,dest};
}

function brute(n,edges,marks,w){
 let best=Infinity;
 for(let m=0;m<2**edges.length;m++){
  const hit=marks.slice();edges.forEach((e,i)=>hit[e[(m>>i)&1]]=1);
  best=Math.min(best,w.reduce((s,v,i)=>s+v*(1-hit[i]),0));
 }
 return best
}

function norm(cs){return cs.map(c=>[...new Set(c)]).filter(c=>!c.some(x=>c.includes(-x)))}

function evalcnf(cs,x){return cs.every(c=>c.some(l=>x[Math.abs(l)]===+(l>0)))}

function elim(cs,v,ex){
 if(!ex)return norm(cs.map(c=>c.filter(l=>Math.abs(l)!==v)));
 const pos=cs.filter(c=>c.includes(v)),neg=cs.filter(c=>c.includes(-v)),rest=cs.filter(c=>!c.includes(v)&&!c.includes(-v));
 if(pos.length+neg.length>2)throw Error("degree");
 return norm(rest.concat(pos.flatMap(p=>neg.map(n=>p.filter(l=>l!==v).concat(n.filter(l=>l!==-v))))));
}

function run(){
 let tests=0, failures=0, qbf=0, local=0, strategy=0;
 function check(n,e,b,w){tests++;let a=solve(n,e,b,w),want=brute(n,e,b,w);const hit=b.slice();a.dest.forEach(v=>hit[v]=1);let wc=w.reduce((s,v,i)=>s+v*(1-hit[i]),0);if(a.cost!==want||wc!==want||a.sat!==(want===0)||a.dest.some((v,i)=>!e[i].includes(v)))failures++;}
 for(let c=0;c<27;c++){let t=c,edges=[];for(const e of [[0,1],[0,2],[1,2]]){for(let j=0;j<t%3;j++)edges.push(e);t=Math.floor(t/3)}for(let m=0;m<8;m++)for(let z=0;z<8;z++)check(3,edges,Array.from({length:3},(_,i)=>(m>>i)&1),Array.from({length:3},(_,i)=>1+((z>>i)&1)))}
 let seed=424242;function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/65536)%n}
 for(let i=0;i<1500;i++){let n=2+rnd(5),e=[];let ne=rnd(10);for(let j=0;j<ne;j++){let a=rnd(n),b=rnd(n-1);if(b>=a)b++;e.push([a,b])}check(n,e,Array.from({length:n},()=>rnd(2)),Array.from({length:n},()=>1+rnd(11)))}
 for(let it=0;it<1800;it++){
  const n=2+rnd(6),free=1+rnd(2),ex=Array.from({length:n+1},()=>!!rnd(2)),cnt=Array(n+1).fill(0),cs=[];
  for(let j=0;j<1+rnd(8);j++){const c=[];for(let k=0;k<rnd(5);k++){const v=1+rnd(n);if(c.some(l=>Math.abs(l)===v)||(v>free&&ex[v]&&cnt[v]>=2))continue;c.push(rnd(2)?v:-v);cnt[v]++}cs.push(c)}
  const fs=[];fs[n]=norm(cs);
  for(let v=n;v>free;v--)fs[v-1]=elim(fs[v],v,ex[v]);
  const x=Array(n+1).fill(0);
  function truth(v){if(v>n)return evalcnf(fs[n],x);x[v]=0;const a=truth(v+1);x[v]=1;const b=truth(v+1);return ex[v]?a||b:a&&b}
  function play(v,target){
   if(v>n){strategy++;if(evalcnf(fs[n],x)!==target)failures++;return}
   if(ex[v]===target){
    const candidates=fs[v].filter(c=>!c.some(l=>Math.abs(l)!==v&&x[Math.abs(l)]===+(l>0)));
    if(ex[v])x[v]=+candidates.some(c=>c.includes(v));
    else{const c=candidates[0]||[];x[v]=+c.includes(-v)}
    play(v+1,target)
   }else for(let b=0;b<2;b++){x[v]=b;play(v+1,target)}
  }
  for(let m=0;m<2**free;m++){for(let j=1;j<=free;j++)x[j]=(m>>(j-1))&1;qbf++;const target=truth(free+1);if(target!==evalcnf(fs[free],x))failures++;play(free+1,target)}
  for(let v=n;v>free;v--)for(let m=0;m<2**(v-1);m++){
   for(let j=1;j<v;j++)x[j]=(m>>(j-1))&1;x[v]=0;const a=evalcnf(fs[v],x);x[v]=1;const b=evalcnf(fs[v],x);
   local++;if(evalcnf(fs[v-1],x)!==(ex[v]?a||b:a&&b))failures++;
  }
 }
 return {graphWeightedTests:tests,freeInputQbfChecks:qbf,localProjectionChecks:local,winningStrategyLeaves:strategy,failures};
}
const r=run();console.log(r);if(r.failures)process.exitCode=1;
