const checker = function(){
const pc=x=>{let n=0;for(;x;x&=x-1)n++;return n};
function width(D,P,U){let I=U,w=0,c=0;for(let j=P.length-1;j>=0;j--){let d=D[P[j]];I&=d;let z=pc(d)-pc(I);w=Math.max(w,z);c+=2**z}return [w,c]}
function sorted(D){return D.map((_,i)=>i).sort((a,b)=>pc(D[a])-pc(D[b])||a-b)}
function perms(a){if(!a.length)return [[]];return a.flatMap((x,i)=>perms(a.filter((_,j)=>i!==j)).map(p=>[x,...p]))}
function dual(D,U){let w=0;for(let s=1;s<2**D.length;s++){let I=U,m=Infinity;for(let i=0;i<D.length;i++)if(s>>i&1){I&=D[i];m=Math.min(m,pc(D[i]))}w=Math.max(w,m-pc(I))}return w}
let cases=0,edits=0,orders=0,example=null;
for(let n=1;n<=3;n++)for(let r=1;r<=4;r++){let B=2**n,U=B-1,ps=perms(Array.from({length:r},(_,i)=>i));for(let a=0;a<B**r;a++){let D=Array.from({length:r},(_,i)=>Math.floor(a/B**i)%B),P=sorted(D),[w,c]=width(D,P,U),best=Infinity,bestc=Infinity;for(let p of ps){let [v,z]=width(D,p,U);best=Math.min(best,v);bestc=Math.min(bestc,z);orders++}if(w!==best||w!==dual(D,U))throw Error("width");if(c>bestc&&!example)example={n,D,P,w,c,bestc};for(let i=0;i<r;i++)for(let b=0;b<n;b++){let E=D.slice();E[i]^=1<<b;let v=width(E,sorted(E),U)[0];if(Math.abs(v-w)>1)throw Error("Lipschitz");edits++}cases++}}
let seed=2183;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
let games=0;
for(let t=0;t<400;t++){let n=1+rnd(2),r=1+rnd(3),B=2**n,U=B-1,D=Array.from({length:r},()=>rnd(B)),P=sorted(D),F=Array.from({length:B*2**r},()=>rnd(2));
const project=(x,d)=>{let a=0,j=0;for(let b=0;b<n;b++)if(d>>b&1)a|=((x>>b)&1)<<j++;return a};
let tables=Array(r).fill(0);
function dq(i){if(i===r){for(let x=0;x<B;x++){let y=0;for(let j=0;j<r;j++)y|=((tables[j]>>project(x,D[j]))&1)<<j;if(!F[x*2**r+y])return false}return true}for(let v=0;v<2**(2**pc(D[i]));v++){tables[i]=v;if(dq(i+1))return true}return false}
let J=Array(r),I=U;for(let j=r-1;j>=0;j--){I&=D[P[j]];J[j]=I}
let prefix=[],seen=0,banks=Array(r).fill(0),R=Array(r);for(let j=0;j<r;j++){for(let b=0;b<n;b++)if((J[j]&~seen)>>b&1)prefix.push(["u",b]);seen=J[j];let i=P[j];R[i]=D[i]&~seen;for(let k=0;k<2**pc(R[i]);k++)prefix.push(["e",i,k])}for(let b=0;b<n;b++)if(!(seen>>b&1))prefix.push(["u",b]);
function qbf(z,x){if(z===prefix.length){let y=0;for(let i=0;i<r;i++)y|=((banks[i]>>project(x,R[i]))&1)<<i;return !!F[x*2**r+y]}let [kind,i,k]=prefix[z];if(kind==="u")return qbf(z+1,x&~(1<<i))&&qbf(z+1,x|(1<<i));banks[i]&=~(1<<k);if(qbf(z+1,x))return true;banks[i]|=1<<k;return qbf(z+1,x)}
if(dq(0)!==qbf(0,0))throw Error("semantics");games++}
return {cases,orders,edits,games,example}
};
console.log(checker());
