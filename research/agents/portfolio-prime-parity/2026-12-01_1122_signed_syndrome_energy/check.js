// Node.js: node check.js /path/to/pinned/benchmarks.json
const run = function run(data){
 const bit=i=>1n<<BigInt(i), par=x=>{let p=0;while(x){p^=1;x&=x-1n}return p}, add=(p,s,w)=>{p.set(s,(p.get(s)||0)+w);if(!p.get(s))p.delete(s)}, evalP=(p,x)=>{let e=0;for(const [s,w] of p)e+=par(s&x)?-w:w;return e};
 function cnf(cs){let p=new Map;for(const C of cs){if(C.length!==3||new Set(C.map(Math.abs)).size!==3)throw Error("not 3CNF");for(let a=0;a<8;a++){let s=0n,w=1;for(let i=0;i<3;i++)if(a>>i&1){s^=bit(Math.abs(C[i])-1);w*=C[i]>0?-1:1}add(p,s,w)}}return p}
 function one(cs){let p=new Map;for(const C of cs){add(p,0n,2);for(const i of C)add(p,bit(i),1);for(let i=0;i<3;i++)for(let j=i+1;j<3;j++)add(p,bit(C[i])^bit(C[j]),1)}return p}
 // spin convention x=0 -> -1 for occupancy; use parity representation (-1)^x, hence reverse linear signs for exact-one
 function oneCorrect(cs){let p=one(cs);for(const [s,w] of [...p])if(s&&(s&(s-1n))===0n)p.set(s,-w);return p}
 // cnf convention positive literal x, false at x=0; correct sign for positive is +1
 function cnfCorrect(cs){return cnf(cs.map(C=>C.map(x=>-x)))}
 function syndrome(p,d,v,cap=16){let rows=[...p].filter(([s])=>s!==0n),basis=new Map,H=[],priv=(1n<<BigInt(v))-1n;let weights=[],b=0n;for(let i=0;i<rows.length;i++){let [s,w]=rows[i];weights.push(Math.abs(w));if(w>0)b|=bit(i);let a=s&priv,h=bit(i);while(a){let j=a.toString(2).length-1;if(!basis.has(j)){basis.set(j,[a,h]);break}let [aa,hh]=basis.get(j);a^=aa;h^=hh}if(!a)H.push(h)}
 let c=H.length,g=rows.length,C=p.get(0n)||0,base=C-weights.reduce((a,b)=>a+b,0);
 if(c>cap)return {g,c,rank:basis.size,base};
 let cols=Array(g).fill(0);for(let j=0;j<c;j++)for(let i=0;i<g;i++)if(H[j]&bit(i))cols[i]|=1<<j;
 let best=new Map;for(let i=0;i<g;i++)if(cols[i])best.set(cols[i],Math.min(best.get(cols[i])??Infinity,weights[i]));
 let dp=new Array(1<<c).fill(Infinity);dp[0]=0;for(const [a,w] of best){let next=dp.slice();for(let s=0;s<dp.length;s++)next[s]=Math.min(dp[s],dp[s^a]+w);dp=next}
 function minimum(y){let x=b;for(let i=0;i<g;i++)if(par((rows[i][0]>>BigInt(v))&BigInt(y)))x^=bit(i);let target=0;for(let j=0;j<c;j++)if(par(H[j]&x))target|=1<<j;return base+2*dp[target]}
 return {g,c,rank:basis.size,base,distinct:best.size,minimum}}
 function brute(p,v,y){let mn=Infinity;for(let x=0;x<2**v;x++)mn=Math.min(mn,evalP(p,BigInt(x)|(BigInt(y)<<BigInt(v))));return mn}
 let seed=912021;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};let checks=0,strict=0;
 for(let z=0;z<1000;z++){let v=1+rnd(6),d=rnd(4),p=new Map;add(p,0n,rnd(13)-6);let m=1+rnd(12);for(let i=0;i<m;i++)add(p,BigInt(1+rnd(2**(v+d)-1)),rnd(9)-4);let a=syndrome(p,d,v);for(let y=0;y<2**d;y++){if(a.minimum(y)!==brute(p,v,y))throw Error("min");checks++}if(a.distinct<a.g)strict++}
 let planar=[];for(let n of [4,6,8,10,12,24,48,96]){let cs=Array.from({length:n},(_,i)=>[(i+n-1)%n,i,(i+1)%n]);let p=oneCorrect(cs),raw=syndrome(p,0,n,12); // parity precondition via recurrence, enumerate <= 4 seeds
 let pp=new Map;let count=0;for(let a=0;a<2;a++)for(let b=0;b<2;b++){let x=Array(n);x[0]=a;x[1]=b;for(let i=2;i<n;i++)x[i]=1^x[i-1]^x[i-2];if(cs.every(C=>(x[C[0]]^x[C[1]]^x[C[2]])===1)){let E=cs.reduce((s,C)=>s+2*(C.reduce((z,i)=>z+x[i],0)-1)**2,0);let bits=x.reduce((q,b,i)=>q|(b?bit(i):0n),0n);if(evalP(p,bits)!==E)throw Error("prism energy");if(E===0)count++}}
 if(n<=12){let bc=0;for(let x=0;x<2**n;x++){let E=cs.reduce((s,C)=>s+2*(C.reduce((z,i)=>z+((x>>i)&1),0)-1)**2,0);if(evalP(p,BigInt(x))!==E)throw Error("prism");if(E===0)bc++}if(bc!==count)throw Error("count")}
 planar.push({n,g:raw.g,c:raw.c,rank:raw.rank,count})}
 let balanced=[];for(let m of [1,2,4,8,16,32,64]){let cs=[];for(let j=0;j<m;j++){let a=3*j+1,b=a+1,c=a+2;cs.push([a,b,c],[-a,-b,-c],[a,b,-c],[-a,-b,c])}let p=cnfCorrect(cs),r=syndrome(p,0,3*m);if(r.minimum(0)!==0||r.c!==0)throw Error("balanced");balanced.push({variables:3*m,clauses:4*m,g:r.g,c:r.c})}
 let x=data.instances.find(a=>a.id==="RANDOM-3CNF-40");let cs=x.dimacs.trim().split("\n").slice(1).map(l=>l.trim().split(/\s+/).map(Number).slice(0,-1));let p=cnfCorrect(cs),r=syndrome(p,0,x.nvars,12);
 let visits=0;function dpll(C){visits++;while(true){if(C.some(c=>!c.length))return false;if(!C.length)return true;let u=C.find(c=>c.length===1);if(!u)break;let a=u[0];C=C.filter(c=>!c.includes(a)).map(c=>c.filter(b=>b!==-a))}let a=C[0][0];return [a,-a].some(a=>dpll(C.filter(c=>!c.includes(a)).map(c=>c.filter(b=>b!==-a))))}
 let sat=dpll(cs);if(sat)throw Error("expected unsat");
 let chk=0x811c9dc5;for(const ch of x.dimacs){chk=Math.imul(chk^ch.charCodeAt(0),16777619)>>>0}if(chk.toString(16)!==x.checksum_fnv1a32||x.dimacs.length*8!==x.encoded_bits_ascii)throw Error("source");
 for(let j=0;j<256;j++){let a=BigInt(rnd(2**20))|(BigInt(rnd(2**20))<<20n);let n0=cs.filter(C=>C.every(l=>!!(a&bit(Math.abs(l)-1))!==(l>0))).length;if(evalP(p,a)!==8*n0)throw Error("CNF energy")}
 return {checks,strict,planar,balanced,random40:{g:r.g,c:r.c,rank:r.rank,N:x.encoded_bits_ascii,checksum:chk.toString(16),visits,sat,pinnedChecks:256}}};
console.log(JSON.stringify(run(JSON.parse(require('fs').readFileSync(process.argv[2],'utf8'))),null,2));
