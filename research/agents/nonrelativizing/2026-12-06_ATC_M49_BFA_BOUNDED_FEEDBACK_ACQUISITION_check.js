'use strict';
function checker(){
let checks=0,seed=123456789;function ok(x){checks++;if(!x)throw Error("check "+checks)}function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}function pop(x){let c=0;while(x){x&=x-1;c++}return c}function volume(n,q){let s=0;for(let x=0;x<2**n;x++)if(pop(x)<=q)s++;return s}function bit(x,i){return (x>>>i)&1}function slots(s){let c=0,L=[];for(let j=0;j<s.length;j++){if(s[j]==="R")c++;else for(let u=0;u<2**c;u++)L.push([j,c,u])}return L}
let eq=0,cap=0,fourier=0,hyper=0;
for(let len=1;len<=7;len++)for(let mask=0;mask<2**len;mask++){
 const s=Array.from({length:len},(_,i)=>bit(mask,i)?"R":"H").join(""), L=slots(s), H=L.length;if(!H)continue;
 const pos=new Map(L.map(([j,c,u],i)=>[j+":"+u,i]));
 // Random arbitrary helper policies, input-dependent feedback from adaptive raw probes.
 for(let trial=0;trial<8;trial++){let x=rnd(256),z=rnd(256),i=rnd(8),p=rnd(8);let tab=L.map(()=>rnd(2)),u=0,v=0,ur=0,vr=0;
 for(let j=0;j<len;j++){if(s[j]==="R"){u=2*u+((bit(x,(v+i+j)%8)^bit(z,(p+j)%8))&1);ur=2*ur+((bit(x,(vr+i+j)%8)^bit(z,(p+j)%8))&1)}else{let a=tab[pos.get(j+":"+u)];let b=tab[pos.get(j+":"+ur)];v=2*v+a;vr=2*vr+b}ok(u===ur&&v===vr);eq++}
 }
 // Assign each coordinate to a table slot; navigate to its prefix, then read that bit.
 let k=Math.min(H,8);for(let y=0;y<2**k;y++)for(let i=0;i<k;i++){
 let [target,depth,prefix]=L[i],u=0,c=0,out=-1;
 for(let j=0;j<=target;j++){if(s[j]==="R"){u=2*u+bit(prefix,depth-1-c);c++}else{let idx=pos.get(j+":"+u);if(j===target)out=idx<k?bit(y,idx):0}}
 ok(out===bit(y,i));cap++;
 }
}
// Parent Fourier bound for random nonlinear packets, random adaptive one/two-probe output functions,
// all seed/source pairs and every selected output subset. Fixed message (one table) per trial.
for(let n=3;n<=6;n++)for(let k=1;k<=3;k++)for(let trial=0;trial<8;trial++){
 let s=trial%2,q=trial%3, P=Array.from({length:2**n},()=>rnd(2**s)), sums=Array(2**k).fill(0),N=2**(2*n+k-1);
 let key=rnd(65536);function pred(p,z,i,x){let h=(Math.imul(key+1,z+31)+p*71+i*313)>>>0;let a=0;for(let j=0;j<q;j++){let idx=(h>>>0)%n;a=bit(x,idx);h=(Math.imul(h^a,1103515245)+12345)>>>0}return bit(h,7)^a}
 for(let z=0;z<2**(n+k-1);z++)for(let x=0;x<2**n;x++){let err=0;for(let i=0;i<k;i++)err|=(pred(P[x],z,i,x)^(pop((z>>>i)&x)&1))<<i;for(let subset=1;subset<2**k;subset++)if((err&subset)===0)sums[subset]++}
 for(let subset=1;subset<2**k;subset++){let t=pop(subset),eps=Math.min(1,Math.sqrt(2**(s-n)*volume(n,Math.min(n,t*q))));ok(sums[subset]/N<=2**(-t)+(1-2**(-t))*eps+1e-12);fourier++}
}
// Sufficient hyperbola contradiction algebra (log domain).
for(let n of [1024,4096,16384,65536,262144,1048576])for(let gamma of [.1,.2,.3])for(let m=0;m<=64;m++){
 let k=Math.floor(Math.sqrt(n)),lam=Math.log2(1+gamma),t=Math.ceil((m+2)/lam);
 if(t-1>gamma*k/2||t>k||t>n/16)continue;
 // eta=1/2, delta=.01: H2(.01)<.25 => epsilon <=2^(-n/8).
 let q=Math.floor(.01*n/t);if(t*q>.01*n+1e-9)throw Error("rounding");
 let lo=t*Math.log2(.5+gamma/2),rhs=m-t+Math.log2(1+2**(t-n/8));
 ok(lo>rhs);hyper++;
}
return {checks,eq,cap,fourier,hyper}
}
console.log(checker());
