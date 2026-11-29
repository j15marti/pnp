// Exact SCC seed syndrome support, fixed rank, abstract mixed chart.
function seedResearch(){
 const bit=i=>1n<<BigInt(i),has=(x,i)=>Boolean(x&bit(i)),top=x=>x.toString(2).length-1;
 const indices=function*(x){while(x){let t=x&-x;yield top(t);x^=t}};
 const xor=a=>a.reduce((x,y)=>x^y,0n);
 const rank=a=>{const b=new Map();for(let x of a)while(x){let p=top(x);if(b.has(p))x^=b.get(p);else{b.set(p,x);break}}return b};
 const valid=(C,x)=>C.every(c=>c.some(l=>has(x,Math.abs(l)-1)===(l>0)));
 function solve2(n,C){
  let adj=Array.from({length:2*n},()=>[]),rev=Array.from({length:2*n},()=>[]);const v=l=>2*(Math.abs(l)-1)+Number(l<0);
  for(const c of C){if(!c.length)return null;let a=v(c[0]),b=v(c[c.length-1]);for(const [p,q] of [[a^1,b],[b^1,a]]){adj[p].push(q);rev[q].push(p)}}
  const seen=new Set(),order=[];function dfs(p){seen.add(p);for(const q of adj[p])if(!seen.has(q))dfs(q);order.push(p)}for(let i=0;i<2*n;i++)if(!seen.has(i))dfs(i);
  const comp=Array(2*n).fill(-1);function paint(p,k){comp[p]=k;for(const q of rev[p])if(comp[q]<0)paint(q,k)}let k=0;for(const p of order.reverse())if(comp[p]<0)paint(p,k++);
  let x=0n;for(let i=0;i<n;i++){if(comp[2*i]===comp[2*i+1])return null;if(comp[2*i]>comp[2*i+1])x|=bit(i)}if(!valid(C,x))throw Error("2sat");return x;
 }
 function support(n,C,H,cap=200000,rankCap=4){
  const baseline=solve2(n,C);if(baseline===null)return {status:"OK",S:new Map(),r:0,attempts:0};
  const delta=C.map(c=>c.map(l=>has(baseline,Math.abs(l)-1)?-l:l));const adj=Array.from({length:n},()=>[]);
  for(const c of delta)if(c.length===2){if(c[0]<0&&c[1]>0)adj[-c[0]-1].push(c[1]-1);if(c[1]<0&&c[0]>0)adj[-c[1]-1].push(c[0]-1)}
  const closures=[];for(let i=0;i<n;i++){let z=bit(i),stack=[i];while(stack.length)for(const j of adj[stack.pop()])if(!has(z,j)){z|=bit(j);stack.push(j)}closures.push(z)}
  const labels=new Map();for(let i=0;i<n;i++)if(valid(delta,closures[i]))labels.set(closures[i],(labels.get(closures[i])||0n)^H[i]);
  const gen=[...labels.keys()],r=rank([...labels.values()]).size,S=new Map();let attempts=0,aborted=false;
  const syndrome=x=>xor([...indices(x)].map(i=>H[i]));
  if(r>rankCap)return {status:"UNKNOWN",r,attempts,generators:gen.length};
  function visit(i,d,z){if(aborted)return;if(++attempts>cap){aborted=true;return}if(!valid(delta,z))return;const x=z^baseline;S.set(syndrome(x),x);if(d<r)for(let j=i;j<gen.length&&!aborted;j++)visit(j+1,d+1,z|gen[j])}
  visit(0,0,0n);return {status:aborted?"UNKNOWN":"OK",S,r,attempts,generators:gen.length};
 }
 function tests(){
  let rng=918273;function rand(n){rng=(Math.imul(rng,1664525)+1013904223)>>>0;return (rng>>>8)%n}
  const random={systems:0,syndromes:0,sat:0,unsat:0,attempts:0,maxRank:0};for(let t=0;t<600;t++){let n=3+rand(7),k=1+rand(4),C=[],m=rand(25);for(let j=0;j<m;j++){let a=1+rand(n),b=1+rand(n);C.push([rand(2)?a:-a,rand(2)?b:-b])}const H=Array.from({length:n},()=>BigInt(rand(1<<k))),res=support(n,C,H),truth=new Set();
   for(let x=0;x<2**n;x++)if(valid(C,BigInt(x)))truth.add(xor([...indices(BigInt(x))].map(i=>H[i])));
   if(res.status!=="OK"||res.S.size!==truth.size||[...truth].some(s=>!res.S.has(s)))throw Error("differential");for(const [s,x] of res.S)if(!valid(C,x)||xor([...indices(x)].map(i=>H[i]))!==s)throw Error("lift");random.systems++;random.syndromes+=2**k;random.sat+=truth.size;random.unsat+=2**k-truth.size;random.attempts+=res.attempts;random.maxRank=Math.max(random.maxRank,res.r)}
  const growth=[];for(const n of [8,16,32,64,128,256]){const C=Array.from({length:n-1},(_,i)=>[-(i+1),i+2]);const H=Array.from({length:n},(_,i)=>i===0?1n:i===n-1?2n:0n);const R=support(n,C,H);if(R.status!=="OK"||R.S.size!==3||R.S.has(1n))throw Error("chain");growth.push({n,r:R.r,attempts:R.attempts,attained:[...R.S.keys()].map(Number).sort(),SAT:2,UNSAT:1})}
  return {random,growth};
 }
 return {bit,has,top,indices,xor,rank,valid,solve2,support,tests};
}
if(require.main===module)console.log(JSON.stringify(seedResearch().tests(),null,2));
module.exports=seedResearch;
