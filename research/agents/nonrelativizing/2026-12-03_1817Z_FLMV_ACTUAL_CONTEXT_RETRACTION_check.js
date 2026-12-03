"use strict";
// AC-R1 regression: explicit truth tables, alternating games and retraction certificates.
const bit=(x,i)=>(x>>i)&1;
function game(q, f, i=0, a=0) {
 if(i===q.length)return !!f(a);
 const l=game(q,f,i+1,a), r=game(q,f,i+1,a|(1<<i));
 return q[i] ? l||r : l&&r;
}
let controls=0, yes=0,no=0, exact=0, pinCert=0, pinSafe=0, pinIncomplete=0;
for(let n=1;n<=3;n++)for(let mask=0;mask<(1<<n);mask++){
 const q=Array.from({length:n},(_,i)=>bit(mask,i)); if(!q[0])continue;
 for(let f=0;f<(1<<(1<<n));f++){
 const F=x=>bit(f,x), orig=game(q,F);
 // two new outer existential variables v,a; original variables shifted by 2.
 const qq=[1,1,...q], H=x=>bit(x,0)||F(x>>2), R=x=>!bit(x,0)&&!bit(x,1);
 const h=game(qq,H), r=game(qq,R), both=game(qq,x=>H(x)&&R(x));
 if(!h||!r||both!==orig)throw Error("wrapper");
 controls++;if(orig)yes++;else no++;
 // Enumerate pure universal-history strategies for original prefix.
 const es=q.map((e,i)=>e?i:-1).filter(i=>i>=0);
 const us=q.map((e,i)=>!e?i:-1).filter(i=>i>=0);
 const lengths=es.map(i=>1<<us.filter(j=>j<i).length);
 const total=lengths.reduce((x,y)=>x+y,0);
 let exists=false;
 for(let bank=0;bank<2**total;bank++){
   let wins=true;
   for(let u=0;u<2**us.length;u++){
     let x=0,off=0;
     us.forEach((j,z)=>x|=bit(u,z)<<j);
     es.forEach((j,z)=>{let key=0,k=0;for(const t of us)if(t<j)key|=bit(x,t)<<k++;x|=bit(bank,off+key)<<j;off+=lengths[z];});
     if(!F(x)){wins=false;break;}
   }
   if(wins){exists=true;break;}
 }
 if(exists!==both)throw Error("retraction completeness");
 exact++;
 // fixed-pin miter on arbitrary H=F, pin first existential to 0.
 let cert=true; for(let x=0;x<2**n;x++)if(F(x)&&!F(x&~1))cert=false;
 const safe= !orig || game(q,x=>F(x)&&!bit(x,0));
 if(cert&&!safe)throw Error("pin unsound");
 if(cert)pinCert++; if(safe)pinSafe++; if(safe&&!cert)pinIncomplete++;
 }
}
console.log(JSON.stringify({controls,yes,no,exact,pinCert,pinSafe,pinIncomplete}));
