// UAG-1 finite semantic and routing regressions; Node.js, no dependencies.
function check(){
  let comparisons=0, blocked=0, forced=0, routing=0;
  const val=(mask,a)=> (mask>>a)&1;
  function qeval(q,leaf,i=0,a=0){if(i===q.length)return leaf(a);let z=qeval(q,leaf,i+1,a),o=qeval(q,leaf,i+1,a|(1<<i));return q[i]?z&o:z|o}
  function paired(q,b,mask){
    let n=q.length,schedule=Array.from({length:2*n},(_,i)=>i%2);
    return qeval(schedule,a=>{let x=0;for(let i=0;i<n;i++){let actual=q[i]^(1-b);x|=((a>>(2*i+actual))&1)<<i}return +(val(mask,x)===b)})
  }
  function blockedEval(q,b,mask){
    let n=q.length,blocks=[0];for(let i=1;i<n;i++)blocks.push(blocks[i-1]+(q[i]!==q[i-1]?1:0));
    let k=blocks[n-1]+1,shift=q[0]^(1-b),schedule=[];
    for(let r=0;r<=k;r++)for(let i=0;i<n;i++)schedule.push(r%2);
    return qeval(schedule,a=>{let x=0;for(let i=0;i<n;i++)x|=((a>>((blocks[i]+shift)*n+i))&1)<<i;return +(val(mask,x)===b)})
  }
  for(let n=1;n<=3;n++)for(let qbits=0;qbits<(1<<n);qbits++){let q=Array.from({length:n},(_,i)=>(qbits>>i)&1);for(let mask=0;mask<2**(2**n);mask++){let truth=qeval(q,a=>val(mask,a));for(let b=0;b<2;b++){let got=paired(q,b,mask);if(got!==+(b===truth))throw Error("paired");comparisons++;if(n<=2 || mask%17===0){let got2=blockedEval(q,b,mask);if(got2!==got)throw Error("blocked");blocked++}}forced++}}
  // Actual bitonic comparator schedule, then carry source values and restore request order.
  let seed=42017;function rng(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
  function bitonic(a,less){for(let k=2;k<=a.length;k*=2)for(let j=k/2;j>0;j/=2)for(let i=0;i<a.length;i++){let l=i^j;if(l>i){let up=(i&k)===0;if(up?less(a[l],a[i]):less(a[i],a[l]))[a[i],a[l]]=[a[l],a[i]]}}}
  for(let trial=0;trial<300;trial++){let n=1+rng(64),m=1+rng(192),values=Array.from({length:n},()=>rng(2)),req=Array.from({length:m},()=>rng(n)),a=values.map((v,i)=>({key:i,type:0,pos:i,v})).concat(req.map((key,pos)=>({key,type:1,pos,v:0})));let len=1;while(len<a.length)len*=2;while(a.length<len)a.push({key:n,type:2,pos:a.length,v:0});bitonic(a,(x,y)=>x.key!==y.key?x.key<y.key:x.type!==y.type?x.type<y.type:x.pos<y.pos);let current=0;for(let record of a){if(record.type===0)current=record.v;else if(record.type===1)record.v=current;}bitonic(a,(x,y)=>x.type!==y.type?x.type<y.type:x.pos<y.pos);for(let i=0;i<m;i++){if(a[n+i].v!==values[req[i]])throw Error("routing");routing++}}
  return {forcedOutputGames:forced,pairedComparisons:comparisons,blockComparisons:blocked,routedLiteralChecks:routing,discrepancies:0};
}
console.log(JSON.stringify(check(),null,2));
