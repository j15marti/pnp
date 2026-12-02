function run(){
 const xor=(a,b)=>{const s=new Set(a);for(const x of b)s.has(x)?s.delete(x):s.add(x);return [...s]};
 const mul=(a,b)=>{let s=[];for(const x of a)for(const y of b)s=xor(s,[x|y]);return s};
 const ev=(a,x)=>a.reduce((v,t)=>v^Number((x&t)===t),0);
 const sub=(a,b,h)=>{let r=[];for(const t of a)r=xor(r,t&b?mul([t^b],h):[t]);return r};
 const combine=(a,b,e)=>e?a|b:a&b;
 let count={games:0,baseCalls:0,residuals:0,padding:0};
 function base(q,n,at,x,owners){
  count.baseCalls++;
  for(let i=0;i<at;i++)q=sub(q,1<<i,x&(1<<i)?[0]:[]);
  let guards=[];
  for(let i=n-1;i>=at;i--){
   const b=1<<i,c=owners[i],j=guards.findIndex(g=>g[0].includes(b));
   if(j>=0){
    const [g,v]=guards[j];
    if(v===c){guards=guards.slice(0,j);q=c?[0]:[]}
    else {const h=g.filter(t=>t!==b);guards=guards.slice(0,j).concat(guards.slice(j+1).map(([a,v])=>[sub(a,b,h),v]));q=sub(q,b,h)}
   }else{
    const h=q.filter(t=>t&b).map(t=>t^b);
    if(h.length)guards.push([h,c]);
    q=q.filter(t=>!(t&b));
   }
  }
  for(const [g,v] of guards)if(ev(g,0))return v;
  return ev(q,0);
 }
 function brute(q,errors,n,at,x,owners){
  if(at===n)return ev(q,x)^Number(errors.includes(x));
  return combine(brute(q,errors,n,at+1,x,owners),brute(q,errors,n,at+1,x|(1<<at),owners),owners[at]);
 }
 function repair(q,errors,n,at,x,owners,stats){
  stats.nodes++;
  if(!errors.length){stats.clean++;return base(q,n,at,x,owners)}
  if(at===n)return ev(q,x)^1;
  return combine(repair(q,errors.filter(y=>!(y&(1<<at))),n,at+1,x,owners,stats),repair(q,errors.filter(y=>y&(1<<at)),n,at+1,x|(1<<at),owners,stats),owners[at]);
 }
 function check(q,errors,n,owners){
  const stats={nodes:0,clean:0};
  const a=repair(q,errors,n,0,0,owners,stats);
  if(a!==brute(q,errors,n,0,0,owners)||stats.nodes>1+2*n*errors.length)throw Error("root");
  count.games++;
  for(let d=0;d<=n;d++){
   for(let x=0;x<2**d;x++){
    const ee=errors.filter(y=>(y&((1<<d)-1))===x);
    const bb=base(q,n,d,x,owners);
    if(bb!==brute(q,[],n,d,x,owners))throw Error("quadratic base");
    const v=repair(q,ee,n,d,x,owners,{nodes:0,clean:0});
    if(v!==brute(q,ee,n,d,x,owners)||(!ee.length&&bb!==v))throw Error("residual");
    count.residuals++;
   }
  }
 }
 const owners=(m,n)=>Array.from({length:n},(_,i)=>(m>>i)&1);
 const basis=n=>Array.from({length:2**n},(_,i)=>i).filter(i=>i.toString(2).replace(/0/g,"").length<=2);
 for(let n=1;n<=3;n++){
  const B=basis(n);
  for(let z=0;z<2**B.length;z++){
   const q=B.filter((_,i)=>z&(1<<i));
   for(let m=0;m<2**n;m++){
    const o=owners(m,n);
    check(q,[],n,o);
    for(let x=0;x<2**n;x++)check(q,[x],n,o);
   }
  }
 }
 let seed=527;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)};
 for(let j=0;j<1000;j++){let n=4+rnd(3),q=basis(n).filter(()=>rnd(2)),o=owners(rnd(2**n),n),e=[...new Set(Array.from({length:rnd(9)},()=>rnd(2**n)))];check(q,e,n,o)}
 // Arbitrary truth tables with one leading owner and r extra bits. Guard payoff is owner-neutral outside z=0.
 for(let n=1;n<=3;n++)for(let table=0;table<2**(2**n);table++)for(let m=0;m<2**n;m++){
  const o=owners(m,n),a=o[0], neutral=1-a;
  function rec(at,x){if(at===n)return (table>>x)&1;return combine(rec(at+1,x),rec(at+1,x|(1<<at)),o[at])}
  for(let r=1;r<=3;r++){let v=neutral,errors=0;for(let z=0;z<2**r;z++){v=combine(v,z===0?rec(0,0):neutral,a);for(let x=0;x<2**n;x++)errors+=Number((z===0?((table>>x)&1):neutral)!==neutral)}if(v!==rec(0,0)||errors>2**n)throw Error("pad");count.padding++}
 }
 return count;
}
console.log(run());
