// Independent compact counter-bank checker, node.js; no external dependencies.
function assert(x){if(!x)throw Error("failed")}
function bank(d,cut=false){
 const n=2**d, rules=[];
 for(let i=0;i<d;i++)if(!cut||i!==d-1)rules.push([(1<<(i+1))-1,(1<<i)-1,1<<i]);
 const adj=Array.from({length:n},()=>[]);let edges=0;
 for(const [m,a,b] of rules)for(let u=0;u<n;u++)if((u&m)===a){
  const v=(u&~m)|b;adj[u].push(v);adj[v].push(u);edges++;
 }
 const dist=Array(n).fill(-1),q=[0];dist[0]=0;
 for(let i=0;i<q.length;i++)for(const v of adj[q[i]])if(dist[v]<0){dist[v]=dist[q[i]]+1;q.push(v)}
 return {d,cut,edges,connected:q.length,path:dist[n-1],actual_rows:2*edges+2};
}
function anf(d,shift){
 const n=1<<d,full=n-1,views=[full],rows=[];
 for(let i=0;i<d;i++){
  let m=(1<<(i+1))-1;views.push(full^m);
  for(let p of [(1<<i)-1,1<<i])rows.push([m,p^(shift&m),[0,i+1]]);
 }
 rows.push([full,shift,[0]],[full,full^shift,[0]]);
 let q=[['r',rows.length-1,0]],seen=new Set([q[0].join(':')]);
 function add(x){let k=x.join(':');if(!seen.has(k)){seen.add(k);q.push(x)}}
 for(let j=0;j<q.length;j++){
  let [type,i,t]=q[j];
  if(type==='r'){let [m,p,js]=rows[i];for(let v of js){if(t&~views[v])continue;let a=p&views[v],b=a;for(;;){add(['v',v,t|b]);if(!b)break;b=(b-1)&a}}}
  else for(let k=0;k<rows.length;k++){let [m,p,js]=rows[k];if(js.includes(i)&&!(t&(m^p)))add(['r',k,t&~p])}
 }
 return [q.filter(x=>x[0]==='v').length,q.filter(x=>x[0]==='r').length]
}
function run(){
 const sizes=[],translations=[];
 for(let d of [2,3,4,6,8,10,12]){let b=bank(d),c=bank(d,true);assert(b.path===2**d-1&&b.actual_rows===2**(d+1)&&c.path===-1);sizes.push(b)}
 for(let d=1;d<=7;d++){let n=1<<d;for(let t=0;t<n;t++){let [v,r]=anf(d,t);assert(v===2*n-1&&r===2*n)}translations.push({d,translations:n,coefficients:2*n-1,rows:2*n})}
 return {sizes,translations};
}
if(typeof module!=='undefined'&&module.exports){console.log(JSON.stringify(run(),null,2))}
