const fs=require('node:fs');
function run(data){
 const meter={xors:0,scans:0,nodes:0,checks:0},limit=4000000;
 function parity(x){let b=0;while(x){x&=x-1n;b^=1}return b}
 function pivot(x,low=false){let y=x&~1n;return low?y&-y:1n<<BigInt(y.toString(2).length-1)}
 function reduce(x,B,low=false){for(const [p,r] of [...B].sort((a,b)=>a[0]<b[0]?(low?-1:1):(low?1:-1))){if(x&p){x^=r;meter.xors++}}return x}
 function insert(r,B,low=false){r=reduce(r,B,low);if(r===1n)return false;if(r)B.set(pivot(r,low),r);return true}
 function canon(rows,low=false){let B=new Map();for(let r of rows)if(!insert(r,B,low))return null;let a=[...B].sort((a,b)=>a[0]<b[0]?-1:1);for(let i=0;i<a.length;i++)for(let j=0;j<a.length;j++)if(i!==j&&(a[j][1]&a[i][0])){a[j][1]^=a[i][1];meter.xors++}return a.map(a=>a[1]).sort((a,b)=>a<b?-1:a>b?1:0)}
 function norm(F){return [...new Set(F.map(f=>canon(f)).filter(f=>f!==null).map(f=>f.join(",")))].sort()}
 function closure(F,guard,low=false){let B=new Map();for(let r of guard)if(!insert(r,B,low))return {dead:true};let live=[];
 for(;;){let before=B.size;live=[];for(let i=0;i<F.length;i++){meter.scans++;if(meter.scans+meter.xors>limit)throw Error("CAP");let f=F[low?F.length-1-i:i],r=canon(f.map(r=>reduce(r,B,low)),low);if(r===null)continue;if(!r.length)return {dead:true};if(r.length===1){if(!insert(r[0]^1n,B,low))return {dead:true}}else live.push(r)}
 if(B.size===before)return {dead:false,B,live}}
 }
 // Intersection of equation-row spans, retaining a provenance row from first span.
 function intersection(A,B){let D=new Map(),out=[];
 function add(r,t){while(r){let p=1n<<BigInt(r.toString(2).length-1);if(D.has(p)){let [q,u]=D.get(p);r^=q;t^=u;meter.xors+=2}else{D.set(p,[r,t]);return}}if(t)out.push(t)}
 for(let r of A)add(r,r);for(let r of B)add(r,0n);return canon(out)||[]}
 function solve(words,active){let proof=null,status="UNKNOWN",witness=null,consensus=0,maxDepth=0,leaves=0,kills=0;
 function dfs(G,allowed,depth){meter.nodes++;maxDepth=Math.max(maxDepth,depth);let live=[],dead=[];for(let j of allowed){let q=closure(words[j],G);if(q.dead){dead.push(j);kills++}else live.push([j,q])}
 if(!live.length){leaves++;return ["F",dead]}
 for(let [j,q] of live)if(!q.live.length){let x=0n;for(let [p,r] of [...q.B].sort((a,b)=>a[0]<b[0]?-1:1)){if(parity(r&x)^Number(r&1n))x|=p}if(words[j].some(f=>f.every(r=>(parity(r&x)^Number(r&1n))===0)))throw Error("bad witness");witness=[j,String(x)];return ["S",j,String(x)]}
 let shared=[...live[0][1].B.values()];for(let [,q] of live.slice(1))shared=intersection(shared,[...q.B.values()]);
 let old=new Map();for(let r of G)insert(r,old);let extra=[];for(let r of shared){let s=reduce(r,old);if(s>1n){extra.push(s);insert(s,old)}}consensus+=extra.length;
 let freq=new Map();for(let [,q] of live)for(let f of q.live)for(let r of f){let s=reduce(r,old)&~1n;if(s)freq.set(s,(freq.get(s)||0)+1+(f.length===2?2:0))}
 let opts=[...freq].sort((a,b)=>b[1]-a[1]||(a[0]<b[0]?-1:1));if(!opts.length)throw Error("no split");let r=opts[0][0],next=live.map(x=>x[0]),H=[...G,...extra];let p=dfs([...H,r],next,depth+1);if(witness)return p;let q=dfs([...H,r^1n],next,depth+1);if(witness)return q;return ["B",dead,extra.map(String),String(r),p,q]}
 try{proof=dfs([],words.map((_,i)=>i),0);status=witness?"SAT":"UNSAT"}catch(e){if(String(e)!=="Error: CAP")throw e}
 return {status,proof,witness,consensus,maxDepth,leaves,kills}}
 // Independent replay: low-pivot GE in reverse factor order; verify every discarded word and every shared row.
 function check(words,proof){function visit(G,ids,P){meter.checks++;if(P[0]==="F"){if(P[1].slice().sort().join()!=ids.slice().sort().join())throw Error("leaf coverage");for(let j of ids)if(!closure(words[j],G,true).dead)throw Error("leaf");return}
 if(P[0]!=="B")throw Error("type");let [_,dead,extra,r,L,R]=P;for(let j of dead)if(!ids.includes(j)||!closure(words[j],G,true).dead)throw Error("dead");
 let next=ids.filter(j=>!dead.includes(j)),H=[...G];for(let e of extra.map(BigInt)){for(let j of next)if(!closure(words[j],[...H,e^1n],true).dead)throw Error("consensus");H.push(e)}r=BigInt(r);visit([...H,r],next,L);visit([...H,r^1n],next,R)}
 visit([],words.map((_,i)=>i),proof)}
 let result=[];for(let n of data.native){let d=n.projection.symbolicDescriptor,b=n.projection.best,v=BigInt(b.v),w=BigInt(b.w),clear=~b.pivot.reduce((s,i)=>s|(1n<<BigInt(i+1)),0n),U=d.untouched.map(f=>f.map(BigInt)),T=d.touched.map(f=>f.map(BigInt)),words=[];
 // Rebuild each cofactor from original touched rows, then independently validate group descriptor.
 for(let word=0;word<4;word++){let z=(word&1?v:0n)^(word&2?w:0n),direct=T.map(f=>f.map(r=>(r&clear)^BigInt(parity(r&z)))),symbolic=[];for(let a=1;a<=3;a++)for(let t of d.groups[a])symbolic.push([...t.g.map(BigInt),BigInt(t.p)^BigInt(parity(BigInt(a&word)))]);if(JSON.stringify(norm(direct))!==JSON.stringify(norm(symbolic)))throw Error("cofactor mismatch");words.push([...U,...direct])}
 let before={...meter},s=solve(words,n.remaining);let discovery=Object.fromEntries(Object.keys(meter).map(k=>[k,meter[k]-before[k]]));let verified=false,replay=null;if(s.status==="UNSAT"){let prior={...meter};check(words,s.proof);replay=Object.fromEntries(Object.keys(meter).map(k=>[k,meter[k]-prior[k]]));verified=true}
 result.push({alias:n.alias,hash:n.hash,N:n.N,parentHash:n.parentHash,plane:b,cofactorRows:words.map(F=>F.reduce((s,f)=>s+f.length,0)),sharedRows:U.reduce((s,f)=>s+f.length,0),...s,verified,discovery,replay});meter.scans=0;meter.xors=0;meter.nodes=0;meter.checks=0}
 return result
}
console.log(JSON.stringify(run(JSON.parse(fs.readFileSync(process.argv[2],'utf8'))),null,2));
