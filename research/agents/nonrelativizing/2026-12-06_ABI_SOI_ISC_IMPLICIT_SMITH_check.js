/* ABI-SOI-ISC finite checker. Run with node. Exhaustive small image sets; no performance claim. */
const checker = function checker(){
let seed=1729;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};const key=x=>x.join(",");
const val=(x,q)=>{if(!x)return q;let v=0;while(x%2===0){v++;x/=2}return v};
const pow=(a,b)=>Array.from({length:b},()=>a);const parity=x=>{let s=0;while(x){s^=x&1;x>>>=1}return s};
const img=(cols,m,Q,boolean=false)=>{let S=new Map([[key(pow(0,m)),pow(0,m)]]);for(const c of cols){let N=new Map();for(const x of S.values())for(let a=0;a<(boolean?2:Q);a++){let y=x.map((v,i)=>(v+a*c[i])%Q);N.set(key(y),y)}S=N}return S};
function smith(cols,m,q){const Q=2**q,U=Array.from({length:m},(_,i)=>Array.from({length:m},(_,j)=>+(i===j))),v=[],piv=[];const mod=x=>((x%Q)+Q)%Q;const col=x=>U.map(r=>mod(r.reduce((s,a,i)=>s+a*x[i],0)));
for(let j=0;j<m;j++){let best=q,i0=-1,x0=-1;for(let x=0;x<cols.length;x++){let y=col(cols[x]);for(let i=j;i<m;i++){let z=val(y[i],q);if(z<best){best=z;i0=i;x0=x}}}if(i0<0)break;
[U[j],U[i0]]=[U[i0],U[j]];let p=2**best,odd=col(cols[x0])[j]/p,inv=1;while(mod(inv*odd)!==1)inv+=2;U[j]=U[j].map(a=>mod(a*inv));let y=col(cols[x0]);if(y[j]!==p)throw Error("pivot");
for(let i=j+1;i<m;i++){if(y[i]%p)throw Error("div");let f=y[i]/p;U[i]=U[i].map((a,k)=>mod(a-f*U[j][k]))}v.push(best);piv.push(cols[x0])}
return {v,piv,col,h:v.reduce((s,x)=>s+q-x,0)}}
let count={generic:0,affine:0,booleanRedundancy:0,tag:0,fiber:0,assertions:0};
const assert=(b)=>{count.assertions++;if(!b)throw Error("failed "+JSON.stringify(count))};
function verify(cols,m,q){let Q=2**q,z=smith(cols,m,q),I=img(cols,m,Q);assert(I.size===2**z.h);assert(img(z.piv,m,Q).size===I.size);for(const x of I.values()){let y=z.col(x);assert(y.every((a,j)=>a%(2**(z.v[j]??q))===0))}return I}
for(let k=0;k<180;k++){let m=1+rnd(4),q=1+rnd(3),cols=Array.from({length:1+rnd(6)},()=>Array.from({length:m},()=>rnd(2**q)));verify(cols,m,q);count.generic++;
let base=cols[0],diff=cols.map(c=>c.map((x,i)=>(x-base[i]+2**q)%(2**q)));verify(diff,m,q);count.fiber++}
for(let k=0;k<120;k++){let n=1+rnd(3),m=1+rnd(3),q=1+rnd(3),Q=2**q,dom=2**n,cap=rnd(n+1),mask=2**cap-1;
let slices=Array.from({length:m},()=>{let a=rnd(dom)&mask,dirs=[...new Set(Array.from({length:rnd(cap+1)},()=>rnd(dom)&mask))];let V=new Set([0]);for(let d of dirs)for(let x of [...V])V.add(x^d);return {a,V:[...V]}});
let cols=Array.from({length:dom},(_,x)=>slices.map(({a,V})=>{let direct=V.reduce((s,v)=>s+(parity((a^v)&x)?-1:1),0);let formula=V.some(v=>parity(v&x))?0:V.length*(parity(a&x)?-1:1);assert(direct===formula);return (direct%Q+Q)%Q}));
let I=verify(cols,m,q);count.affine++;if(2**(n-cap)>=Q-1){assert(img(cols,m,Q,true).size===I.size);count.booleanRedundancy++}}
for(let m=1;m<=5;m++)for(let bits=0;bits<2**m;bits++){let weights=Array.from({length:m},(_,j)=>2*rnd(5)+((bits>>j)&1));let total=weights.reduce((a,b)=>a+b,0);for(let j=0;j<m;j++){let obs=((total-(total-2*weights[j]))%4+4)%4;assert(obs/2===((bits>>j)&1));count.tag++}}
return count};
console.log(JSON.stringify(checker(), null, 2));
