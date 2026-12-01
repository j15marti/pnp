// Node.js checker. Finite representation/terminal-semantics checks, not a SAT lower bound.
const assert = require("node:assert/strict");
const intern = new Map(); let next=2;
function pair(level,a,b) { const s=[level,a,b].join(":"); if(!intern.has(s)) intern.set(s,next++); return intern.get(s); }
function root(bits,level=3){if(level===0)return bits[0];const h=1<<(level-1);return pair(level,root(bits.slice(0,h),level-1),root(bits.slice(h),level-1));}
function edit(id,level,pos,val){if(!level)return val;const [key]=[...intern].find(x=>x[1]===id);let [,a,b]=key.split(":").map(Number);let h=1<<(level-1);if(pos<h)a=edit(a,level-1,pos,val);else b=edit(b,level-1,pos-h,val);return pair(level,a,b);}
let edits=0, prefixes=0;const seen=new Map();
for(let x=0;x<256;x++){const bits=Array.from({length:8},(_,i)=>(x>>i)&1),r=root(bits);for(let i=0;i<8;i++){let z=bits.slice();z[i]^=1;assert.equal(edit(r,3,i,z[i]),root(z));edits++;}for(let m=0;m<=8;m++){let key=m+":"+root(bits.slice(0,m).concat(Array(8-m).fill(0)));let str=bits.slice(0,m).join("");assert(!seen.has(key)||seen.get(key)===str);seen.set(key,str);prefixes++;}}
// 3-step adaptive controller with two possible next keys per node, repeated queries allowed.
// All 3-key label assignments, starts, caps, controller masks, guessed answer maps.
// A guessed path is accepted iff every actually used answer is correct; overflow occurs before a new answer.
let cases=0,accepted=0;
function run(mask,start,cap,answers,truth){let s=start,vol=0,seen=new Set(),valid=true;for(let t=0;t<3;t++){let key=(s+((mask>>t)&1)+t)%3;if(!seen.has(key)){vol+=key+1;if(vol>cap)return {out:"F",valid};seen.add(key);}let a=(answers>>key)&1;if(a!==((truth>>key)&1))valid=false;s=(s+1+a)%3;}return {out:s,valid};}
for(let mask=0;mask<8;mask++)for(let start=0;start<3;start++)for(let cap=0;cap<=6;cap++)for(let truth=0;truth<8;truth++){let target=run(mask,start,cap,truth,truth).out;let count=0;for(let guess=0;guess<8;guess++){let r=run(mask,start,cap,guess,truth);if(r.valid){assert.equal(r.out,target);count++;accepted++;}cases++;}assert(count>0);}
const unit=10n**12n;let A=unit;for(let j=12;j<=24;j++){let numerator=BigInt(32*(j-1)+95),denom=BigInt(40*(j-1));let e=A*numerator/denom;assert(e>=unit);A=A*e/unit;}assert(A*4n>=5n*unit);
// a=59/20, b=4/5, x=43/220, lambda=219/220, nu=37/40; f=219/220.
assert.equal(59*11-10*43,219);assert.equal(4*44+43,219);assert(37*220<219*40);
console.log({edits,prefixes,terminalCases:cases,accepted,pureOracleLowerA_times_b:Number(A)*.8/Number(unit),localExponent:"219/220"});
