// PQB-LSX-1: exact XOR convolution and late shared-suffix games.
const assert=(x,m)=>{if(!x)throw Error(m)};
function fw(a){a=a.slice();for(let h=1;h<a.length;h*=2)for(let i=0;i<a.length;i+=2*h)for(let j=i;j<i+h;j++){let x=a[j],y=a[j+h];a[j]=x+y;a[j+h]=x-y}return a}
function transfer(W,A,exists){const u=fw(W.map(x=>exists?x:1-x)),v=fw(A);const h=fw(u.map((x,i)=>x*v[i]));return h.map(x=>{assert(x%W.length===0,"noninteger");let z=x/W.length;assert(z>=0,"negative");return exists?+(z>0):+(z===0)})}
function brute(W,sets,owners,i=0,c=0){if(i===sets.length)return W[c];const a=sets[i].map(x=>brute(W,sets,owners,i+1,c^x));return owners[i]?+a.some(Boolean):+a.every(Boolean)}
function dp(W,sets,owners){for(let i=sets.length-1;i>=0;i--){let a=Array(W.length).fill(0);for(let x of sets[i])a[x]=1;W=transfer(W,a,owners[i])}return W}
const set=(mask,K)=>Array.from({length:K},(_,i)=>i).filter(i=>(mask>>i)&1);
let count=0, entries=0, random=0, summaries=0, suffix=0;
for(let a=1;a<16;a++)for(let b=1;b<16;b++)for(let p=0;p<4;p++)for(let w=0;w<16;w++){let W=Array.from({length:4},(_,i)=>(w>>i)&1),S=[set(a,4),set(b,4)],o=[p&1,p>>1],R=dp(W,S,o);for(let c=0;c<4;c++){assert(R[c]===brute(W,S,o,0,c),"exhaustive");entries++}count++}
let seed=20261203;function rnd(n){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n}
function qeval(a,owners){if(!owners.length)return a[0];let h=a.length/2, l=qeval(a.slice(0,h),owners.slice(1)),r=qeval(a.slice(h),owners.slice(1));return owners[0]?l|r:l&r}
for(let t=0;t<1200;t++){let r=1+rnd(5),K=2**r,s=1+rnd(4),D=2**s,m=1+rnd(4),B=Array.from({length:r},()=>Array.from({length:D},()=>rnd(2))),q=Array.from({length:s},()=>rnd(2)),S=Array.from({length:m},()=>Array.from(new Set(Array.from({length:1+rnd(4)},()=>rnd(K))))),o=Array.from({length:m},()=>rnd(2));
 const table=c=>Array.from({length:D},(_,z)=>B.reduce((v,b,i)=>v^(((c>>i)&1)*b[z]),0));
 const W=Array.from({length:K},(_,c)=>qeval(table(c),q));
 function full(i,tab){if(i===m){suffix++;return qeval(tab,q)}let a=S[i].map(c=>full(i+1,tab.map((x,z)=>x^table(c)[z])));return o[i]?+a.some(Boolean):+a.every(Boolean)}
 assert(dp(W,S,o)[0]===full(0,Array(D).fill(0)),"late shared suffix");random++}
for(let a=1;a<16;a++){let sig=[];for(let c=0;c<4;c++){let W=Array.from({length:4},(_,x)=>+(x===c));sig.push(dp(W,[set(a,4)],[1])[0]);summaries++}assert(sig.reduce((m,b,i)=>m+(b<<i),0)===a,"membership signature")}
const result={exhaustive_games:count,exhaustive_context_entries:entries,random_games:random,explicit_suffix_evaluations:suffix,membership_context_checks:summaries,discrepancies:0};
console.log(JSON.stringify(result));
