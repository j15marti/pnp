function pairs(F,V,peer=null){
 let n=V.length,at=new Map(V.map((v,i)=>[v,i])),C=F.flatMap(f=>f.cost.flatMap((c,w)=>c===0?[]:[f.vs.map((v,j)=>2*at.get(v)+(1^((w>>j)&1)))])),P=new Set(F.slice(0,F.length>>1).flatMap(f=>f.vs)),Q=new Set(F.slice(F.length>>1).flatMap(f=>f.vs)),shared=V.map((v,i)=>P.has(v)&&Q.has(v)?i:-1).filter(i=>i>=0),degree=V.map(v=>F.reduce((s,f)=>s+Number(f.vs.includes(v)),0)),source=V.map((_,i)=>i),target=source.slice().sort((a,b)=>Number(shared.includes(b))-Number(shared.includes(a))||degree[b]-degree[a]||a-b);
 let seed=[],seedEvidence=null;
 if(peer){let U=[...new Set(peer.regions.flat())].sort((a,b)=>a-b),owners=F.map((f,i)=>f.vs.every(v=>U.includes(v))?i:-1).filter(i=>i>=0),good=0,bad=0,reads=0;for(let w=0;w<2**U.length;w++){let z=0;for(let i of owners){let f=F[i],a=f.vs.reduce((s,v,j)=>s+(((w>>U.indexOf(v))&1)<<j),0);reads++;z+=f.cost[a]}if(!z){good++;if(peer.boundary.every((v,i)=>((w>>U.indexOf(v))&1)===peer.bad[i]))bad++}}if(bad)throw Error("seed invalid");seed=[peer.boundary.map((v,i)=>2*at.get(v)+(1^peer.bad[i]))];seedEvidence={U,owners,good,bad,reads,seed}}
 function arm(name,order,seed=[],mode=0){
  let db=C.concat(seed),occ=Array.from({length:2*n},()=>[]),learn=[],seen=new Set(),ct={build:0,prop:0,verify:0,graph:0,feedback:0},cap=1300000,attempts=0,passes=0,terminal=null,eqs=[],width=shared.length,flipLog=[],why=null;
  let total=()=>Object.values(ct).reduce((s,v)=>s+v,0),tick=(k,a=1)=>{if(total()+a>cap)throw Error("cap");ct[k]+=a};
  const insert=(c,i)=>{seen.add(c.slice().sort((a,b)=>a-b).join());for(let l of c){tick("build");occ[l].push(i)}};
  db.forEach(insert);
  function up(pins,check=false){let A=new Int8Array(n);A.fill(-1);let q=[];function set(l){let i=l>>1,b=l&1;if(A[i]>=0)return A[i]===b;A[i]=b;q.push(l);return true}for(let l of pins)if(!set(l))return true;for(let c of db)if(!c.length||c.length===1&&!set(c[0]))return true;
   function visit(c){let k=0,last;for(let l of c){tick(check?"verify":"prop");if(A[l>>1]===(l&1))return true;if(A[l>>1]<0){k++;last=l}}return k>1||k===1&&set(last)}
   if(check){let s=-1;while(s!==q.length){s=q.length;for(let i=db.length-1;i>=0;i--)if(!visit(db[i]))return true}}else for(let i=0;i<q.length;i++)for(let j of occ[q[i]^1])if(!visit(db[j]))return true;return false}
  function graph(){let R=Array.from({length:2*n},(_,i)=>1n<<BigInt(i));for(let c of db){tick("graph");if(c.length===2){R[c[0]^1]|=1n<<BigInt(c[1]);R[c[1]^1]|=1n<<BigInt(c[0])}if(c.length===1)R[c[0]^1]|=1n<<BigInt(c[0])}for(let k=0;k<2*n;k++)for(let i=0;i<2*n;i++){tick("graph");if(R[i]&(1n<<BigInt(k)))R[i]|=R[k]}
   let reach=(a,b)=>!!(R[a]&(1n<<BigInt(b)));for(let i=0;i<n;i++)if(reach(2*i,2*i+1)&&reach(2*i+1,2*i)){if(!up([2*i],true)||!up([2*i+1],true))throw Error("SCC check");terminal={type:"opposite checked UP paths",v:V[i]};return}
   let rel=[],basis=new Map();for(let i of shared){for(let v of [0,1])if(reach(2*i+(1^v),2*i+v))rel.push([i,-1,v]);for(let j of shared)if(j>i)for(let v of [0,1])if(reach(2*i,2*j+v)&&reach(2*j+v,2*i))rel.push([i,j,v])}
   let checked=[];for(let [i,j,v] of rel){if(j<0){if(!up([2*i+(1^v)],true))throw Error("unit check")}else for(let a of [0,1])if(!up([2*i+a,2*j+(1^(a^v))],true))throw Error("eq check");let x=(1n<<BigInt(i))^(j<0?0n:1n<<BigInt(j));while(x){tick("graph");let p=x&-x;if(!basis.has(p)){basis.set(p,x);checked.push([V[i],j<0?null:V[j],v]);break}x^=basis.get(p)}}eqs=checked;width=shared.length-basis.size;
  }
  try{if(up([])){if(!up([],true))throw Error("UP");terminal={type:"UP"}}else{
   if(mode){let A=Array(n).fill(0),score=()=>{let bad=0,zero=0;for(let c of db){let k=0,s=0;for(let l of c){tick("feedback");if(A[l>>1]===(l&1)){k++;s+=(l&1)?1:-1}}if(!k)bad++;else if(s%3===0)zero++}return [bad,zero]};let current=score();for(let t=0;t<n;t++){let best=null,plain=null;for(let i of source){A[i]^=1;let q=score();A[i]^=1;if(q[0]>=current[0])continue;if(!plain||q[0]<plain.q[0])plain={i,q};if(!best||q[0]<best.q[0]||mode===2&&q[0]===best.q[0]&&q[1]<best.q[1])best={i,q}}if(!best)break;A[best.i]^=1;current=best.q;flipLog.push({i:V[best.i],score:current,changed:best.i!==plain.i})}order=order.slice().sort((a,b)=>A[b]-A[a]||order.indexOf(a)-order.indexOf(b))}
   let changed=true;while(changed&&!terminal){changed=false;passes++;outer:for(let a=0;a<order.length;a++)for(let b=a+1;b<order.length;b++)for(let u of [0,1])for(let v of [0,1]){let c=[2*order[a]+u,2*order[b]+v].sort((a,b)=>a-b);if(seen.has(c.join()))continue;attempts++;if(!up(c.map(l=>l^1)))continue;if(!up(c.map(l=>l^1),true))throw Error("RUP mismatch");insert(c,db.length);db.push(c);learn.push(c);changed=true;if(learn.length%4===0){if(up([])){if(!up([],true))throw Error("UP check");terminal={type:"UP"};break outer}graph();if(terminal)break outer}}}
   if(!terminal)graph();
  }}catch(e){if(String(e)!=="Error: cap")throw e;why="cap"}
  return {name,status:terminal?"UNSAT":"UNKNOWN",attempts,passes,learn,eqs,width,initialWidth:shared.length,terminal,why,ct,events:total(),flipLog}
 }
 let arms=[arm("source",source),arm("cut-degree",target)];if(seed.length)arms.push(arm("peer-seed",target,seed));arms.push(arm("table",target,[],1),arm("table-mod3",target,[],2));return {literalEncoding:"2*index in V + truth bit",V,shared:shared.map(i=>V[i]),seedEvidence,arms};
}
if(typeof module!=="undefined")module.exports={pairs};
