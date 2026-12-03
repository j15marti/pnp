function check(){
  let seed=151203, systems=0, patterns=0, graphChecks=0, swapChecks=0;
  const rand=n=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed%n};
  const parity=x=>{let p=0;while(x){p^=1;x&=x-1}return p};
  function span(v){let S=new Set([0]);for(const x of v)for(const y of [...S])S.add(x^y);return S}
  function must(b,msg){if(!b)throw Error(msg)}
  for(let t=0;t<800;t++){
    const n=1+rand(8),m=rand(9),rows=Array.from({length:m},()=>rand(1<<n)),a=rand(1<<n);
    const L=Array.from({length:1<<n},(_,x)=>x).filter(x=>rows.every(r=>!parity(r&x)));
    const W=span(L.filter(x=>x&&((x&(x-1))===0||((x&(x-1))&((x&(x-1))-1))===0)));
    const groups=new Map();
    for(let i=0;i<n;i++){let c=0;rows.forEach((r,j)=>{if(r>>i&1)c|=1<<j});if(c){if(!groups.has(c))groups.set(c,0);groups.set(c,groups.get(c)|(1<<i));}}
    const B=[...groups.values()],q=B.length,r=Math.log2(span(rows).size),d=q-r;
    must(W.size===2**(n-q),"low weight span");must(L.length/W.size===2**d,"quotient");
    const sig=x=>B.reduce((s,b,i)=>s|(parity(x&b)<<i),0);
    const cosets=new Set(L.map(x=>sig(x^a)));must(cosets.size===2**d,"cosets");
    for(let x=0;x<(1<<n);x++){must(cosets.has(sig(x))===rows.every(r=>!parity(r&(x^a))),"projected union");patterns++}
    systems++;
  }
  for(let t=0;t<300;t++){
    const n=4+rand(4),p=1+rand(n),required=rand(1<<n)&~((1<<p)-1),edges=[];
    for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(rand(3))edges.push([i,j,rand(7)-3]);
    let opt=Infinity,states=new Set();
    function rec(k,used,cost){
      if(k===edges.length){if((used&required)!==required)return;const x=used&((1<<p)-1);if(cost<opt){opt=cost;states=new Set([x])}else if(cost===opt)states.add(x);return}
      rec(k+1,used,cost);const[i,j,w]=edges[k],b=(1<<i)|(1<<j);if(!(used&b))rec(k+1,used|b,cost+w);
    }
    rec(0,0,0);if(!states.size)continue;graphChecks++;
    for(const x of states)for(const y of states){
      let d=x^y;if(!d)continue;const i=d&-d;let ok=states.has(x^i)&&states.has(y^i);
      for(let k=0;k<p;k++){const j=1<<k;if(j!==i&&(d&j))ok||=states.has(x^i^j)&&states.has(y^i^j)}
      must(ok,"optimal matching symmetric exchange");swapChecks++;
    }
  }
  return {seed:151203,systems,patterns,graphChecks,swapChecks};
}
console.log(JSON.stringify(check()));
