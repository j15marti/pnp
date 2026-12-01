// Node.js: node check.js /path/to/pinned/benchmarks.json (optional)
function check(corpus) {
 const assert=(a,b)=>{if(!a)throw Error(b)};
 const pop=x=>{let k=0;while(x){x&=x-1;k++}return k};
 let result={fibers:0,parityFiberChecks:0,oneBitSketches:0,oneBitOptima:[],linearChecks:0,subspaces:0,pcm:[],random40:null,threeTeamChecks:0};
 for(let d=1;d<=4;d++){
  const n=1<<d, sz=1<<n, full=sz-1;
  const masks=Array.from({length:d},(_,j)=>Array.from({length:n},(_,x)=>((x>>j)&1)?1<<x:0).reduce((a,b)=>a|b,0));
  const maxD=new Uint8Array(sz);const tables=[];
  for(let v=0;v<n;v++){
   let ones=0;for(let x=0;x<n;x++)if(pop(x&v)%2)ones|=1<<x;
   let D=new Uint8Array(sz);
   for(let S=1;S<sz;S++){
    if((S&ones)!==0&&(S&ones)!==S){let best=d;for(const m of masks){let a=S&m,b=S^a;if(a&&b)best=Math.min(best,1+Math.max(D[a],D[b]));}D[S]=best}
    maxD[S]=Math.max(maxD[S],D[S]);result.parityFiberChecks++;
   }
   tables.push(D)
  }
  const vol=Array.from({length:d+1},(_,t)=>Array.from({length:n},(_,x)=>pop(x)<=t?1:0).reduce((a,b)=>a+b));
  let best=d;for(let S=1;S<sz;S++){assert(pop(S)<=vol[maxD[S]],"dimension");result.fibers++;best=Math.min(best,Math.max(maxD[S],maxD[full^S]));result.oneBitSketches++}
  assert(best===Math.floor(d/2),"onebit optimum");result.oneBitOptima.push([d,best]);
  for(let C=1;C<sz;C+=2){
   let words=[];for(let x=0;x<n;x++)if(C&(1<<x))words.push(x);
   if(words.some(x=>words.some(y=>!(C&(1<<(x^y))))))continue;
   result.subspaces++;
   let K=0;for(let x=0;x<n;x++)if(words.every(w=>!(pop(x&w)%2)))K|=1<<x;
   for(let v=0;v<n;v++){
    let r=Math.min(...words.map(w=>pop(v^w)));
    assert(tables[v][K]===r,"cover radius");result.linearChecks++;
   }
  }
 }
 // direct-sum test: independently selected subsets of up to 2 bits per hand.
 const depth=(xs,v,d)=>{let memo=new Map();function go(a){if(a.every(x=>pop(x&v)%2===pop(a[0]&v)%2))return 0;let key=a.join(",");if(memo.has(key))return memo.get(key);let best=d;for(let j=0;j<d;j++){let b=a.filter(x=>x&(1<<j)),c=a.filter(x=>!(x&(1<<j)));if(b.length&&c.length)best=Math.min(best,1+Math.max(go(b),go(c)));}memo.set(key,best);return best}return go(xs)};
 let seed=20261201;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
 for(let i=0;i<200;i++){let fs=[],vs=[];for(let j=0;j<3;j++){let s=1+rand(15);fs.push([0,1,2,3].filter(x=>s&(1<<x)));vs.push(rand(4))}
  let xs=[];for(let a of fs[0])for(let b of fs[1])for(let c of fs[2])xs.push(a|(b<<2)|(c<<4));
  assert(depth(xs,vs[0]|(vs[1]<<2)|(vs[2]<<4),6)===fs.reduce((s,a,j)=>s+depth(a,vs[j],2),0),"xor direct sum");result.threeTeamChecks++}
 for(let n of [4,6,8,10,12,24,48,96]){
  let sols=[];const valid=x=>x.every((a,i)=>a+x[(i+1)%n]+x[(i+2)%n]===1);
  for(let a=0;a<2;a++)for(let b=0;b<2;b++){let x=[a,b];while(x.length<n)x.push(1^x[x.length-1]^x[x.length-2]);if(valid(x))sols.push(x)}
  if(n<=12){let count=0;for(let a=0;a<1<<n;a++)if(valid(Array.from({length:n},(_,i)=>(a>>i)&1)))count++;assert(count===sols.length,"pcm")}
  let keys=new Set(sols.map(x=>x.slice(0,2).join("")));assert(keys.size===sols.length,"seed injectivity");
  let comparisons=0;for(let x of sols)for(let j=0;j<n;j++){let y=[x[0],x[1]];while(y.length<n)y.push(1^y[y.length-1]^y[y.length-2]);assert(y[j]===x[j],"pcm reconstruction");comparisons++}
  result.pcm.push({n,solutions:sols.length,comparisons})
 }
 if(corpus){let r=corpus.instances.find(x=>x.id==="RANDOM-3CNF-40");let cs=r.dimacs.trim().split("\n").slice(1).map(l=>l.trim().split(/\s+/).map(Number).slice(0,-1));let fnv=2166136261;for(let c of r.dimacs)fnv=Math.imul(fnv^c.charCodeAt(0),16777619)>>>0;
 assert(r.dimacs.length*8===r.encoded_bits_ascii&&fnv.toString(16)===r.checksum_fnv1a32,"corpus consistency");
 let calls=0;function dpll(C){calls++;while(true){if(!C.length)return true;if(C.some(c=>!c.length))return false;let u=C.find(c=>c.length===1);if(!u)break;let l=u[0];C=C.filter(c=>!c.includes(l)).map(c=>c.filter(a=>a!==-l))}
 let cnt=new Map();for(let c of C)for(let a of c)cnt.set(Math.abs(a),(cnt.get(Math.abs(a))||0)+1);let v=[...cnt.keys()].sort((a,b)=>cnt.get(b)-cnt.get(a)||a-b)[0];return [v,-v].some(l=>dpll(C.filter(c=>!c.includes(l)).map(c=>c.filter(a=>a!==-l))))}
 let sat=dpll(cs);assert(!sat,"RANDOM40");result.random40={id:r.id,bits:r.encoded_bits_ascii,fnv:fnv.toString(16),clauses:cs.length,sat,calls}}
 return result
}
const fs=require('fs');console.log(JSON.stringify(check(process.argv[2]?JSON.parse(fs.readFileSync(process.argv[2],'utf8')):null),null,2));
