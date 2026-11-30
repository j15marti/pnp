// Independent finite local proof checker; no external libraries.
const S=(l,a,b,c)=>[[l[0],-a,b],[l[1],-b,c],[l[2],a,-c],[a,b,c],[-a,-b,-c]];
const F=[[1,3,3],[2,-3,-3],[-1,4,4],[-2,-4,-4]].flatMap((l,i)=>S(l,5+3*i,6+3*i,7+3*i));
const key=(e,t)=>e+','+t, parse=k=>k.split(',').map(Number);
const add=(a,b,s=1)=>{let c=new Map(a);for(let [k,v] of b)c.set(k,(c.get(k)||0)+s*v);for(let [k,v] of c)if(!v)c.delete(k);return c};
const mul=(a,b)=>{let c=new Map;for(let [k,v] of a)for(let [l,w] of b){let [e,t]=parse(k),[f,u]=parse(l),h=key(e+f,t+u);c.set(h,(c.get(h)||0)+v*w)}return add(c,new Map)};
const eq=(a,b)=>!add(a,b,-1).size;
const bin=(n,k)=>{if(k>n)return 0;let x=1;for(let i=1;i<=k;i++)x=x*(n-i+1)/i;return x};
const mom=(p,i,j)=>[...p].reduce((s,[k,v])=>{let [e,t]=parse(k);return s+v*bin(e,i)*bin(t,j)},0);
const M=Array.from({length:4},()=>new Map), C=Array.from({length:32},()=>new Map);
for(let mask=0;mask<65536;mask++){let e=0,t=0;for(let cl of F){let j=cl.reduce((s,l)=>s+Number(Boolean((mask>>(Math.abs(l)-1))&1)===(l>0)),0);e+=Number(j===0);t+=Number(j%2===0)}
let k=key(e,t),a=mask&3,sgn=a===0||a===3?1:-1;M[a].set(k,(M[a].get(k)||0)+1);
for(let v=0;v<16;v++){let p=C[2*v+((mask>>v)&1)];p.set(k,(p.get(k)||0)+sgn)}}
if(!eq(M[0],M[3])||!eq(M[1],M[2]))throw Error("symmetry");
const A=M[0],B=M[1],D=add(A,B,-1),Q=add(A,B);
const z1=new Map([['1,0',1],['0,0',-1]]),h=new Map([['1,4',1],['1,2',-3],['0,2',1],['0,0',1]]);
let factor=mul(new Map([['0,6',-16]]),mul(mul(z1,z1),mul(h,h)));
if(!eq(D,factor))throw Error("factor");
for(let p of C){for(let i=0;i<=3;i++)for(let j=0;j<=3-i;j++)if(mom(p,i,j)!==0)throw Error("pin moment");if(mom(p,4,0)===0)throw Error("pin leading")}
const gcd=(a,b)=>b?gcd(b,a%b):a;
let num=0n,den=1n;for(let [k,q] of Q){let d=BigInt(D.get(k)||0),b=BigInt(q)*32768n;num=num*b+d*d*den;den*=b;let g=gcd(num,den);num/=g;den/=g}
if(num!==258983117989n||den!==32636835134904n)throw Error("theta");
const sat=p=>[...p].filter(([k])=>parse(k)[0]===0).reduce((s,[k,v])=>s+v,0);
if(sat(A)!==0||sat(B)!==64)throw Error("sat");
const result={localWords:65536,pins:32,lowMixedMomentChecks:320,theta:num.toString()+'/'+den.toString(),factor:"-16 w^6 (z-1)^2 (w^4 z-3w^2 z+w^2+1)^2",satA:sat(A),satB:sat(B)};
if(typeof text==='function')text(result);else console.log(JSON.stringify(result,null,2));
