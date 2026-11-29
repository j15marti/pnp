/* Run with pinned helper, compiler, corpus and registry. Exports pilot; invoke pilot(helper,compile,corpus,registry). */
module.exports=function pilot(helper,compile,corpus,registry){
 const bit=i=>1n<<BigInt(i),hi=x=>x.toString(2).length-1;
 function xor(a,b){let c=new Set(a);for(let x of b)c.has(x)?c.delete(x):c.add(x);return c}
 function mul(a,b){let c=new Set();for(let x of a)for(let y of b){let z=x|y;c.has(z)?c.delete(z):c.add(z)}return c}
 function bits(x){let a=[];while(x){let b=x&-x;a.push(b);x^=b}return a}
 function basis(Q){let B=new Map(),ops=0;for(let q of Q){q=new Set(q);while(q.size){let p=0n;for(let x of q)if(x>p)p=x;if(!B.has(p)){B.set(p,q);break}q=xor(q,B.get(p));ops++}}return {Q:[...B.values()],ops}}
 function polarRank(Q){return basis(Q.map(q=>new Set([...q].filter(x=>x&&(x&(x-1n)))))).Q.length}
 function linearize(A,G,selectedGauge=null){
  const n=A.reps.length,constant=bit(n),mask=constant-1n,B=new Map(),deg=Array(n).fill(0);let ops=0,check=0;
  const rows=[];for(let v=0;v<G.types.length;v++)if(G.types[v]==="B"){let a=0n;for(let j=0;j<4;j++){let u=A.port[4*v+j];a^=bit(u);if(A.phase[4*v+j])a^=constant;deg[u]++}rows.push(a)}
  const gauge=selectedGauge===null?deg.reduce((a,b,i)=>b>deg[a]?i:a,0):selectedGauge;
  for(let a of [bit(gauge),...rows]){while(a&mask){let j=hi(a&mask);if(!B.has(j)){B.set(j,a);a=0n;break}a^=B.get(j);ops++}if(a) return {contradiction:true,gauge,ops}}
  const free=Array.from({length:n},(_,i)=>i).filter(i=>!B.has(i)),F=new Map(free.map((i,j)=>[i,new Set([bit(j)])]));
  for(let j of [...B.keys()].sort((a,b)=>a-b)){let a=B.get(j)^bit(j),q=new Set(a&constant?[0n]:[]);for(let u of bits(a&mask)){q=xor(q,F.get(hi(u)));ops++}F.set(j,q)}
  for(let a of [bit(gauge),...rows]){let q=new Set(a&constant?[0n]:[]);for(let u of bits(a&mask)){q=xor(q,F.get(hi(u)));check++}if(q.size)throw Error("linear substitution check")}
  let Q=[];for(let v=0;v<G.types.length;v++)if(G.types[v]==="B"){let f=Array.from({length:4},(_,j)=>xor(F.get(A.port[4*v+j]),new Set(A.phase[4*v+j]?[0n]:[]))),q=new Set([0n]);for(let i=0;i<4;i++)for(let j=i+1;j<4;j++){q=xor(q,mul(f[i],f[j]));ops++}Q.push(q)}
  return {Q,n:free.length,free,gauge,rank:B.size,ops,check,F};
 }
 function gauss(q,n,stats){q=new Set(q);let live=n,scale=1n;while(true){let pair=[...q].find(x=>x&&(x&(x-1n)));if(pair===undefined){if([...q].some(x=>x!==0n))return 0n;return (q.has(0n)?-1n:1n)*scale*(1n<<BigInt(live))}
   let a=pair&-pair,b=pair^a,A=new Set(),B=new Set(),C=new Set();
   for(let t of q){stats.termScans++;if(t===pair)continue;if(t&a)A.add(t^a);else if(t&b)B.add(t^b);else C.add(t)}
   q=xor(C,mul(A,B));live-=2;scale*=2n;stats.pairSteps++;
  }}
 function countOne(Q,n,cap,stats){let b=basis(Q);stats.basisXors+=b.ops;Q=b.Q;let r=Q.length;if(r>cap)return null;let sum=0n,q=new Set();for(let a=0;a<2**r;a++){if(a){let j=0,t=a;while(!(t&1)){j++;t>>=1}q=xor(q,Q[j])}sum+=gauss(q,n,stats);stats.sums++}let den=1n<<BigInt(r);if(sum<0n||sum%den)throw Error("noninteger count");return sum/den}
 function components(Q,n){let parent=Array.from({length:n},(_,i)=>i);function find(x){while(parent[x]!==x){parent[x]=parent[parent[x]];x=parent[x]}return x}function join(a,b){parent[find(a)]=find(b)}const scopes=Q.map(q=>{let u=0n;for(let t of q)u|=t;let s=bits(u).map(hi);for(let j=1;j<s.length;j++)join(s[0],s[j]);return s});let by=new Map();for(let i=0;i<n;i++){let a=find(i);if(!by.has(a))by.set(a,{vars:[],Q:[]});by.get(a).vars.push(i)}for(let i=0;i<Q.length;i++){let s=scopes[i];if(!s.length){if(Q[i].has(0n))return {contradiction:true,blocks:[]};continue}by.get(find(s[0])).Q.push(Q[i])}return {blocks:[...by.values()]}}
 function count(Q,n,cap=12){let C=components(Q,n),stats={sums:0,pairSteps:0,termScans:0,basisXors:0};if(C.contradiction)return {count:"0",blocks:0,stats};let result=1n,unknown=false,maxRank=0,maxVariables=0,ranks=[];for(let b of C.blocks){let r=basis(b.Q).Q.length;ranks.push(r);maxRank=Math.max(maxRank,r);maxVariables=Math.max(maxVariables,b.vars.length);let c=countOne(b.Q,b.vars.length,cap,stats);if(c===null)unknown=true;else if(c===0n)result=0n;else result*=c}return {count:result===0n?"0":unknown?null:result.toString(),blocks:C.blocks.length,maxRank,maxVariables,ranks,stats}}
 function brute(Q,n){let c=0;for(let x=0n;x<bit(n);x++){let ok=true;for(let q of Q){let z=0;for(let t of q)if((x&t)===t)z^=1;if(z){ok=false;break}}if(ok)c++}return c}

 function ev(q,x){let z=0;for(let t of q)if((x&t)===t)z^=1;return z}
 function restrict(Q,j,v){let b=bit(j);return Q.map(q=>{let s=new Set();for(let t of q){if((t&b)&&!v)continue;let u=t&~b;s.has(u)?s.delete(u):s.add(u)}return s})}
 function witness(Q,n){let C=Q,x=0n,queries=0,sums=0;for(let j=0;j<n;j++){let D=restrict(C,j,0),r=count(D,n,12);queries++;sums+=r.stats.sums;if(r.count===null)throw Error("cap");if(r.count!=="0"){C=D;continue}C=restrict(C,j,1);x|=bit(j)}if(Q.some(q=>ev(q,x)))throw Error("bad witness");return {x,queries,sums}}
 let out=[];for(let k of [1,4,16,32])for(let unsat of [false,true]){
 let clauses=Array.from({length:k},(_,i)=>[3*i+1,3*i+2,3*i+3]);if(unsat)clauses.push([1,2],[1,-2],[-1,2],[-1,-2]);
 let input={nvars:3*k,dimacs:`p cnf ${3*k} ${clauses.length}\n`+clauses.map(c=>c.join(" ")+" 0\n").join("")},G=compile(input).network,A=helper.normalize(G),best=null,attempts=0,linearOps=0,linearCheck=0,rankXors=0;
 for(let i=0;i<A.reps.length;i++){let L=linearize(A,G,i);attempts++;linearOps+=L.ops;linearCheck+=L.check||0;if(L.contradiction){best={L,r:0};break}let r=0;for(let b of components(L.Q,L.n).blocks){let q=basis(b.Q);r=Math.max(r,q.Q.length);rankXors+=q.ops}if(!best||r<best.r)best={L,r};if(r<=12)break}
 let L=best.L,r=L.contradiction?{count:"0"}:count(L.Q,L.n,12),w=null;
 if(r.count!==null&&r.count!=="0"){let W=witness(L.Q,L.n),car=A.reps.map((_,i)=>ev(L.F.get(i),W.x)),ports=Array.from(A.port,(i,p)=>car[i]^A.phase[p]);let checks=0;for(let [a,b,sgn] of G.edges){checks++;if((ports[a]^ports[b])!==sgn)throw Error("edge")}for(let i=0;i<G.types.length;i++){checks++;let q=ports.slice(4*i,4*i+4);if(G.types[i]==="E"?q.some(v=>v!==q[0]):q.reduce((a,b)=>a+b,0)!==2)throw Error("vertex")}w={queries:W.queries,sums:W.sums,physicalChecks:checks,portsHash:helper.sha256(ports.join("")+"\n"),ports:ports.join("")}}
 let direct=null;if(L.n<=12){direct=brute(L.Q,L.n);if(String(direct)!==r.count)throw Error("small brute disagreement")}
 out.push({k,unsat,hash:helper.sha256(JSON.stringify(G)+"\n"),N:(JSON.stringify(G)+"\n").length*8,attempts,linearOps,linearCheck,rankXors,gauge:A.reps[L.gauge],free:L.n,maxRank:best.r,count:r.count,stats:r.stats,blocks:r.blocks,direct,witness:w})
 }return out;
};