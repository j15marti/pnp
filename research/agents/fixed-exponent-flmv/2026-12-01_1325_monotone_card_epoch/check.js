/* Run: node check.js /path/to/pinned/benchmarks.json */
function check(corpus) {
  function assert(b,msg){if(!b)throw Error(msg)}
  let rng=3271284;function rand(n){rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng%n}
  function sat(cs,n){let nodes=0;function rec(F){nodes++;while(true){if(F.some(c=>c.length===0))return false;if(!F.length)return true;const u=F.find(c=>c.length===1);if(!u)break;F=F.filter(c=>!c.includes(u[0])).map(c=>c.filter(l=>l!==-u[0]))}let c=F.reduce((a,b)=>a.length<=b.length?a:b),v=c[0];return rec([...F,[v]])||rec([...F,[-v]])}const value=rec(cs);return {value,nodes}}
  function evalCNF(cs,mask){return cs.every(c=>c.some(l=>Boolean((mask>>(Math.abs(l)-1))&1)===(l>0)))}
  function qbf(cs,qs,i=0,mask=0){if(i===qs.length)return evalCNF(cs,mask);let a=qbf(cs,qs,i+1,mask),b=qbf(cs,qs,i+1,mask|(1<<i));return qs[i]==="E"?a||b:a&&b}
  function cutBinary(m,ask){let l=0,r=m+1,calls=0;while(r-l>1){let t=(l+r)>>1;calls++;if(ask(t))l=t;else r=t}return {cut:l,calls}}
  function boundary(m,t,ask){return t>=0&&t<=m&&ask(t)&&(t===m||!ask(t+1))}
  let stats={randomBanks:0,prefixComparisons:0,cutClaims:0,adaptiveGames:0,adaptiveClaims:0,acceptedClaims:0,visibilityCases:0};
  const pool=[];
  for(let i=0;i<720;i++){let n=1+rand(6),m=1+rand(8),cs=Array.from({length:m},()=>Array.from({length:1+rand(3)},()=>{let v=1+rand(n);return rand(2)?v:-v})),qs=Array.from({length:n},()=>rand(2)?"E":"A");if(i%3===0)qs.fill("E");else if(i%3===1)qs=qs.map((_,j)=>j%2?"A":"E");else qs=qs.map((_,j)=>j%2?"E":"A");const ask=t=>qbf(cs.slice(0,t),qs);const c=cutBinary(m,ask).cut;stats.randomBanks++;for(let t=0;t<=m;t++){assert(ask(t)===(t<=c),"prefix");stats.prefixComparisons++;assert(boundary(m,t,ask)===(t===c),"boundary");stats.cutClaims++}if(m>=4&&n<=5)pool.push({cs:cs.slice(0,4),qs})}
  assert(pool.length>3,"pool");
  for(let g=0;g<200;g++){const bank=(epoch,state)=>pool[(g*7+epoch*19+state*11)%pool.length];function run(cuts,truth){let state=0,valid=true;for(let e=0;e<3;e++){let B=bank(e,state),ask=t=>qbf(B.cs.slice(0,t),B.qs),cut=truth?cutBinary(4,ask).cut:cuts[e];if(!truth)valid=valid&&boundary(4,cut,ask);let r=(state+e+g)%5;for(let j=0;j<6;j++){let bit=truth?ask(r):r<=cut;state=(state*3+Number(bit)+r+e)%31;r=(r*2+Number(bit)+state)%5}}return{state,valid}}let expected=run([],true).state,accepted=0;for(let a=0;a<5;a++)for(let b=0;b<5;b++)for(let c=0;c<5;c++){let z=run([a,b,c],false);stats.adaptiveClaims++;if(z.valid){accepted++;assert(z.state===expected,"endpoint");stats.acceptedClaims++}}assert(accepted===1,"unique adaptive trace");stats.adaptiveGames++}
  const eq=[[1,-2],[-1,2]];
  assert(qbf(eq,["A","E"])&&!qbf(eq,["E","A"]),"causal reversal");stats.visibilityCases+=2;
  assert(!qbf([[1]],["A"])&&qbf([[1]],["E"]),"prefix polarity");stats.visibilityCases+=2;
  const odd=[[1,-2],[-1,2],[2,-3],[-2,3],[1,3],[-1,-3]];
  assert(!sat(odd,3).value,"odd ring");for(let i=0;i<3;i++)assert(sat(odd.filter((_,j)=>Math.floor(j/2)!==i),3).value,"pair");stats.visibilityCases+=4;
  for(let x=0;x<2;x++)assert([0,1].some(y=>x===y),"public");assert(![0,1].some(y=>[0,1].every(x=>x===y)),"hidden");stats.visibilityCases+=3;
  assert([0,1,2].every(i=>(i+1)%3!==i),"rotation");
  let pcm=[];for(let n of [4,6,8,10,12,24,48,96]){let cs=[];for(let i=0;i<n;i++){let a=i+1,b=(i+1)%n+1,c=(i+2)%n+1;cs.push([a,b,c],[-a,-b],[-a,-c],[-b,-c])}let nodes=0,ask=t=>{let s=sat(cs.slice(0,t),n);nodes+=s.nodes;return s.value};let res=cutBinary(cs.length,ask);assert(boundary(cs.length,res.cut,ask),"PCM boundary");let count=0;for(let a=0;a<2;a++)for(let b=0;b<2;b++){let x=[a,b];for(let j=2;j<n;j++)x.push(1^x[j-1]^x[j-2]);if(x.every((v,i)=>v+x[(i+1)%n]+x[(i+2)%n]===1))count++}assert((res.cut===cs.length)===(count>0),"PCM source");if(n<=12){let c=0;for(let mask=0;mask<(1<<n);mask++)if(evalCNF(cs,mask))c++;assert(c===count,"PCM count")}pcm.push({n,clauses:cs.length,cut:res.cut,binaryCalls:res.calls,nodes,solutions:count})}
  const x=corpus.instances.find(x=>x.id==="RANDOM-3CNF-40");let hash=2166136261;for(let c of x.dimacs)hash=Math.imul(hash^c.charCodeAt(0),16777619)>>>0;assert(hash.toString(16).padStart(8,"0")===x.checksum_fnv1a32&&x.dimacs.length*8===x.encoded_bits_ascii,"source");let cs=x.dimacs.trim().split("\n").slice(1).map(s=>s.trim().split(/\s+/).map(Number).slice(0,-1));let nodes=0;const ask=t=>{const z=sat(cs.slice(0,t),x.nvars);nodes+=z.nodes;return z.value};let res=cutBinary(cs.length,ask);assert(boundary(cs.length,res.cut,ask)&&res.cut<cs.length,"random40 boundary");let binaryNodes=nodes;for(let t=0;t<=cs.length;t++)assert(ask(t)===(t<=res.cut),"random40 full prefix");return {stats,pcm,random40:{bits:x.encoded_bits_ascii,fnv:hash.toString(16),clauses:cs.length,cut:res.cut,binaryCalls:res.calls,nodesBinaryAndBoundary:binaryNodes,nodesAll: nodes,allPrefixes:cs.length+1}};
}
if(require.main===module) console.log(JSON.stringify(check(JSON.parse(require('fs').readFileSync(process.argv[2],'utf8'))),null,2));
module.exports=check;
