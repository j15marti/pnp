// Independent serial guarded lanes. Five disjoint guards cover all Boolean assignments;
// all 31 intersections checked. No semantic inference from surviving relaxations.
function lanes(lib,instance,reg,own){
 const {sha,compile,normalize,project}=lib,C=compile(instance),g=C.network,hash=sha(JSON.stringify(g)+"\n");
 if(hash!==reg.sha256||8*(JSON.stringify(g).length+1)!==reg.N_bits||sha(instance.dimacs)!==reg.source_cnf.sha256||sha(JSON.stringify(C.source_map)+"\n")!==reg.source_map_sha256)throw Error("auth");
 const norm=normalize(g),p=project(norm.F),vs=[...new Set(p.fs.flatMap(f=>f.vs))].sort((a,b)=>a-b),ix=new Map(vs.map((v,i)=>[v,i])),n=vs.length;
 if(sha(JSON.stringify(p.fs)+"\n")!==own.chartHash||sha(JSON.stringify([norm.rep,norm.sign,p.trace])+"\n")!==own.mapHash)throw Error("chart");
 const F=p.fs.map(f=>({v:f.vs.map(v=>ix.get(v)),rows:f.rows,owners:f.owners})),anchor=ix.get(own.anchor),base=[[anchor,0]],degree=Array(n).fill(0);for(const f of F)for(const v of f.v)degree[v]++;
 const order=Array.from({length:n},(_,i)=>i).filter(i=>i!==anchor).sort((a,b)=>degree[b]-degree[a]||a-b),b=order.slice(0,4);
 const guards=b.map((v,i)=>[...b.slice(0,i).map(x=>[x,1]),[v,0]]);guards.push(b.map(v=>[v,1]));
 let coverage=0,intersections=[];for(let mask=1;mask<32;mask++){let map=new Map(),consistent=true,count=0;for(let i=0;i<5;i++)if(mask>>i&1){count++;for(let [v,w] of guards[i]){if(map.has(v)&&map.get(v)!==w)consistent=false;map.set(v,w)}}let words=consistent?2**(4-map.size):0;intersections.push(words);coverage+=(count%2?1:-1)*words}if(coverage!==16)throw Error("coverage");
 const cap=1000000;
 function lane(k,pins,method,seedFactors=[]){
  let work=0;const tick=(d=1)=>{work+=d;if(work>cap)throw Error("CAP")};
  function close(fs,d){if(!d)return null;let ch=true;while(ch){ch=false;for(const f of fs){let a=f.v.map(()=>0),hit=false;for(let w of f.rows){tick();if(f.v.every((v,j)=>d[v]&(1<<((w>>j)&1)))){hit=true;for(let j=0;j<f.v.length;j++)a[j]|=1<<((w>>j)&1)}}if(!hit)return null;for(let j=0;j<f.v.length;j++){let v=f.v[j],z=d[v]&a[j];if(z!==d[v]){d[v]=z;ch=true}}}}return d}
  const initial=()=>{let d=Array(n).fill(3);for(let [v,w] of pins){d[v]&=1<<w;if(!d[v])return null}return d};
  const fs=[...F,...seedFactors],before=work;let d=null,result="UNKNOWN",details={},exports=[];
  try{d=close(fs,initial());if(!d)return {method,status:"UNSAT",work,reason:"common GAC",exports:[]};let early=work;details.early=early;details.forced=d.filter(x=>x!==3).length;
   let live=fs.map(f=>({...f,rows:f.rows.filter(w=>{tick();return f.v.every((v,j)=>d[v]&(1<<((w>>j)&1)))})}));
   if(method==="occupancy"){/* early GAC is the terminal for this lane */}
   if(method==="affine"){let bank=new Map(),bad=false;
    function add(m,r){while(m){tick();let k=m.toString(2).length-1;if(!bank.has(k)){bank.set(k,[m,r]);return}let [x,y]=bank.get(k);m^=x;r^=y}if(r)bad=true}
    const parity=w=>{let t=0;while(w){t^=1;w&=w-1}return t};
    for(let i=0;i<n;i++)if(d[i]!==3)add(1n<<BigInt(i),d[i]===2?1:0);
    for(const f of live){for(let w=1;w<2**f.v.length;w++){let r=parity(w&f.rows[0]),ok=true;for(let z of f.rows){tick();if(parity(w&z)!==r){ok=false;break}}if(ok){let m=0n;for(let j=0;j<f.v.length;j++)if(w>>j&1)m|=1n<<BigInt(f.v[j]);add(m,r)}}}details.rank=bank.size;if(bad)result="UNSAT";
   }
   if(method==="bijunctive"){let adj=Array.from({length:2*n},()=>new Set());for(let v=0;v<n;v++)if(d[v]!==3){let b=d[v]===2?1:0;adj[2*v+(b^1)].add(2*v+b)}
    for(const f of live)for(let i=0;i<f.v.length;i++)for(let j=i+1;j<f.v.length;j++){let mask=0;for(let w of f.rows){tick();mask|=1<<(((w>>i)&1)+2*((w>>j)&1))}for(let w=0;w<4;w++)if(!(mask>>w&1)){let a=2*f.v[i]+(w&1),b=2*f.v[j]+(w>>1);adj[a].add(b^1);adj[b].add(a^1)}}
    let R=adj.map((_,i)=>{let q=[i],seen=new Set(q);for(let j=0;j<q.length;j++)for(let v of adj[q[j]]){tick();if(!seen.has(v)){seen.add(v);q.push(v)}}return seen});if(R.some((s,i)=>s.has(i^1)&&R[i^1].has(i)))result="UNSAT";details.arcs=adj.reduce((s,a)=>s+a.size,0)
   }
   if(method==="separator"){let joined=0;
    for(let i=0;i<live.length;i++)for(let j=i+1;j<live.length;j++){
     tick();let a=live[i],b=live[j],over=a.v.filter(v=>b.v.includes(v));if(over.length<2)continue;let scope=[...new Set([...a.v,...b.v])].sort((a,b)=>a-b);if(scope.length>8)continue;
     let rows=[];for(let wa of a.rows)for(let wb of b.rows){tick();if(over.every(v=>((wa>>a.v.indexOf(v))&1)===((wb>>b.v.indexOf(v))&1))){let w=0;for(let z=0;z<scope.length;z++){let v=scope[z],k=a.v.indexOf(v);w|=((k>=0?wa>>k:wb>>b.v.indexOf(v))&1)<<z}rows.push(w)}}
     rows=[...new Set(rows)].sort((a,b)=>a-b);joined++;if(!rows.length){result="UNSAT";details.emptyJoin=[i,j];break}
     // Export a new unit from checked cross-scope join, independently replay via full enumeration of union.
     for(let z=0;z<scope.length;z++){let v=scope[z];if(d[v]!==3)continue;let vals=new Set(rows.map(w=>(w>>z)&1));if(vals.size!==1)continue;let value=[...vals][0];
      for(let w=0;w<2**scope.length;w++){tick();if(((w>>z)&1)===value||!scope.every((v,k)=>d[v]&(1<<((w>>k)&1))))continue;let x=a.v.reduce((t,v,i)=>t|(((w>>scope.indexOf(v))&1)<<i),0),y=b.v.reduce((t,v,i)=>t|(((w>>scope.indexOf(v))&1)<<i),0);if(a.rows.includes(x)&&b.rows.includes(y))throw Error("join export")}
      if(!exports.some(f=>f.v[0]===v&&f.rows[0]===value))exports.push({v:[v],rows:[value],owners:[...new Set([...a.owners,...b.owners])],parents:[i,j]});
     }
    }details.joined=joined;details.exported=exports.length;
   }
   if(method==="guarded-DAG"){let nodes=0;function rec(pins,d){nodes++;tick();let q=close(fs,d);if(!q)return 0;let v=order.find(v=>q[v]===3);if(v===undefined)return {sat:true};let l=q.slice(),r=q.slice();l[v]=1;r[v]=2;let A=rec([...pins,[v,0]],l);if(A?.sat)return A;let B=rec([...pins,[v,1]],r);if(B?.sat)return B;return [v,A,B]}
    const proof=rec(pins,d.slice());details.nodes=nodes;details.proof=proof;if(!proof?.sat){ // independent reverse verification on original chart and the guarded seed constraints
     function reverse(pins){let d=Array(n).fill(3);for(let [v,b] of pins){d[v]&=1<<b;if(!d[v])return true}while(true){let change=false;for(let i=fs.length-1;i>=0;i--){let f=fs[i],rows=f.rows.filter(w=>{tick();return f.v.every((v,j)=>d[v]&(1<<((w>>j)&1)))});if(!rows.length)return true;for(let j=0;j<f.v.length;j++){let v=f.v[j],z=d[v]&rows.reduce((m,w)=>m|(1<<((w>>j)&1)),0);if(z!==d[v]){d[v]=z;change=true}}}if(!change)return false}}
     function verify(t,p){if(t===0)return reverse(p);if(!Array.isArray(t)||p.some(x=>x[0]===t[0]))return false;return verify(t[1],[...p,[t[0],0]])&&verify(t[2],[...p,[t[0],1]])}if(!verify(proof,pins))throw Error("bad guarded proof");result="UNSAT";
    }
   }
   if(method==="stochastic"){let seed=1701+k,conflicts=0,attempts=0;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};for(let j=0;j<16;j++){let a=order[rand()%order.length],b=order[rand()%order.length];if(a===b)continue;let x=rand()>>>31,y=rand()>>>31,q=d.slice();q[a]&=1<<x;q[b]&=1<<y;attempts++;if(!q[a]||!q[b]||!close(fs,q))conflicts++}details={...details,attempts,conflicts};}
  }catch(e){if(e.message!=="CAP")throw e;result="CAP-UNKNOWN"}
  return {method,status:result,work,details,exports};
 }
 let rows=[];for(let k=0;k<5;k++){let pins=[...base,...guards[k]],arms=["occupancy","affine","bijunctive","separator","guarded-DAG","stochastic"].map(m=>lane(k,pins,m)),ex=arms[3].exports,hybrid=ex.length?lane(k,pins,"occupancy",ex):null;let guardArtifact=JSON.stringify(pins.map(([v,w])=>[vs[v],w]).sort((a,b)=>a[0]-b[0]))+"\n",gid="GUARD-v1:sha256:"+sha(JSON.stringify(["PNP-GUARD-v1","STRICT-EB4-v1:sha256:"+hash,"EB-PORT-PINS-v1",sha(guardArtifact)])+"\n"),residual="RESIDUAL-v1:sha256:"+sha(JSON.stringify(["PNP-RESIDUAL-v1","STRICT-EB4-v1:sha256:"+hash,gid,"T4-OWNER-TABLES-v1",own.chartHash,own.mapHash])+"\n");rows.push({guard:JSON.parse(guardArtifact),gid,residual,arms,hybrid})}
 return {id:instance.id,hash,N:reg.N_bits,chart:own.chartHash,baseGuard:own.gid,coverage,intersections,rows,mode:"independent serial, stochastic diagnostic only"};
}
module.exports={lanes};
