// Node.js standalone: exact finite tests of shared-feature coloring.
const assert=require('node:assert/strict');
let graphs=0,maps=0,decoderChecks=0,affineChecks=0,joinChecks=0;
function pairs(n){return Array.from({length:n},(_,i)=>Array.from({length:n-i-1},(_,j)=>[i,i+j+1])).flat()}
function* vectors(n,q){for(let z=0;z<q**n;z++){let a=[],v=z;for(let i=0;i<n;i++){a.push(v%q);v=Math.floor(v/q)}yield a}}
function valid(edges,J){return edges.every(([a,b])=>J[a]!==J[b])}
function fiber(edges,J){const n=J.length;for(const [a,b] of edges){const allowed=Array.from({length:Math.max(...J)+1},()=>3);for(let u=0;u<n;u++){allowed[J[u]]&=u===a?1:u===b?2:3}if(allowed.includes(0))return false}return true}
function colorable(n,edges,q){for(const J of vectors(n,q))if(valid(edges,J))return true;return false}
const n=4,P=pairs(n);
for(let mask=0;mask<2**P.length;mask++){const E=P.filter((_,i)=>(mask>>i)&1);graphs++;for(const q of [1,2,4])for(const J of vectors(n,q)){maps++;let good=valid(E,J);assert.equal(good,fiber(E,J));if(good)for(const [a,b] of E)for(let u=0;u<n;u++){let bit=Number(J[u]===J[b]);assert.ok(u!==a||bit===0);assert.ok(u!==b||bit===1);decoderChecks++}}
const H=E.concat(Array.from({length:n},(_,i)=>[i,n]));assert.equal(colorable(n,E,3),colorable(n+1,H,4));joinChecks++}
for(let m=1;m<=4;m++){let n=2**m;let E=Array.from({length:n-1},(_,i)=>[0,i+1]);assert.ok(valid(E,Array.from({length:n},(_,i)=>Number(i!==0))));for(let d=0;d<=m;d++)for(const cols of vectors(m,2**d)){const J=Array.from({length:n},(_,x)=>cols.reduce((a,v,i)=>a^(((x>>i)&1)?v:0),0));assert.equal(valid(E,J),new Set(J).size===n);if(d<m)assert.ok(!valid(E,J));affineChecks++}}
console.log(JSON.stringify({graphs,maps,decoderChecks,joinChecks,affineChecks,discrepancies:0}));