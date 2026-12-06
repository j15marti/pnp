// M49-MAF rounding and joint-fallback controls. Node.js.
function checker2(){
let seed=271828183, counts={jointFallback:0,points:0,rounding:0,variableDepth:0};
function rng(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0}
function parity(x){x^=x>>>16;x^=x>>>8;x^=x>>>4;x&=15;return (0x6996>>>x)&1}
function q(x,h){let v=0;for(let i=0;i<h;i++)v^=((x>>>(2*i))&(x>>>(2*i+1)))&1;return v}
function ck(x){if(!x)throw Error("assertion")}
for(let J=0;J<=1;J++){let h=J+4,d=4*h,N=2**d,M=N-1;
for(let trial=0;trial<12;trial++){
let es=Array.from({length:J+1},()=>[rng()&M,rng()&1]),a=rng()&M,b=rng()&M,c=rng()&1,e=rng()&1,s=0,total=0;
for(let x=0;x<N;x++){if(!es.every(([m,v])=>parity(x&m)===v))continue;total++;let f=q(x,h)^parity(a&x)^c,g=q(x>>>(2*h),h)^parity(b&x)^e;if(!(f|g))s++}
if(total){ck(512*s<=161*total);counts.jointFallback++;counts.points+=total}
}}
for(let n=1;n<=8;n++)for(let k=0;k<=2**n;k++)for(let e=-2;e<=2;e++){
let den=2**(n+2),pn=2**(n+1)-1+2*k,score=(pn+e/8)/den;
ck(Math.round((den*score-2**(n+1)+1)/2)===k);counts.rounding++;
}
// Conditional success at shallow leaves <=U. Deep leaves at most 1.
for(let J=1;J<=10;J++)for(let low=0;low<=8;low++)for(let deep=0;deep<=8;deep++){
let U=.75-1/64,prob=deep/8,p=U*(1-prob)*low/8+prob;let E=(J+1)*prob;
ck(E+1e-12>=(J+1)*Math.max(0,(p-U)/(1-U)));counts.variableDepth++;
}
return counts;
}
console.log(JSON.stringify(checker2(),null,2));
