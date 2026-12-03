// SCA-SVF-1, exact finite arithmetic and checkpoint semantics.
// Run with node. No empirical complexity inference.
function check(){
const gcd=(a,b)=>b?gcd(b,a%b):(a<0n?-a:a);
const R=(a,b=1n)=>{a=BigInt(a);b=BigInt(b);if(b<0n){a=-a;b=-b}let g=gcd(a,b);return [a/g,b/g]};
const add=(a,b)=>R(a[0]*b[1]+b[0]*a[1],a[1]*b[1]);
const neg=a=>[-a[0],a[1]],sub=(a,b)=>add(a,neg(b));
const mul=(a,b)=>R(a[0]*b[0],a[1]*b[1]),div=(a,b)=>R(a[0]*b[1],a[1]*b[0]);
const cmp=(a,b)=>a[0]*b[1]-b[0]*a[1],max=(...a)=>a.reduce((x,y)=>cmp(x,y)>=0n?x:y),min=(...a)=>a.reduce((x,y)=>cmp(x,y)<=0n?x:y);
const Z=R(0),O=R(1);
let bounds=0,low=0,high=0,interior=0,closed=0,game=0,banks=0;
for(let qi=2;qi<=12;qi++)for(let ti=qi;ti<=qi+8;ti++){
const q=R(qi,2),t=R(ti,2);let f=O,tp=O,qp=O,den=O;
for(let j=0;j<8;j++){
if(cmp(mul(f,den),tp)!==0n)throw Error('closed form');closed++;
const fp=div(mul(t,f),add(q,f)),tp1=mul(tp,t);
for(let vi=0;vi<=12;vi++)for(let wi=0;wi<=8;wi++)for(let ui=1;ui<=4;ui++){
const v=R(vi,2),w=R(wi,4),u=R(ui,2),m=max(w,u);
const raw=div(sub(mul(f,add(v,mul(R(j),w))),mul(q,w)),add(q,f));
if(cmp(raw,Z)<0n)low++;else if(cmp(raw,v)>0n)high++;else interior++;
const z=max(Z,min(v,raw));
const prev=max(mul(f,add(sub(v,z),mul(R(j),w))),mul(tp,m));
const achieved=mul(t,max(u,add(z,w),div(prev,q)));
const promised=max(mul(fp,add(v,mul(R(j+1),w))),mul(tp1,m));
if(cmp(achieved,promised)>0n)throw Error('inductive bound');bounds++;
}
den=add(mul(q,den),tp);qp=mul(qp,q);tp=tp1;f=fp;
}
}
for(let code=0;code<256;code++){
let F=Array.from({length:4},(_,i)=>(code>>(2*i))&3);
const pow=(x,n)=>{for(let i=0;i<n;i++)x=F[x];return x};
for(let x=0;x<4;x++)for(let y=0;y<4;y++)for(let H=0;H<=7;H++)for(let b=1;b<=4;b++){
let accept=false,allOtherBad=true;
for(let mask=0;mask<4**(b-1);mask++){
let a=[x];for(let i=0;i<b-1;i++)a.push((mask>>(2*i))&3);a.push(y);
let bad=a.slice(1).some((v,i)=>pow(a[i],Math.floor((i+1)*H/b)-Math.floor(i*H/b))!==v);
if(!bad)accept=true;
if(!bad&&y!==pow(x,H))allOtherBad=false;
banks++;
}
if(accept!==(y===pow(x,H))||!allOtherBad)throw Error('checkpoint');
game++;
}
}
return {bounds,low,high,interior,closed,game,banks,discrepancies:0};
}
const result=check(); if(typeof console!=='undefined')console.log(result);
