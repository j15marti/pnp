// Node.js 18+, no dependencies. Finite audit only.
const assert=require('node:assert/strict');
let nodes=[],intern=new Map();
function mk(h,l,r){const key=[h,l,r].join(':');if(!intern.has(key)){intern.set(key,nodes.length);nodes.push({h,l,r})}return intern.get(key)}
function leaf(b){return mk(0,b,0)}
function build(s){if(s.length===1)return leaf(+s);const m=s.length/2;return mk(Math.log2(s.length),build(s.slice(0,m)),build(s.slice(m)))}
function read(id){const n=nodes[id];return n.h===0?String(n.l):read(n.l)+read(n.r)}
function flip(id,i){const n=nodes[id];if(!n.h)return leaf(1-n.l);const m=2**(n.h-1);return i<m?mk(n.h,flip(n.l,i),n.r):mk(n.h,n.l,flip(n.r,i-m))}
function satisfies(s,z){for(let i=0;i<8;i+=2){const variable=+s[i], required=+s[i+1];if(((z>>variable)&1)!==required)return false}return true}
function sat(s){return [0,1,2,3].some(z=>satisfies(s,z))}
function replay(x,cap,guess,truth){let root=build(x),seen=new Map(),negative=[],positive=0,history=0,valid=true,endpoint;
for(let i=0;i<4;i++){const s=read(root);let bit;
if(seen.has(root)){bit=seen.get(root)}else{
bit=truth?Number(sat(s)):((guess>>i)&1);
if(bit){if(![0,1,2,3].some(z=>satisfies(s,z)))valid=false;
if(positive+9>cap){endpoint='FAIL';break}positive+=9;
}else negative.push(root);
seen.set(root,bit)}
history=2*history+bit; root=flip(root,(i+3*bit+history)%8);
}
if(endpoint===undefined)endpoint=read(root)+':'+history;
if(negative.some(r=>[0,1,2,3].some(z=>satisfies(read(r),z))))valid=false;
return {valid,endpoint};}
let cases=0,accepted=0,overflows=0,edits=0;
for(let x=0;x<256;x++){const s=x.toString(2).padStart(8,'0'),root=build(s);for(let i=0;i<8;i++){const r=flip(root,i);assert.equal(read(root),s);assert.equal(read(r),s.slice(0,i)+(1-Number(s[i]))+s.slice(i+1));edits++}
for(const cap of [0,9,18,36]){const exact=replay(s,cap,0,true);assert(exact.valid);if(exact.endpoint==='FAIL')overflows++;
const endpoints=new Set();for(let g=0;g<16;g++){const r=replay(s,cap,g,false);cases++;if(r.valid){accepted++;endpoints.add(r.endpoint)}}assert.deepEqual([...endpoints],[exact.endpoint]);}}
assert(219*440<449*220);assert(219<220);
console.log({cases,accepted,overflows,edits,nodes:nodes.length,old:'449/440',new:'219/220'});
