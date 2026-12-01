function run(corpus) {
  let seed=932875, rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
  const assert=(v,m)=>{if(!v)throw Error(m)};
  function simulate(events,cap) {
    let live=new Map(), mass=0, now=0, rows=[], cuts=[0];
    for(const e of events) {
      let pre=mass, started=now, paid=0;
      if(e.reset){live.clear();mass=0}
      if(e.critical && !live.has(e.key)){
        paid=e.weight;
        if(e.weight<=cap){
          while(mass+e.weight>cap){let [k,w]=live.entries().next().value;live.delete(k);mass-=w}
          live.set(e.key,e.weight);mass+=e.weight;
        }
      }
      now+=1+paid; rows.push({...e,pre,started,paid});cuts.push(now);
      assert(mass<=cap,"cache cap");
    }
    return {rows,cuts,now};
  }
  function charge(rows,l,r){
    let seen=new Map(), paid=0;
    for(let j=l;j<r;j++){let e=rows[j];if(e.critical)seen.set(e.key,e.weight);paid+=e.paid}
    return {distinct:[...seen.values()].reduce((a,b)=>a+b,0),paid};
  }
  let intervals=0,tickChecks=0,strict=0,zeroMiss=0;
  for(let trial=0;trial<240;trial++){
    let n=5+rand(30), weights=Array.from({length:9},()=>1+rand(22)),cap=rand(90),ev=[];
    for(let i=0;i<n;i++){let key=rand(9);ev.push({key,weight:weights[key],critical:!!rand(3),reset:rand(13)===0})}
    let {rows,now}=simulate(ev,cap);
    for(let l=0;l<n;l++)for(let r=l+1;r<=n;r++){
      let {distinct,paid}=charge(rows,l,r);assert(distinct<=paid+rows[l].pre,"carry inequality");
      intervals++;if(distinct>paid)strict++;if(paid===0&&distinct>0)zeroMiss++;
    }
    for(let i=0;i<120;i++){
      let s=rand(now+1),t=s+rand(now-s+1),selected=rows.filter(e=>e.started>=s&&e.started<t);
      let D=charge(selected,0,selected.length).distinct, P=selected.reduce((a,e)=>a+e.paid,0);
      assert(P<=t-s+Math.max(...weights),"spill");
      assert(D<=t-s+cap+Math.max(...weights),"weighted interval");
      tickChecks++;
    }
  }
  let polarity=0,poisoned=0;
  const some=f=>[0,1].some(f), every=f=>[0,1].every(f);
  for(let table=0;table<256;table++){
    let R=(x,y,z)=>!!(table&(1<<(4*x+2*y+z)));
    let truth=every(x=>some(y=>every(z=>R(x,y,z))));
    for(let inherited of [false,true])for(let claimed of [false,true]){
      // Correctness of a fresh oracle read, even if inherited metadata agrees with a lie.
      let check=claimed?every(x=>some(y=>every(z=>R(x,y,z)))):some(x=>every(y=>some(z=>!R(x,y,z))));
      assert(check===(claimed===truth),"Pi3 polarity");
      polarity++; if(inherited===claimed&&claimed!==truth){assert(!check,"poison");poisoned++}
    }
  }
  function prism(n,x){return Array.from({length:n},(_,i)=>((x>>((i+n-1)%n)&1)+(x>>i&1)+(x>>((i+1)%n)&1))===1).every(Boolean)}
  function benchmark(label,keys){
    let distinct=keys.reduce((s,e)=>s+e.weight,0), ev=keys.concat(keys);
    let {rows}=simulate(ev,distinct); let first=charge(rows,0,keys.length), second=charge(rows,keys.length,rows.length);
    assert(first.paid===distinct&&second.paid===0&&second.distinct===distinct,"warm repeat");
    return {label,keys:keys.length,firstMissBits:first.paid,secondMissBits:second.paid,secondReauthBits:second.distinct};
  }
  let controls=[];
  for(let n of [4,6,12]){
    let keys=[],solutions=0;
    for(let x=0;x<2**n;x++)if(prism(n,x)){solutions++;let key=`C:NOT:prism:${n}:${x.toString(2).padStart(n,"0")}`;keys.push({key,weight:key.length*8+1,critical:true})}
    assert(solutions===(n%3===0?3:0),"prism count");
    controls.push({n,solutions,...(keys.length?benchmark("prism"+n,keys):{keys:0,firstMissBits:0,secondMissBits:0,secondReauthBits:0})});
  }
  const r=corpus.instances.find(x=>x.id==="RANDOM-3CNF-40");assert(r,"corpus ID");
  let fnv=2166136261;for(let i=0;i<r.dimacs.length;i++)fnv=Math.imul(fnv^r.dimacs.charCodeAt(i),16777619)>>>0;
  assert(fnv.toString(16).padStart(8,"0")===r.checksum_fnv1a32&&r.dimacs.length*8===r.encoded_bits_ascii,"corpus check");
  const clauses=r.dimacs.trim().split("\n").filter(x=>!x.startsWith("p")&&!x.startsWith("c")).map(x=>x.trim().split(/\s+/).map(Number).filter(Boolean));
  let visits=0;
  function dpll(C){visits++;while(true){if(C.some(c=>!c.length))return false;if(!C.length)return true;let u=C.find(c=>c.length===1);if(!u)break;let x=u[0];C=C.filter(c=>!c.includes(x)).map(c=>c.filter(y=>y!==-x))}
    const x=C[0][0];return dpll(C.filter(c=>!c.includes(x)).map(c=>c.filter(y=>y!==-x)))||dpll(C.filter(c=>!c.includes(-x)).map(c=>c.filter(y=>y!==x)));
  }
  assert(!dpll(clauses),"RANDOM40 UNSAT");
  let keys=[];for(let i=0;i<128;i++){
    let x=(i^(i>>1)).toString(2).padStart(40,"0");
    // Formula and all pin bits are explicit in the key; dummy Pi3 prefix checks pinned F.
    let value=clauses.every(c=>c.some(l=>(x[Math.abs(l)-1]==="1")===(l>0)));assert(!value,"UNSAT pin");
    let key="C:POS:"+r.dimacs+"PIN:"+x;keys.push({key,weight:key.length*8+1,critical:true});
  }
  let random={bits:r.encoded_bits_ascii,fnv:fnv.toString(16),visits,...benchmark("RANDOM40",keys)};
  return {intervals,tickChecks,strict,zeroMiss,polarity,poisoned,controls,random};
}
const fs=require('node:fs'); console.log(JSON.stringify(run(JSON.parse(fs.readFileSync(process.argv[2],'utf8'))),null,2));
