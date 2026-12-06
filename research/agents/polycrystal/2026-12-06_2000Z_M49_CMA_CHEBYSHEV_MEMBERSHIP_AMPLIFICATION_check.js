function check(){
let count=0, moment=0, gadget=0;
function ok(x){if(!x)throw Error("assertion");count++}
function numer(Q,k,z){Q=BigInt(Q);let a=Q-2n*BigInt(z);let u=1n,v=a;for(let j=2;j<=k;j++){let w=2n*a*v-Q*Q*u;u=v;v=w}return Q**BigInt(k)-v}
for(let r=2;r<=10;r++){let Q=2**r,k=Math.ceil(Math.sqrt(Q)),den=2n*BigInt(Q)**BigInt(k);ok(2n*numer(Q,k,1)>den);for(let z=0;z<=Q;z++){let v=numer(Q,k,z);ok(v>=0n&&v<=den);if(z)ok(v%BigInt(z)===0n)}}
function parity(x){let v=0;while(x){v^=1;x&=x-1}return v}
let seed=123456789;function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n}
for(let g=2;g<=4;g++){let L=3,N=g*L,Q=2**(g-1),k=Math.ceil(Math.sqrt(Q));for(let run=0;run<40;run++){let dec=Array.from({length:Q},()=>[rand(N),rand(4)]);let sum=0n,total=0n;for(let x=0;x<2**N;x++){let p=Array.from({length:g},(_,i)=>parity((x>>(i*L))&((1<<L)-1))),h=0;for(let i=0;i<g-1;i++)h|=(p[i]^p[g-1])<<i;let vals=dec.map(([i,v])=>(v>>((x>>i)&1))&1),z=vals.reduce((a,b)=>a+b,0);let v=numer(Q,k,z);total+=v;if(z&&vals[h])sum+=v/BigInt(z)}ok(sum*BigInt(Q)===total);moment++}}
const S=[1,2,3,4,8,12];for(let eta=0;eta<2;eta++){let labels=S.map(z=>(z&1)^(eta*Number((z&3)===3)));let min=6;for(let c=0;c<32;c++){let v=S.map(z=>((c>>4)&1)^parity((c&15)&z));let bad=v.filter((x,i)=>x!==labels[i]).length;min=Math.min(min,bad);gadget++}ok(min===eta);ok(labels[0]!==labels[1])}
return {assertions:count,moment_trials:moment,affine_candidates:gadget}}
console.log(check());
