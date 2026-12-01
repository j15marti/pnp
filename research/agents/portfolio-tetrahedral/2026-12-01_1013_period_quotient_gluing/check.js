// Run: node check.js (pinned source DIMACS embedded; no network needed).
function run(dimacs){
 const pc=x=>{let n=0;while(x){x&=x-1n;n++}return n};
 const bit=(x,j)=>Number((x>>BigInt(j))&1n);
 const basis=()=>{const a=new Map();return {a,reduce(x){for(const k of [...a.keys()].sort((x,y)=>y-x))if(bit(x,k))x^=a.get(k);return x},add(x){x=this.reduce(x);if(x)a.set(x.toString(2).length-1,x);return !!x}}};
 function glue(cards,cap=22){
   if(cards.some(c=>!c.R.length))return {count:0n,c:0,empty:true};
   let e=0,D=0;const first=new Map(),cols=cards.map(c=>c.vars.map(v=>{const a={mask:0n};D++;if(first.has(v)){const z=1n<<BigInt(e++);a.mask^=z;first.get(v).mask^=z}else first.set(v,a);return a}));
   const H=(i,x)=>cols[i].reduce((z,a,j)=>bit(x,j)?z^a.mask:z,0n);
   const U=basis();let periods=0,raw=0;const lists=[];
   for(let i=0;i<cards.length;i++){const R=cards[i].R, S=new Set(R),P=basis();raw+=cards[i].vars.length;for(const a of R){const v=a^R[0];if(R.every(t=>S.has(t^v)))P.add(v)}
     periods+=P.a.size;for(const v of P.a.values())U.add(H(i,v));lists.push([...new Set(R.map(x=>P.reduce(x)))]);
   }
   const W=basis(),A=[];let b=0n;
   for(let i=0;i<lists.length;i++){const v=U.reduce(H(i,lists[i][0]));b^=v;const row=lists[i].map(t=>U.reduce(H(i,t))^v);row.forEach(x=>W.add(x));A.push(row)}
   const c=W.a.size,stats={c,raw,periods,rankU:U.a.size,e,cosets:lists.reduce((s,a)=>s+a.length,0)};
   if(W.reduce(b))return {...stats,count:0n,inconsistent:true};
   if(c>cap)return {...stats,count:null};
   let dp=new Map([[0n,1n]]);
   for(const row of A){const freq=new Map();for(const x of row)freq.set(x,(freq.get(x)||0n)+1n);const nd=new Map();for(const [x,v] of dp)for(const [y,w] of freq)nd.set(x^y,(nd.get(x^y)||0n)+v*w);dp=nd}
   return {...stats,count:(dp.get(b)||0n)<<BigInt(periods-U.a.size)};
 }
 function brute(cards){const vars=[...new Set(cards.flatMap(c=>c.vars))],pos=new Map(vars.map((v,i)=>[v,i]));let cnt=0n;const ss=cards.map(c=>new Set(c.R));for(let x=0;x<2**vars.length;x++){if(cards.every((c,i)=>{let w=0n;for(let j=0;j<c.vars.length;j++)if((x>>pos.get(c.vars[j]))&1)w|=1n<<BigInt(j);return ss[i].has(w)}))cnt++}return cnt}
 let seed=20261201;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
 const all=d=>Array.from({length:2**d},(_,j)=>BigInt(j)); const assert=(v,msg)=>{if(!v)throw Error(msg)};
 let random=0,nonlinear=0;
 for(let it=0;it<500;it++){const n=2+rnd(7),cards=[];for(let i=0;i<3+rnd(4);i++){const vars=[];const d=1+rnd(Math.min(n,4));while(vars.length<d){const v=rnd(n);if(!vars.includes(v))vars.push(v)}const R=all(d).filter(()=>rnd(101)<65);cards.push({vars,R})}const a=glue(cards);assert(a.count===brute(cards),"random "+it);if(a.c>0)nonlinear++;random++}
 const pair=(neq)=>{const R=[];const edges=[];for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)edges.push([i,j]);for(const word of all(2)){let ok=false;for(let x=0;x<64;x++){const s=[bit(word,0),bit(word,0),bit(word,1),bit(word,1)];edges.forEach(([i,j],k)=>{const sign=Number(neq||(i===0&&j===1)||(i===2&&j===3));s[i]+=(x>>k)&1;s[j]+=((x>>k)&1)^sign});if(s.every(v=>v===2)){ok=true;break}}if(ok)R.push(word)}return R};
 const eq=pair(false),ne=pair(true);assert(eq.join()==="0,3"&&ne.join()==="1,2","K4 relations");
 const rings=[];for(const n of [2,3,4,8,16,32,64,128,256])for(const odd of [false,true]){const cards=Array.from({length:n},(_,i)=>({vars:[i,(i+1)%n],R:odd&&i===0?ne:eq}));const a=glue(cards);assert(a.count===(odd?0n:2n)&&a.c===0,"ring");rings.push({n,odd,c:a.c,count:String(a.count),periods:a.periods,rankU:a.rankU})}
 const prisms=[];for(const n of [4,6,9,12,18,24,48]){const cards=Array.from({length:n},(_,i)=>({vars:[(i+n-1)%n,i,(i+1)%n],R:[1n,2n,4n]}));const a=glue(cards,16);const expected=n%3===0?3n:0n;if(a.count!==null)assert(a.count===expected,"prism");if(n<=12)assert(brute(cards)===expected,"prism independent");prisms.push({n,c:a.c,count:a.count===null?"DECLINE":String(a.count),expected:String(expected)})}
 function vertexCards(n){const edges=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if([1,2,n-1,n-2].includes(j-i))edges.push([i,j,rnd(101)%2]);return Array.from({length:n},(_,i)=>{const inc=edges.map((e,j)=>[e,j]).filter(([e])=>e[0]===i||e[1]===i);assert(inc.length===4,"degree");const isE=rnd(101)<45;const R=all(4).filter(x=>{let w=0;inc.forEach(([e],j)=>w+=bit(x,j)^(e[1]===i?e[2]:0));return isE?w===0||w===4:w===2});return {vars:inc.map(x=>x[1]),R}})}
 function ref(cards){let out=0n;function dfs(i,as){if(i===cards.length){out++;return}const {vars,R}=cards[i];for(const x of R){if(vars.some((v,j)=>as.has(v)&&as.get(v)!==bit(x,j)))continue;const next=new Map(as);vars.forEach((v,j)=>next.set(v,bit(x,j)));dfs(i+1,next)}}dfs(0,new Map());return out}
 let native=0,nativeSAT=0,nativeMax=0;for(let n=5;n<=12;n++)for(let j=0;j<30;j++){const cards=vertexCards(n),a=glue(cards);assert(a.count===ref(cards),"native");native++;nativeSAT+=Number(a.count>0n);nativeMax=Math.max(nativeMax,a.c)}
 const clauses=dimacs.trim().split("\n").filter(l=>!l.startsWith("p")&&!l.startsWith("c")).map(l=>l.trim().split(/\s+/).map(Number).filter(Boolean));
 const cnfCards=clauses.map(cl=>{const vars=[...new Set(cl.map(Math.abs))];return {vars,R:all(vars.length).filter(x=>cl.some(l=>bit(x,vars.indexOf(Math.abs(l)))===Number(l>0)))}});
 const r40=glue(cnfCards,16);
 let visits=0;function dpll(F){visits++;while(true){if(F.some(c=>!c.length))return false;if(!F.length)return true;const u=F.find(c=>c.length===1);if(!u)break;const l=u[0];F=F.filter(c=>!c.includes(l)).map(c=>c.filter(x=>x!==-l))}const ct=new Map();F.flat().forEach(l=>ct.set(Math.abs(l),(ct.get(Math.abs(l))||0)+1));const v=[...ct].sort((a,b)=>b[1]-a[1]||a[0]-b[0])[0][0];return dpll([...F,[v]])||dpll([...F,[-v]])}
 const sat=dpll(clauses);assert(!sat,"R40 expected UNSAT");let fnv=2166136261;for(const c of dimacs)fnv=Math.imul(fnv^c.charCodeAt(0),16777619)>>>0;
 const result={random,nonlinear,native,nativeSAT,nativeMax,rings,prisms,R40:{...r40,count:r40.count===null?null:String(r40.count),clauses:clauses.length,bits:8*dimacs.length,fnv:fnv.toString(16),sat,visits}};
 return result
}
console.log(JSON.stringify(run("p cnf 40 184\n-11 -30 -38 0\n27 29 -36 0\n16 20 31 0\n16 19 -31 0\n6 -9 40 0\n-7 33 -38 0\n-2 21 36 0\n-12 33 37 0\n-20 22 -27 0\n7 -14 33 0\n20 -24 27 0\n-16 -27 -31 0\n-6 -14 -19 0\n10 22 23 0\n8 -13 28 0\n-24 -26 27 0\n-5 14 -27 0\n17 -27 -30 0\n-14 21 25 0\n-2 -21 -27 0\n1 -13 25 0\n-9 -33 39 0\n-10 -24 32 0\n22 37 -39 0\n-25 -26 40 0\n1 -5 -21 0\n5 -28 35 0\n6 23 32 0\n24 26 32 0\n-7 -20 -21 0\n-16 -20 21 0\n18 -23 -35 0\n1 27 33 0\n8 -21 -34 0\n-13 26 33 0\n-8 26 -27 0\n-11 -12 18 0\n-5 -12 -25 0\n12 -19 -20 0\n-3 -9 -37 0\n5 20 -40 0\n-3 25 -30 0\n23 -27 35 0\n-1 -28 37 0\n1 5 34 0\n2 4 -32 0\n-3 -16 -34 0\n-12 -27 -32 0\n6 17 -32 0\n-4 -25 -27 0\n13 21 25 0\n3 -5 -28 0\n-20 -28 37 0\n-31 36 -37 0\n-16 -23 -33 0\n6 10 -32 0\n-19 22 24 0\n-6 -18 23 0\n-3 22 26 0\n8 18 -40 0\n34 36 -38 0\n1 2 -34 0\n4 -20 -23 0\n-14 28 32 0\n4 -15 -23 0\n20 32 -38 0\n-9 -27 -30 0\n-18 20 24 0\n-2 -28 31 0\n8 18 27 0\n-7 -25 27 0\n-25 28 37 0\n2 17 -36 0\n12 15 -16 0\n14 20 26 0\n-9 10 12 0\n14 22 -23 0\n1 8 -23 0\n-19 -22 33 0\n7 -30 38 0\n1 5 -8 0\n22 38 39 0\n21 22 -25 0\n-16 28 30 0\n-8 -28 31 0\n-5 14 -33 0\n-18 -38 -39 0\n3 -13 28 0\n3 5 -20 0\n9 17 -28 0\n7 8 30 0\n-4 14 38 0\n27 30 -38 0\n8 -14 -21 0\n10 21 -32 0\n-5 21 -28 0\n-32 33 37 0\n-5 -7 -16 0\n-4 -12 -35 0\n-7 24 26 0\n-3 7 -16 0\n-1 9 -31 0\n-11 -33 39 0\n15 26 35 0\n-21 25 32 0\n-17 21 29 0\n5 12 36 0\n-7 -13 -14 0\n-20 22 29 0\n-1 7 17 0\n12 37 39 0\n19 31 -32 0\n-4 9 28 0\n2 -9 34 0\n5 -7 9 0\n22 -25 -36 0\n-3 -13 -24 0\n-24 31 -37 0\n12 -19 -39 0\n-8 26 -37 0\n-12 -15 22 0\n-3 18 -40 0\n-2 26 -37 0\n-19 -28 40 0\n-6 14 34 0\n-11 20 34 0\n20 -29 -30 0\n-2 9 -38 0\n-4 -6 -11 0\n-9 -10 -39 0\n-7 16 26 0\n-6 21 35 0\n-4 16 -37 0\n1 24 -27 0\n-15 -16 -20 0\n5 -19 -22 0\n5 24 -26 0\n-26 -31 -39 0\n-6 14 -31 0\n-18 29 33 0\n22 25 33 0\n-31 32 35 0\n-6 -17 31 0\n4 22 -37 0\n8 17 18 0\n-16 -25 -28 0\n-1 -28 -30 0\n12 30 32 0\n-8 -26 -29 0\n-15 27 -39 0\n-5 -30 -32 0\n11 18 -33 0\n-15 17 20 0\n-18 -20 -28 0\n4 6 29 0\n3 23 -32 0\n-14 18 30 0\n3 -10 18 0\n-4 6 -29 0\n5 15 -30 0\n-24 32 38 0\n1 9 39 0\n-4 24 -25 0\n7 25 38 0\n3 -10 39 0\n-16 -17 -32 0\n27 35 -40 0\n-24 29 30 0\n1 -34 -38 0\n-7 16 35 0\n-4 9 -24 0\n13 15 -30 0\n29 -30 -39 0\n-3 14 -19 0\n18 25 32 0\n-6 -16 -40 0\n-8 13 24 0\n-24 -34 39 0\n26 36 39 0\n-7 -31 -38 0\n23 26 27 0\n9 -18 -39 0\n-6 -11 -21 0\n9 -17 -18 0\n"),null,2));
