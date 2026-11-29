function pooled(corpus){
 const bit=i=>1n<<BigInt(i),pc=x=>{let k=0;while(x){x&=x-1n;k++}return k},idx=x=>{let i=0;while(x>1n){x>>=1n;i++}return i};let results=[];
 for(let id of ["JOINT-24","RANDOM-3CNF-40"]){
  const inst=corpus.instances.find(x=>x.id===id),F=[];let next=inst.nvars;for(const l of inst.dimacs.trimEnd().split("\n").slice(1)){let a=l.split(/\s+/).map(Number);a.pop();if(!a.length){let v=++next;F.push([v,v,v],[-v,-v,-v])}else if(a.length<=3){while(a.length<3)a.push(a[a.length-1]);F.push(a)}else{let p=++next;F.push([a[0],a[1],p]);for(let j=2;j<a.length-2;j++){let t=++next;F.push([-p,a[j],t]);p=t}F.push([-p,a[a.length-2],a[a.length-1]])}}
  const f=next+F.length,obs=[],map=new Map(),clauses=[],owners=[];let taut=0,units=0;
  function lit([m,c]){if(m===0n)return {constant:c};let key=m.toString();if(!map.has(key)){map.set(key,obs.length);obs.push(m)}return {i:map.get(key),v:1^c}}
  const L=x=>[bit(Math.abs(x)-1),Number(x<0)];F.forEach(([a,b,c],i)=>{let z=[bit(next+i),0],t=[[L(a),L(b),z],[[z[0],1],L(c),[bit(f),0]]];for(let j=0;j<2;j++){let [a,b,c]=t[j],p=lit([a[0]^b[0],a[1]^b[1]]),q=lit([a[0]^c[0],a[1]^c[1]]);if(p.constant===1||q.constant===1||(p.i!==undefined&&p.i===q.i&&p.v!==q.v)){taut++;continue}let l=[p,q].filter(x=>x.constant===undefined);if(l.length===2&&l[0].i===l[1].i)l.pop();if(l.length<2)units++;clauses.push(l);owners.push([4*i+2*j,4*i+2*j+1])}});
  // Build a deterministic satisfying reference of only the bijunctive relaxation by closure under tentative pins.
  let n=obs.length,edges=Array.from({length:2*n},()=>[]),clauseFalse=clauses.some(x=>!x.length);
  const litid=x=>2*x.i+x.v;
  for(let l of clauses){if(l.length===1){let a=litid(l[0]);edges[a^1].push(a)}else if(l.length===2){let a=litid(l[0]),b=litid(l[1]);edges[a^1].push(b);edges[b^1].push(a)}}
  let prop=0,probes=0;function extend(x,a){let v=x.slice(),q=[a];while(q.length){let b=q.pop(),i=b>>1,j=b&1;prop++;if(v[i]===1-j)return null;if(v[i]===j)continue;v[i]=j;for(let t of edges[b])q.push(t)}return v}
  // Full per-variable reachability is sufficient to detect SCC contradiction in 2CNF.
  let bad=clauseFalse;for(let i=0;i<n&&!bad;i++){let blank=new Int8Array(n).fill(-1);probes+=2;if(!extend(blank,2*i)&&!extend(blank,2*i+1))bad=true}
  if(bad){results.push({id,status:"UNSAT",scope:"bijunctive relaxation",n,units,taut,prop,probes});continue}
  let ref=new Int8Array(n).fill(-1);for(let i=0;i<n;i++)if(ref[i]<0){let v=extend(ref,2*i);probes++;if(!v){v=extend(ref,2*i+1);probes++}if(!v)throw Error("reference");ref=v}
  if(!clauses.every(l=>l.some(({i,v})=>ref[i]===v)))throw Error("ref check");
  let rules=[];for(let l of clauses){let p=0n,h=0n;for(let {i,v} of l){if(ref[i]===v)p|=bit(i);else h|=bit(i)}if(pc(h)>1)throw Error("not Horn");rules.push([p,h])}
  // Homogeneous masks in source variable chart; exact left dependencies after reference translation.
  let basis=new Map(),eq=[],ge=0;for(let i=0;i<n;i++){let a=obs[i],d=bit(i);while(a){let j=idx(a),b=basis.get(j);if(!b)break;a^=b[0];d^=b[1];ge++}if(a)basis.set(idx(a),[a,d]);else{let b=0;for(let z=d;z;z&=z-1n)b^=ref[idx(z&-z)];eq.push([d,b])}}
  // Connected components across both Horn and syndrome supports.
  let pa=Int32Array.from({length:n},(_,i)=>i);function find(a){while(pa[a]!==a){pa[a]=pa[pa[a]];a=pa[a]}return a}function join(m){if(!m)return;let a=idx(m&-m);for(let z=m;z;z&=z-1n)pa[find(idx(z&-z))]=find(a)}
  for(let [p,h] of rules)join(p|h);for(let [p] of eq)join(p);let comp=new Map();for(let i=0;i<n;i++){let a=find(i);comp.set(a,(comp.get(a)||0)+1)}
  // Canonical Horn basis product, capped. No full certificate/native physical witness.
  let calls=0,ruleTests=0,prod=0,peak=0,steps=0,term=0;function close(x){calls++;let change=true;while(change){change=false;for(let [p,h] of rules){ruleTests++;if((x&p)===p){if(!h)return null;if((x&h)!==h){x|=h;change=true}}}}return x}
  const base=close(0n);if(base===null)throw Error("Horn zero");let P=new Set([base]);function tog(S,v){if(S.has(v))S.delete(v);else S.add(v)}
  let status="SAT",reason=null;outer:for(const [p,b] of eq.slice().sort((a,b)=>pc(a[0])-pc(b[0]))){let Q=new Set();if(!b)Q.add(base);for(let z=p;z;z&=z-1n){let a=close(z&-z);term++;if(a!==null)tog(Q,a)}let R=new Set();for(let x of P)for(let y of Q){prod++;if(prod>1500000){status="UNKNOWN";reason="product cap";break outer}let a=close(x|y);if(a!==null)tog(R,a);peak=Math.max(peak,R.size);if(R.size>4096||ruleTests>20000000){status="UNKNOWN";reason="support/rule cap";break outer}}P=R;steps++;if(!P.size){status="UNSAT";break}}
  if(status==="SAT"){let w=[...P].reduce((x,y)=>pc(x)<=pc(y)?x:y);if(!rules.every(([p,h])=>(w&p)!==p||(h!==0n&&(w&h)===h))||!eq.every(([p,b])=>(pc(w&p)&1)===b))throw Error("witness check")}
  results.push({id,status,reason,sourceTernary:F.length,uniqueUnsignedMasks:n,clauses:clauses.length,units,taut,obsRank:basis.size,checkRank:eq.length,components:comp.size,largestComponent:Math.max(...comp.values()),minCheck:Math.min(...eq.map(x=>pc(x[0]))),probes,prop,ge,calls,ruleTests,prod,peak,steps,term})
 }
 return results
}
console.log(JSON.stringify(pooled(JSON.parse(require('node:fs').readFileSync(process.argv[2],'utf8'))),null,2));
