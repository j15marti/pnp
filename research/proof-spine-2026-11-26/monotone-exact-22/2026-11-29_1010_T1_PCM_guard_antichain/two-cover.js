function cover(D){
 let stats={pairs:0,xors:0,checks:0,deletions:0};const hi=r=>1n<<BigInt(r.toString(2).length-1);
 function red(r,F){for(let i=F.length-1;i>=0;i--)if(r&hi(F[i])){r^=F[i];stats.xors++}return r}
 function rel(G,F){let p=0n;for(let r of G){r=red(r,F);if(!r)continue;if(r===1n)return null;if(p&&p!==r)return null;p=r}return p}
 // independently reduce using low-pivot basis; check intersection codimension and complementary.
 function rank(F){let M=new Map();for(let r of F){while(r){let p=r&-r;if(M.has(p))r^=M.get(p);else{M.set(p,r);break}}}return M.size}
 function audit(F,A,B){stats.checks++;let n=F.length;
  if(rank([...F,A[0]??0n])<n)throw Error("rank");
  if(rank([...F,...A])!==n+1||rank([...F,...B])!==n+1||rank([...F,...A,1n])!==n+2||rank([...F,...B,1n])!==n+2||rank([...F,...A,...B])!==n+2||rank([...F,...A,...B,1n])!==n+2)throw Error("cover audit");
 }
 function reduce(input){let F=input.map(f=>f.map(BigInt));F.sort((a,b)=>b.length-a.length||a.join(",").localeCompare(b.join(",")));let cert=[];for(let i=0;i<F.length;i++){let f=F[i];if(!f)continue;let M=new Map();for(let j=0;j<F.length;j++){if(i===j||!F[j])continue;stats.pairs++;let q=rel(F[j],f);if(q===null||q===0n)continue;if(M.has(String(q^1n))){let k=M.get(String(q^1n));audit(f,F[j],F[k]);cert.push({f:f.map(String),a:F[j].map(String),b:F[k].map(String)});F[i]=null;stats.deletions++;break}M.set(String(q),j)}}return {F:F.filter(Boolean).map(f=>f.map(String)),cert}}
 let native=[];for(let [i,key] of [[0,"joint"],[1,"random"]]){let s={...stats},Q=reduce(D.certs[key].final),delta=Object.fromEntries(Object.keys(stats).map(k=>[k,stats[k]-s[k]]));native.push({alias:D.native[i].alias,rows:Q.F.reduce((s,f)=>s+f.length,0),factors:Q.F.length,reserve:D.native[i].reserve,delta,...Q})}
 // Random flat unions, exhaustive truth table. Build canonical singleton/pair clauses from assignments of coordinate bits, including deliberately covered flats.
 let seed=12345,rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n},queries=0,controls=0;
 function val(F,x){return F.some(f=>f.every(s=>{let a=BigInt(s),b=a&BigInt(2*x),p=Number(a&1n);while(b){b&=b-1n;p^=1}return !p}))}
 for(let t=0;t<160;t++){let h=3+rand(5),F=[];for(let k=0;k<12;k++){let a=[];for(let i=0;i<h;i++)if(rand(3)===0)a.push(String((2n<<BigInt(i))|BigInt(rand(2))));F.push(a)}let Q=reduce(F);for(let x=0;x<2**h;x++){queries++;if(val(F,x)!==val(Q.F,x))throw Error("control") }controls++}
 return {native,stats,queries,controls};
}
const fs=require('node:fs'); console.log(JSON.stringify(cover(JSON.parse(fs.readFileSync(process.argv[2],'utf8'))),null,2));
