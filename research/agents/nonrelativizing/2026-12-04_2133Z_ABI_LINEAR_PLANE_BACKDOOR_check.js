// ABI-LPB checker. node file.js. No dependencies.
function span(xs) {let s=new Set([0]);for(let x of xs){for(let y of [...s])s.add(x^y)}return s}
function rank(xs){return Math.round(Math.log2(span(xs).size))}
function planes(d){let m=new Map();for(let a=1;a<(1<<d);a++)for(let b=a+1;b<(1<<d);b++){let u=[a,b,a^b].sort((x,y)=>x-y);m.set(u.join(','),u)}return [...m.values()]}
function commonBasisTest(P){let F=new Set();for(let i=0;i<P.length;i++)for(let j=0;j<i;j++)for(let x of P[i])if(P[j].includes(x))F.add(x);
let f=[...F], r=rank(P.flat());if(rank(f)!==f.length)return false;
let req=f.length;for(let U of P)req+=2-U.filter(x=>F.has(x)).length;return req===r}
function greedy(P){let s=new Set([0]),r=0;for(let U of P)if(!U.some(x=>s.has(x))){s=span([...s,...U]);r++}if(P.some(U=>!U.some(x=>s.has(x))))throw Error('not hitting');return r}
function subspaces(d){let map=new Map();for(let mask=0;mask<(1<<((1<<d)-1));mask++){let a=[];for(let i=1;i<(1<<d);i++)if(mask&(1<<(i-1)))a.push(i);
if(a.length>d)continue;let s=span(a);map.set([...s].sort((x,y)=>x-y).join(','),s)}return [...map.values()]}
function bases(d){let ans=[];function rec(a,k){if(a.length===d){if(rank(a)===d)ans.push(new Set(a));return}for(let i=k;i<(1<<d);i++)rec([...a,i],i+1)}rec([],1);return ans}
function bruteBasis(P,B){return B.some(b=>P.every(u=>u.filter(x=>b.has(x)).length===2))}
function optimum(P,S){let k=Infinity;for(let s of S)if(P.every(u=>u.some(x=>s.has(x))))k=Math.min(k,Math.round(Math.log2(s.size)));return k}
let seed=137;function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed}
let tested=0,accepted=0,strict=0;for(let d of [2,3,4]){let P=planes(d), B=bases(d),S=subspaces(d);let count=d<4?1<<P.length:400;
for(let mask=0;mask<count;mask++){let Q=P.filter((u,i)=>d<4?!!(mask&(1<<i)):((rnd()>>>24)%5===0));let a=commonBasisTest(Q),b=bruteBasis(Q,B);if(a!==b)throw Error('basis mismatch');let r=greedy(Q),k=optimum(Q,S);if(!(r<=k&&k<=2*r))throw Error('approx mismatch');tested++;accepted+=+a;strict+=+(k<2*r)}}
let C=[[0,3,2],[0,1,4],[1,2,5],[3,4,0],[4,5,1],[5,2,3]], parity=0,sat=0;
for(let z=0;z<64;z++){let w=C.map(c=>c.reduce((a,i)=>a+((z>>i)&1),0));parity+=+(w.every(x=>x%2===1));sat+=+(w.every(x=>x===1))}
if(parity!==4||sat!==3)throw Error('prism mismatch');
// Each rank-two forbidden pattern becomes affine or vacuous iff projection dimension <=1.
let fibers=0;for(let d of [2,3,4])for(let U of planes(d))for(let s of subspaces(d)){
let v=[...s].filter(x=>x!==0),seen=new Map();for(let z=0;z<(1<<d);z++){let dot=(x)=>{let y=x&z,p=0;while(y){p^=1;y&=y-1}return p};let key=v.map(dot).join(''),r=2*dot(U[0])+dot(U[1]);if(!seen.has(key))seen.set(key,new Set());seen.get(key).add(r)}
let hit=U.some(x=>s.has(x));for(let vals of seen.values()){if((vals.size<=2)!==hit)throw Error('fiber mismatch');fibers++}} 
console.log(JSON.stringify({tested,accepted,strict,parity,sat,fibers,discrepancies:0}));
