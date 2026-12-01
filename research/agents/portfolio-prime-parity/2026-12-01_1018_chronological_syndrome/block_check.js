function run(){
const bit=i=>1n<<BigInt(i), piv=x=>x.toString(2).length-1;
function par(x){let a=0;while(x){x&=x-1n;a^=1}return a}
function project(n,fs,Q){let rows=fs.flatMap(f=>f.rows),keep=[];for(let i=0;i<n;){let e=i+1;while(e<n&&Q[e]===Q[i])e++;let B=new Map();for(let j=i;j<e;j++){let c=0n;rows.forEach((r,k)=>{if(r&bit(j))c|=bit(k)});while(c){let p=piv(c);if(!B.has(p)){B.set(p,c);keep.push(j);break}c^=B.get(p)}}i=e}return {n:keep.length,Q:keep.map(j=>Q[j]),fs:fs.map(f=>({...f,rows:f.rows.map(r=>keep.reduce((v,j,i)=>v|((r&bit(j))?bit(i):0n),0n))})),keep}}
function evalQ(n,fs,Q,count=false){function go(i,x){if(i===n){let yes=fs.every(f=>f.truth[f.rows.reduce((s,r,j)=>s+par(r&x)*2**j,0)]);return count?BigInt(yes):yes}let a=go(i+1,x),b=go(i+1,x|bit(i));return count?a+b:Q[i]==="E"?a||b:a&&b}return go(0,0n)}
let seed=123456789;function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n}
let removed=0,strict=0;for(let i=0;i<1500;i++){let n=1+rnd(10),fs=Array.from({length:1+rnd(5)},()=>{let rows=Array.from({length:1+rnd(3)},()=>BigInt(rnd(2**n)));return {rows,truth:Array.from({length:2**rows.length},()=>!!rnd(2))}}),Q=Array.from({length:n},()=>rnd(2)?"A":"E");let a=project(n,fs,Q);if(evalQ(n,fs,Q)!==evalQ(a.n,a.fs,a.Q))throw Error("QBF");if(a.n<n)strict++;removed+=n-a.n;let b=project(n,fs,Array(n).fill("E"));if(evalQ(n,fs,Q,true)!==(evalQ(b.n,b.fs,b.Q,true)<<BigInt(n-b.n)))throw Error("count");let c=project(a.n,a.fs,a.Q);/* deleted blocks can merge, so idempotence only if no merging */if(c.n>a.n||evalQ(a.n,a.fs,a.Q)!==evalQ(c.n,c.fs,c.Q))throw Error("replay")}
let growing=[];for(let m of [2,4,8,16,32,64,128,256]){let n=2*m,first=bit(m)-1n,second=first<<BigInt(m),fs=[{rows:[first|second],truth:[true,false]}],Q=[...Array(m).fill("A"),...Array(m).fill("E")],a=project(n,fs,Q);if(a.n!==2||!evalQ(a.n,a.fs,a.Q))throw Error("growing");growing.push({n,out:a.n})}
return {cases:1500,countCases:1500,strict,removed,growing}}

console.log(JSON.stringify(run(),null,2));
