// Independent source-CNF excess-defect checker. Node.js, no external libraries.
// Usage: node check_excess.js benchmarks.json defect-packing.json
// Source pins: corpus e315349cd6c1fe3fa696504859f28312f6aab69a, parent 3924e8ad1aab5c0f633d8669af633368c563c836.
function checkExcess(dimacs, groups, excess=3, cap=15000000) {
  const assert=(c,msg)=>{if(!c)throw Error(msg)};
  const lines=dimacs.trimEnd().split("\n"),head=lines.shift().split(/\s+/),n=Number(head[2]),C=lines.map(l=>l.trim().split(/\s+/).map(Number).slice(0,-1)),m=C.length;
  assert(head[0]==="p"&&head[1]==="cnf"&&Number(head[3])===m,"header");
  assert(C.every(c=>c.length===3&&c.every(l=>l!==0&&Math.abs(l)<=n)),"ternary");
  const row=C.map(c=>c.reduce((a,l)=>a^(1n<<BigInt(Math.abs(l)-1)),0n)),rhs=C.map(c=>1^c.reduce((a,l)=>a^Number(l<0),0));
  const used=new Set();
  for(const g of groups){let a=0n,b=0;for(const j of g){assert(j>=1&&j<=m&&!used.has(j),"group ids");used.add(j);a^=row[j-1];b^=rhs[j-1]}assert(a===0n&&b===1,"odd dependency")}
  const U=Array.from({length:m},(_,i)=>i).filter(i=>!used.has(i+1)),p=new Map(),deps=[];
  let xors=0;
  function parity(x){let y=0;while(x){x&=x-1n;y^=1}return y}
  for(let i=0;i<U.length;i++){let a=row[U[i]],b=BigInt(rhs[U[i]])|(1n<<BigInt(i+1));while(a){let k=0;while(((a>>BigInt(k))&1n)===0n)k++;if(!p.has(k)){p.set(k,[a,b]);break}const [r,s]=p.get(k);a^=r;b^=s;xors++}if(a===0n)deps.push(b)}
  const free=Array.from({length:n},(_,i)=>i).filter(i=>!p.has(i)),order=[...p.keys()].sort((a,b)=>b-a);
  function solve(z,x=0n){for(const k of order){const [a,b]=p.get(k);if(parity(a&x)!==parity(b&z))x|=1n<<BigInt(k)}return x}
  function mask(x){let a=0n;for(let i=0;i<m;i++){let k=0;for(const l of C[i])k+=Number((x>>BigInt(Math.abs(l)-1))&1n)^Number(l<0);if((k&1)===0)a|=1n<<BigInt(i)}return a}
  const base=mask(0n),B=free.map(j=>mask(solve(0n,1n<<BigInt(j)))^base);
  function choose(n,k){let a=1;for(let i=1;i<=k;i++)a=a*(n-i+1)/i;return Math.round(a)}
  const hypotheses=Array.from({length:Math.min(excess,U.length)+1},(_,i)=>choose(U.length,i)).reduce((a,b)=>a+b,0);
  assert(free.length<=2*Math.floor(Math.log2(8*dimacs.length))&&2**free.length*hypotheses<=cap,"cap");
  let V=[0n];for(const v of B)V=V.concat(V.map(x=>x^v));
  const chunks=Math.ceil(m/32),words=new Uint32Array(V.length*chunks);
  for(let j=0;j<V.length;j++)for(let k=0;k<chunks;k++)words[j*chunks+k]=Number((V[j]>>BigInt(32*k))&0xffffffffn);
  const pop=(x)=>{x=x-((x>>>1)&0x55555555);x=(x&0x33333333)+((x>>>2)&0x33333333);return Math.imul((x+(x>>>4))&0x0f0f0f0f,0x01010101)>>>24};
  let minimum=m+1,valid=0,inconsistent=0,popcounts=0,low=0;const byWeight=[];
  function evaluate(z,k){if(deps.some(b=>parity(b&z))){inconsistent++;return}valid++;const a=mask(solve(z));const A=Array.from({length:chunks},(_,j)=>Number((a>>BigInt(32*j))&0xffffffffn));let lm=m+1;
    for(let j=0;j<V.length;j++){let w=0;for(let l=0;l<chunks;l++)w+=pop(A[l]^words[j*chunks+l]);popcounts++;if(w<lm)lm=w;if(w<=groups.length+excess)low++}minimum=Math.min(minimum,lm);byWeight[k]=Math.min(byWeight[k]??m+1,lm)}
  function enumK(start,left,z,k){if(left===0){evaluate(z,k);return}for(let i=start;i<=U.length-left;i++)enumK(i+1,left-1,z|(1n<<BigInt(i+1)),k)}
  for(let k=0;k<=Math.min(excess,U.length);k++)enumK(0,k,1n,k);
  assert(valid+inconsistent===hypotheses,"coverage");
  return {n,m,groups:groups.length,outside:U.map(i=>i+1),rank:p.size,nullity:free.length,distinctShifts:new Set(V).size,hypotheses,valid,inconsistent,minimum,byWeight,low,lower:Math.min(minimum,groups.length+excess+1),xorRows:xors,popcounts,chunks};
}
const fs=require('node:fs'),crypto=require('node:crypto');
const corpus=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));const parent=JSON.parse(fs.readFileSync(process.argv[3],'utf8'));const F=corpus.instances.find(x=>x.id==='RANDOM-3CNF-40');const raw=Buffer.from(F.dimacs,'ascii');if(raw.length*8!==17480||crypto.createHash('sha256').update(raw).digest('hex')!=='cfaccaa692ef736e2b5eaadde2eda83ca7351e30cf066237fbe5c63eedb55e67')throw Error('source authentication');const r=checkExcess(F.dimacs,parent.packing.cert);if(r.lower!==28||r.minimum!==49||r.popcounts!==4634624)throw Error('replay mismatch');console.log(JSON.stringify(r,null,2));
