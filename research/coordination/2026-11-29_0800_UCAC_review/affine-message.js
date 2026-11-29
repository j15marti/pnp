// Reproduce: node affine-message.js compile.js benchmarks.json registry.json native.js quadratic-fiber.js sha.js
const fs=require('node:fs');
const pilot=function pilot(compile,data,reg,sha,run,quadCount){
 const C={xor:0,tagScan:0,localRows:0,periodTests:0,projectionTests:0,rounds:0,brute:0};
 const parity=x=>{let p=0;while(x){p^=1;x&=x-1n}return p};
 const ib=x=>{let p=0;while(x){p^=1;x&=x-1}return p};
 function add(B,x,t=0n){while(x){let k=x.toString(2).length-1,a=B.get(k);if(!a){B.set(k,[x,t]);return null}x^=a[0];t^=a[1];C.xor++}return t}
 function reduce(B,x){let t=0n;for(const k of [...B.keys()].sort((a,b)=>b-a))if((x>>BigInt(k))&1n){let a=B.get(k);x^=a[0];t^=a[1];C.xor++}return [x,t]}
 function local(B){return [...B.values()].map(a=>a[0])}
 // chart factor: independent observation masks; explicit tags with allowed rows.
 function compress(f){const n=f.masks.length,R=[...new Set(f.rows)],S=new Set(R);if(!R.length)return f;
  const P=new Map();for(let a of R){let h=a^R[0],ok=true;for(let r of R){C.periodTests++;if(!S.has(r^h)){ok=false;break}}if(ok)add(P,BigInt(h))}
  const V=new Map();for(let a=0;a<2**n;a++)if(local(P).every(p=>!parity(BigInt(a)&p)))add(V,BigInt(a)); // local width <=7 in native pilot
  const coeff=local(V).map(Number),masks=coeff.map(a=>f.masks.reduce((z,m,j)=>a&(1<<j)?z^m:z,0n)),rows=[...new Set(R.map(r=>coeff.reduce((z,a,j)=>z|(ib(r&a)<<j),0)))];
  if(rows.length*2**P.size!==R.length)throw Error("period cardinality");return {masks,rows,id:f.id}
 }
 function shared(F){
  const B=new Map(),D=[];let at=0;
  for(let f of F)for(let m of f.masks){let t=add(B,m,1n<<BigInt(at++));if(t!==null)D.push(t)}
  let offset=0;return F.map(f=>{let n=f.masks.length,Q=new Map(),mask=(1n<<BigInt(n))-1n;
   for(let d of D){C.tagScan++;add(Q,(d>>BigInt(offset))&mask)}offset+=n;
   let coeff=local(Q).map(Number),tags=new Set(f.rows.map(r=>{C.projectionTests++;return coeff.reduce((z,a,j)=>z|(ib(r&a)<<j),0)}));
   let A=new Map(),arr=[...tags];if(arr.length)for(let a of arr)add(A,BigInt(a^arr[0]));
   return {id:f.id,rank:coeff.length,coeff,tagCount:tags.size,affine:tags.size>0&&tags.size===2**A.size,full:tags.size===2**coeff.length}
  })
 }
 function peel(F){let removed=[],stats=[],first=null;while(F.length){C.rounds++;let s=shared(F);if(!first)first=s;let rem=s.filter(x=>x.full);stats.push({factors:F.length,rankHistogram:s.reduce((m,x)=>(m[x.rank]=(m[x.rank]||0)+1,m),{}),full:rem.length,properAffine:s.filter(x=>x.affine&&!x.full).length});if(!rem.length)break;let ids=new Set(rem.map(x=>x.id));removed.push(...rem);F=F.filter(f=>!ids.has(f.id))}return {F,stats,removed,first}}
 function normalized(F,n){
  const affine=new Map();for(let f of F){if(!f.rows.length)throw Error("empty factor");let a=f.rows[0],span=new Map();for(let r of f.rows)add(span,BigInt(r^a));for(let k=1;k<2**f.vs.length;k++)if(local(span).every(v=>!parity(v&BigInt(k)))){let row=f.vs.reduce((v,i,j)=>k&(1<<j)?v^(1n<<BigInt(i)):v,0n),t=BigInt(ib(k&a));let rr=add(affine,row,t);if(rr===1n)throw Error("affine contradiction")}}
  // high-pivot echelon rows, solve masks in increasing coordinate order.
  let forms=[],offsets=[];for(let i=0;i<n;i++){let b=affine.get(i);if(!b){forms.push(1n<<BigInt(i));offsets.push(0);continue}let [a,t]=b,m=0n,c=Number(t);for(let j=0;j<i;j++)if((a>>BigInt(j))&1n){m^=forms[j];c^=offsets[j]}forms.push(m);offsets.push(c)}
  let factors=F.map((f,id)=>{const b=new Map(),masks=[];for(let i of f.vs){let t=add(b,forms[i],1n<<BigInt(masks.length));if(t===null)masks.push(forms[i])}
   // reconstruct local forms in a fresh basis, since dependent insertions do not change it.
   let coeff=f.vs.map(i=>Number(reduce(b,forms[i])[1]));let allowed=new Set(f.rows),rows=[];for(let x=0;x<2**masks.length;x++){C.localRows++;let y=f.vs.reduce((v,i,j)=>v|((ib(x&coeff[j])^offsets[i])<<j),0);if(allowed.has(y))rows.push(x)}return compress({masks,rows,id})});
  return {factors,affineRank:affine.size}
 }
 const native=run(compile,data,reg,sha,(F,n,stage)=>{
   let unique=new Map();for(let f of F){let k=f.vs.join(",");if(!unique.has(k))unique.set(k,{vs:f.vs,rows:f.rows});else unique.get(k).rows=unique.get(k).rows.filter(x=>f.rows.includes(x))}
   let inp=[...unique.values()];try{let z=normalized(inp,n),p=peel(z.factors);return {stage,affineRank:z.affineRank,factors:inp.length,stats:p.stats,removed:p.removed.length,remaining:p.F.length}}catch(e){return {stage,error:String(e)}}
 });
 let seed=8301;const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed>>>16};let controls={cases:0,sat:0,unsat:0,removed:0,assignmentChecks:0};
 for(let t=0;t<180;t++){let n=3+rng()%5,F=[];for(let j=0;j<1+rng()%6;j++){let b=new Map(),masks=[];for(let k=0;k<3;k++){let a=BigInt(1+rng()%((1<<n)-1));if(add(b,a)===null)masks.push(a)}let rows=Array.from({length:2**masks.length},(_,i)=>i).filter(()=>rng()%3!==0);F.push(compress({id:j,masks,rows}))}
 const sat=(fs,x)=>fs.every(f=>f.rows.includes(f.masks.reduce((z,m,i)=>z|(parity(m&BigInt(x))<<i),0)));
 let p=peel(F),A=false,B=false;for(let x=0;x<2**n;x++){controls.assignmentChecks++;A||=sat(F,x);B||=sat(p.F,x)}if(A!==B)throw Error("peel mismatch");controls.cases++;controls[A?"sat":"unsat"]++;controls.removed+=p.removed.length}
 let star=quadCount();return {native,controls,star,costs:C};
};
const starExperiment=function starExperiment(acquire,count,ev,xor){
 let seed=49531;const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed>>>16};
 function restrict(Q,n,pins){let free=[],map=new Map();for(let i=0;i<n;i++)if(!pins.has(i)){map.set(i,free.length);free.push(i)}return {n:free.length,Q:Q.map(q=>{let terms=[];for(let m of q){let keep=true,a=0n;for(let i=0;i<n;i++)if((m>>BigInt(i))&1n){if(pins.has(i)){if(!pins.get(i)){keep=false;break}}else a|=1n<<BigInt(map.get(i))}if(keep)terms=xor(terms,[a])}return terms})}}
 function solve(Q,n,leaf){if(leaf.some(a=>!a.length))return 0n;let pins=new Map();leaf.forEach((a,i)=>{if(a.length===1)pins.set(i,a[0])});let s=restrict(Q,n,pins);return count(acquire(s.Q,0,s.n),0n,s.Q.length)}
 let random={cases:0,sat:0,unsat:0,checks:0};for(let t=0;t<150;t++){let n=2+rng()%6,r=1+rng()%3,mon=[0n];for(let i=0;i<n;i++){mon.push(1n<<BigInt(i));for(let j=i+1;j<n;j++)mon.push((1n<<BigInt(i))|(1n<<BigInt(j)))}let Q=Array.from({length:r},()=>mon.filter(()=>rng()%5===0)),leaf=Array.from({length:n},()=>[[0],[1],[0,1],[0,1]][rng()%4]);let z=0n;for(let x=0;x<2**n;x++){random.checks++;if(leaf.every((a,i)=>a.includes((x>>i)&1))&&Q.every(q=>!ev(q,BigInt(x))))z++}if(solve(Q,n,leaf)!==z)throw Error("star mismatch");random.cases++;random[z?"sat":"unsat"]++}
 let growing=[];for(let n of [8,16,32,64,128,256]){let Q=[[0n,...Array.from({length:n/2},(_,j)=>3n<<BigInt(2*j))]];let leaf=Array.from({length:n},()=>[0]);leaf[0]=[1];leaf[1]=[1];let yes=solve(Q,n,leaf);leaf[1]=[0];let no=solve(Q,n,leaf);if(yes!==1n||no!==0n)throw Error("growth");growing.push({hubRank:n,edgeRanks:1,hubEquationRank:1,scalarQueries:2,yes:yes.toString(),no:no.toString()})}return {random,growing}
};
const compiler=fs.readFileSync(process.argv[2],'utf8'),data=JSON.parse(fs.readFileSync(process.argv[3])),registry=JSON.parse(fs.readFileSync(process.argv[4])),prev=fs.readFileSync(process.argv[5],'utf8'),quad=fs.readFileSync(process.argv[6],'utf8'),helper=fs.readFileSync(process.argv[7],'utf8');
let compile=new Function(compiler.slice(compiler.indexOf("function compile"),compiler.indexOf("function auditLocal"))+"\nreturn compile;")();
let sha=new Function(helper.replace("module.exports=sha256;","return sha256;"))();
let nativeSrc=prev.slice(prev.indexOf("function run"),prev.indexOf("console.log(JSON.stringify(run")).replace("function run(compile,data,reg,sha)","function run(compile,data,reg,sha,hook)").replace("const initial=F.length;","const initial=F.length;const rootProbe=hook(F,chart.n,'root');").replace("const vars=[...new Set(F.flatMap(f=>f.vs))];","const residualProbe=hook(F,chart.n,'projected');const vars=[...new Set(F.flatMap(f=>f.vs))];").replace("return {initial,eliminations","return {rootProbe,residualProbe,initial,eliminations");
let run=new Function(nativeSrc+"\nreturn run;")();
let quadSrc=quad.slice(quad.indexOf(" let seed="),quad.indexOf(" let controls="));
let quadCount=new Function(quadSrc+"\nreturn ("+starExperiment.toString()+")(acquire,count,ev,xor);");
console.log(JSON.stringify(pilot(compile,data,registry,sha,run,quadCount),null,2));