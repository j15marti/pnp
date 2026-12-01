"use strict";
function run(corpus){
 const bit=i=>1n<<BigInt(i), xor=(S,t)=>{if(S.has(t))S.delete(t);else S.add(t)}, copy=S=>new Set(S), add=(A,B)=>{let S=copy(A);for(let t of B)xor(S,t);return S}, linear=t=>t===0n||(t&(t-1n))===0n, hi=t=>t.toString(2).length-1, quad=S=>new Set([...S].filter(t=>!linear(t)));
 function sub(S,i,L){let R=new Set(),b=bit(i);for(let t of S){if(t&b){for(let u of L)xor(R,(t^b)|u)}else xor(R,t)}return R}
 function eq(A,B){return A.size===B.size&&[...A].every(t=>B.has(t))}
 function evalp(S,a){let x=0;for(let t of S)if((a&t)===t)x^=1;return x}
 function brute(P,Q,i=0,a=0n){if(i===Q.length)return P.every(s=>evalp(s,a)===0);let A=brute(P,Q,i+1,a),B=brute(P,Q,i+1,a|bit(i));return Q[i]==="E"?A||B:A&&B}
 function reduce(P,Q){P=P.map(copy);let active=Q.map((_,i)=>i),pivots=0,pairs=0;
  while(true){let A=P.find(s=>[...s].every(linear)&&s.size>0);if(!A)break;if(A.size===1&&A.has(0n))return {value:false,pivots,pairs};let j=Math.max(...[...A].filter(t=>t!==0n).map(hi));if(Q[j]==="A")return {value:false,pivots,pairs};let L=copy(A);L.delete(bit(j));P=P.map(s=>sub(s,j,L));active=active.filter(x=>x!==j);pivots++}
  P=P.filter(s=>s.size);if(!P.length)return {value:true,pivots,pairs};
  let q=P[0],H=quad(q);if(P.some(s=>!eq(quad(s),H)))return {value:null,pivots,pairs};
  if(P.length>1){P=[q,...P.slice(1).map(s=>add(s,q))];let a=reduceWithActive(P,Q,active);return {value:a.value,pivots:pivots+a.pivots,pairs:a.pairs}}
  let a=single(q,Q,active);return {value:a.value,pivots,pairs:a.pairs}
 }
 function reduceWithActive(P,Q,active){let pivots=0;while(true){let A=P.find(s=>[...s].every(linear)&&s.size>0);if(!A)break;if(A.size===1&&A.has(0n))return {value:false,pivots,pairs:0};let j=Math.max(...[...A].filter(t=>t!==0n).map(hi));if(Q[j]==="A")return {value:false,pivots,pairs:0};let L=copy(A);L.delete(bit(j));P=P.map(s=>sub(s,j,L));active=active.filter(x=>x!==j);pivots++}P=P.filter(s=>s.size);if(!P.length)return {value:true,pivots,pairs:0};if(P.length!==1)throw Error("nonlinear bank");return {...single(P[0],Q,active),pivots}}
 function single(q,Q,active){let pairs=0;q=copy(q);active=active.slice();while(active.length){let i=active.pop(),b=bit(i),L=new Set(),R=new Set();for(let t of q)if(t&b)L.add(t^b);else R.add(t);if(!L.size){q=R;continue}if(L.size===1&&L.has(0n))return {value:Q[i]==="E",pairs};let j=Math.max(...[...L].filter(t=>t!==0n).map(hi));pairs++;if(Q[i]===Q[j])return {value:Q[i]==="E",pairs};L.delete(bit(j));q=sub(R,j,L);active=active.filter(x=>x!==j)}return {value:!q.has(0n),pairs}}
 function assert(x,s){if(!x)throw Error(s)}
 let exhaustive=0,pairCases=0;for(let n=0;n<=4;n++){let terms=[0n];for(let i=0;i<n;i++){terms.push(bit(i));for(let j=0;j<i;j++)terms.push(bit(i)|bit(j))}for(let p=0;p<2**terms.length;p++){let S=new Set(terms.filter((_,i)=>(p>>i)&1));for(let k=0;k<2**n;k++){let Q=Array.from({length:n},(_,i)=>((k>>i)&1)?"E":"A"),a=reduce([S],Q);assert(a.value===brute([S],Q),"single");exhaustive++;if(a.pairs)pairCases++}}}
 let seed=123456789;function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n}
 let random=0,declines=0;for(let t=0;t<2000;t++){let n=1+rnd(8),Q=Array.from({length:n},()=>rnd(2)?"E":"A"),H=new Set(),A=()=>new Set([0n,...Array.from({length:n},(_,i)=>bit(i))].filter(()=>rnd(2)));for(let i=0;i<n;i++)for(let j=0;j<i;j++)if(rnd(2))H.add(bit(i)|bit(j));let P=[add(H,A())];for(let j=0;j<rnd(6);j++)P.push(rnd(2)?A():add(H,A()));let a=reduce(P,Q);if(a.value===null)declines++;else assert(a.value===brute(P,Q),"bank");random++}
 let pcm=[];for(let n of [4,6,8,10,12,24,48,96]){let P=[];for(let i=0;i<n;i++){let a=bit(i),b=bit((i+1)%n),c=bit((i+2)%n);P.push(new Set([0n,a,b,c]),new Set([a|b,a|c,b|c]))}let Q=Array(n).fill("E"),res=reduce(P,Q),cnt=0;for(let a=0;a<2;a++)for(let b=0;b<2;b++){let x=[a,b];for(let i=2;i<n;i++)x.push(1^x[i-1]^x[i-2]);if(x.every((v,i)=>v+x[(i+1)%n]+x[(i+2)%n]===1))cnt++}assert(res.value===(cnt>0),"PCM");if(n<=12)assert(res.value===brute(P,Q),"PCM brute");pcm.push({n,count:cnt,...res})}
 // Two individually satisfiable quadratic equations do not imply joint satisfiability.
 let h=new Set([3n]),h1=add(h,new Set([0n]));assert(brute([h],["E","E"])&&brute([h1],["E","E"])&&!brute([h,h1],["E","E"]),"compatibility");
 // Opposite owner vs same owner pivot tests.
 assert(!brute([new Set([1n,2n])],["E","A"])&&brute([new Set([1n,2n])],["A","E"]),"chronology");
 let random40=null;if(corpus){let I=corpus.instances.find(x=>x.id==="RANDOM-3CNF-40");let hash=2166136261;for(let c of I.dimacs)hash=Math.imul(hash^c.charCodeAt(0),16777619)>>>0;assert(hash.toString(16).padStart(8,"0")===I.checksum_fnv1a32&&8*I.dimacs.length===I.encoded_bits_ascii,"source");let C=I.dimacs.trim().split("\n").slice(1).map(l=>l.trim().split(/\s+/).map(Number).filter(Boolean)),calls=0;
 function dpll(cs){calls++;while(true){if(cs.some(c=>!c.length))return false;if(!cs.length)return true;let u=cs.find(c=>c.length===1);if(!u)break;let l=u[0];cs=cs.filter(c=>!c.includes(l)).map(c=>c.filter(x=>x!==-l))}let l=cs.reduce((a,b)=>a.length<=b.length?a:b)[0];return dpll([...cs,[l]])||dpll([...cs,[-l]])}
 let sat=dpll(C);assert(!sat,"R40");random40={N:I.encoded_bits_ascii,fnv:I.checksum_fnv1a32,n:I.nvars,clauses:C.length,calls,sat};}
 return {exhaustive,pairCases,random,declines,pcm,random40}
}
const fs=require("fs");
console.log(JSON.stringify(run(process.argv[2]?JSON.parse(fs.readFileSync(process.argv[2],"utf8")):null),null,2));
