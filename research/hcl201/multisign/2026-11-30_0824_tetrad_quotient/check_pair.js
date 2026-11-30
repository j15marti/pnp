// RLB-128 supplement: exact paired-code histogram and quotient signatures.
// Run node check_pair.js; independent enumeration, all offsets through 12 coordinates.
const assert=require('node:assert/strict');
function pop(x){let k=0;for(;x;x&=x-1)k++;return k}
function choose(n,k){let v=1;for(let i=1;i<=k;i++)v=v*(n-i+1)/i;return v}
function closed(j,b){let o=0,h=0;for(let i=0;i<j;i++){let p=(b>>(2*i))&3;o+=p===1||p===2?1:0;h+=p===3?1:0}let a=Array(2*j+1).fill(0);for(let t=0;t<=j-o;t++){if(o)a[o+2*t]=2**(o-1)*choose(j-o,t);else if(t%2===h%2)a[2*t]=choose(j,t)}return a}
function direct(j,b){let a=Array(2*j+1).fill(0);for(let s=0;s<(1<<j);s++)if(pop(s)%2===0){let c=0;for(let i=0;i<j;i++)if(s>>i&1)c|=3<<(2*i);a[pop(b^c)]++}return a}
function signature(j,c){let p=((c>>0)^(c>>1))&1,q=0;for(let i=0;i<j;i++){let a=(c>>(2*i))&1,b=(c>>(2*i+1))&1;assert.equal(a^b,p);q^=a}return p+2*q}
let offsets=0,shifts=0;
for(let j=2;j<=6;j++){let rep=[0,0,3,3];for(let i=0;i<j;i++){rep[1]|=2<<(2*i);rep[3]^=2<<(2*i)}let seen=new Map();for(let c=0;c<1<<(2*j);c++){let p=((c>>0)^(c>>1))&1;if(!Array.from({length:j},(_,i)=>(((c>>(2*i))^(c>>(2*i+1)))&1)===p).every(Boolean))continue;let s=signature(j,c);let delta=c^rep[s];assert.equal(signature(j,delta),0);for(let b=0;b<Math.min(1<<(2*j),32);b++){assert.deepEqual(closed(j,b^c),closed(j,b^rep[s]));shifts++}}for(let b=0;b<1<<(2*j);b++){assert.deepEqual(closed(j,b),direct(j,b));offsets++}}
console.log(JSON.stringify({offsets,shifts}));