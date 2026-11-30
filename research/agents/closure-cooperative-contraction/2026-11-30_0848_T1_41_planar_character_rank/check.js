// Independent finite core and all-length transition identity checker, Node.js.
const assert=require('assert/strict');
function seed(sat){const F=[];[[1,2,2],[1,-2,-2],[-1,3,3],[-1,-3,-3]].forEach((l,j)=>{const a=4+3*j,b=a+1,c=a+2;F.push([l[0],-a,b],[l[1],-b,c],[l[2],a,-c],[a,b,c],[-a,-b,-c]);});if(sat){F[1][0]*=-1;F[6][0]*=-1;}return F;}
function e(F,x){let z=0;for(const c of F)if(!c.some(l=>Boolean(x>>(Math.abs(l)-1)&1)===(l>0)))z++;return z;}
const tables=[];
for(const sat of [false,true]){const F=seed(sat),C=F.map(c=>c.map(l=>l===1?16:l));let z=0;for(let x=0;x<32768;x++)z+=e(F,x)===0;assert.equal(z,sat?192:0);const T=Array.from({length:4},()=>[0,0]);for(let x=0;x<65536;x++){const a=x>>15&1,b=x&1,k=2*a+b,j=e(C,x);if(j<=1)T[k][j]++;}assert.deepEqual(T,sat?[[192,1792],[0,512],[768,4096],[0,2048]]:[[0,1536],[0,0],[576,3840],[0,1536]]);tables.push(T);}
let pathChecks=0;function choose(n,k){if(k<0||k>n)return 0n;let c=1n;for(let i=1;i<=k;i++)c=c*BigInt(n-i+1)/BigInt(i);return c;}
for(let g=1;g<=12;g++)for(let a=0;a<2;a++)for(let b=0;b<2;b++){const T=new Map();for(let x=0;x<1<<(g-1);x++){const s=[a,...Array.from({length:g-1},(_,i)=>x>>i&1),b];let h=0,d=0;for(let i=0;i<g;i++){h+=s[i]!==s[i+1];d+=s[i]>s[i+1];}assert.equal(d,(h+a-b)/2);T.set(h,(T.get(h)||0n)+1n);pathChecks++;}for(let h=0;h<=g;h++)assert.equal(T.get(h)||0n,h%2===(a^b)?choose(g,h):0n);}
console.log(JSON.stringify({tables,coreWords:131072,sourceWords:65536,pathChecks}));
