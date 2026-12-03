function run(){
  let seed=0x9e3779b9, counts={teachingFamilies:0,degreeBounds:0,tagChecks:0,weightedEntropyChecks:0,solverTemplates:0,decisionChecks:0,cutEntropyChecks:0,lifetimeChecks:0};
  function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
  const ck=(v,msg)=>{if(!v)throw Error(msg)};
  const pop=x=>{let n=0;while(x){x&=x-1;n++}return n};
  const H=ps=>ps.reduce((a,p)=>p>0?a-p*Math.log2(p):a,0);
  const h=x=>H([x,1-x]);
  function entropy(xs){let m=new Map();for(const x of xs)m.set(x,(m.get(x)||0)+1);return H([...m.values()].map(x=>x/xs.length))}
  function teaching(t,vs){const masks=Array.from({length:1<<t},(_,i)=>i).sort((a,b)=>pop(a)-pop(b)||a-b);let list=vs.map(v=>({v,mask:masks.find(m=>vs.every(w=>w===v||((v^w)&m)!==0))}));ck(list.every(e=>e.mask!==undefined),"missing teaching set");list.sort((a,b)=>pop(a.mask)-pop(b.mask)||a.v-b.v);
    for(let u=0;u<=t;u++){ck(list.filter(e=>pop(e.mask)<=u).length<=masks.filter(m=>pop(m)<=u).length,"degree dimension");counts.degreeBounds++}
    list.forEach((e,i)=>{ck(pop(masks[i])<=pop(e.mask),"subset tag");e.tag=masks[i];counts.tagChecks++});return new Map(list.map(e=>[e.v,e]))}
  function checkFamily(t,vs){let list=[...teaching(t,vs).values()];let ws=list.map(()=>1+rnd(100)),sum=ws.reduce((a,b)=>a+b,0),p=ws.map(v=>v/sum),u=list.reduce((a,e,i)=>a+p[i]*pop(e.mask),0);ck(H(p)<=t*h(Math.min(u/t,.5))+1e-9,"weighted teaching entropy");counts.teachingFamilies++;counts.weightedEntropyChecks++}
  for(let t=1;t<=3;t++)for(let b=1;b<(1<<(1<<t));b++){let vs=[];for(let v=0;v<(1<<t);v++)if(b>>v&1)vs.push(v);checkFamily(t,vs)}
  for(let t=4;t<=6;t++)for(let rep=0;rep<120;rep++){let vs=Array.from({length:1<<t},(_,v)=>v).filter(()=>rnd(17)<8);if(vs.length)checkFamily(t,vs)}
  const n=8,code=[];for(let a=0;a<16;a++){let x=0;for(let i=0;i<n;i++)if(((a>>3)^pop(a&7&i))&1)x|=1<<i;code.push(x)}
  for(let i=0;i<code.length;i++)for(let j=0;j<i;j++)ck(pop(code[i]^code[j])>=4,"distance");
  for(let m=1;m<(1<<n);m++)if(pop(m)<=3){let hist=new Map();for(let x of code)hist.set(x&m,(hist.get(x&m)||0)+1);ck(hist.size===(1<<pop(m))&&[...hist.values()].every(v=>v===16/hist.size),"dual independence")}
  function prefix(x,t,y,adaptive,salt){let A=0,addr=[],ans=0;for(let j=0;j<t;j++){let avail=Array.from({length:n},(_,i)=>i).filter(i=>!(A>>i&1));let i=avail[adaptive?((ans+3*j+7*y+salt)%avail.length):j===0?0:0];addr.push(i);A|=1<<i;ans=(ans<<1)|(x>>i&1)}return {A,addr,ans,v:x&A}}
  for(let adaptive of [false,true])for(let t=1;t<=3;t++)for(let salt=0;salt<16;salt++){
    let labels=[0,1].map(()=>Array.from({length:1<<t},()=>rnd(3)));
    const classes=new Map();
    const pkey=(p,y)=>`${y}/${p.A}/${labels[y][p.ans]}`;
    for(let y=0;y<2;y++)for(let x=0;x<256;x++){let p=prefix(x,t,y,adaptive,salt),k=pkey(p,y);if(!classes.has(k))classes.set(k,new Set());classes.get(k).add(p.v)}
    const maps=new Map();
    for(let [k,vs] of classes){let A=+k.split("/")[1],coords=Array.from({length:n},(_,i)=>i).filter(i=>A>>i&1);
      const compress=v=>coords.reduce((a,i,j)=>a|((v>>i&1)<<j),0);
      const expand=m=>coords.reduce((a,i,j)=>a|((m>>j&1)<<i),0);
      let mp=teaching(t,[...vs].map(compress));maps.set(k,{get:v=>{let e=mp.get(compress(v));return e?expand(e.mask):undefined}})}
    function simulate(x,y){let p=prefix(x,t,y,adaptive,salt),key=pkey(p,y),trace=p.addr.slice();
      for(let i=0;i<n;i++)if(!(p.A>>i&1))trace.push(i);
      let cand=code.find(z=>((z^x)&(~p.A&255))===0),ok=false;
      if(cand!==undefined){let c=prefix(cand,t,y,adaptive,salt);if(pkey(c,y)===key){let U=maps.get(key).get(c.v);ck(U!==undefined,"candidate tag");for(let i=0;i<n;i++)if(U>>i&1)trace.push(i);ok=((cand^x)&U)===0}}
      return {ok,trace,p,key}}
    for(let y=0;y<2;y++)for(let x=0;x<256;x++){ck(simulate(x,y).ok===code.includes(x),"exact decision");counts.decisionChecks++}
    let rows=code.map(x=>{let y=pop(x&(salt+1))&1;return {x,y,...simulate(x,y)}});counts.solverTemplates++;
    let B=0,L=0;
    for(let cut=1;cut<=t;cut++){let records=rows.map(r=>{let A=r.trace.slice(0,cut).reduce((a,i)=>a|1<<i,0);let U=r.trace.slice(cut).reduce((a,i)=>a|((A>>i&1)?1<<i:0),0);let Z=cut===t?r.key.split("/").slice(1).join("/"):`${A}/${r.x&A}`;return {A,Z,y:r.y,U:pop(U),v:r.x&A}});let EY=records.reduce((a,r)=>a+r.U,0)/rows.length;
      let Hpre=entropy(records.map(r=>`${r.y}/${r.A}/${r.v}`)),Hstate=entropy(records.map(r=>`${r.y}/${r.Z}/${r.A}`));ck(Hpre+1e-9>=cut,"prefix entropy");ck(Hpre<=Hstate+cut*h(Math.min(EY/cut,.5))+1e-9,"cut entropy");B+=cut;L+=EY;counts.cutEntropyChecks++}
    for(let r of rows){let seen=new Set(),first=new Map(),last=new Map(),repeat=new Set();for(let i of r.trace){if(seen.has(i))repeat.add(i);else{seen.add(i);first.set(i,seen.size)}last.set(i,seen.size)}let sum=[...repeat].reduce((a,i)=>a+last.get(i)-first.get(i)+1,0);let accum=0,seen2=new Set();for(let j=0;j<r.trace.length;j++){let i=r.trace[j];if(seen2.has(i))continue;seen2.add(i);accum+=[...seen2].filter(i=>r.trace.slice(j+1).includes(i)).length}ck(sum===accum,"lifetime identity");counts.lifetimeChecks++}
  }
  return counts;
}
console.log(JSON.stringify(run(), null, 2));
