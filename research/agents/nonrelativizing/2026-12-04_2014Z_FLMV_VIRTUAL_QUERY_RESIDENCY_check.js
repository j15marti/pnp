// VQP-CM-1: finite trace accounting and exact rational exponent checks.
// Run: node this-file.js. Not a physical SAT benchmark.
"use strict";
let seed=0x20261204;
function next(n){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed%n;}
let traces=0,steps=0,strict=0;
for(let j=0;j<10000;j++){
 const t=1+next(100), f=next(31), v=next(31), D=1+next(20);
 let c0=0,p=0,peak=0,actual=0,extra=0;
 for(let i=0;i<t;i++){
  const live=1+next(100); peak=Math.max(peak,live); c0+=live; actual+=live+f;
  if(next(3)===0){p++;const delay=1+next(D);extra+=delay;
    for(let k=0;k<delay;k++)actual+=live+f+next(v+1);
  }
 }
 const cap=c0+f*t+D*p*(peak+f+v);
 if(actual>cap)throw Error("residency envelope");
 if(actual<cap)strict++; traces++;steps+=t+extra;
}
// Scale all exponents by 100; products use denominator 10000.
// a,r,b,eps,g,h,d,f,v,u,z,c,mu
const A=[115,102,101,50,4,0,60,25,25,140,104,120,150];
function margins([a,r,b,e,g,h,d,f,v,u,z,c,M]){
 const P=[100*r,100*(b+h)+e*(z-100)];
 const T=[100*a,100*b+e*(c-100),100*(b+g)+e*(z-100)];
 const C=[100*u,100*b+e*(M-100),100*(f+b)+e*(c-100),
  100*(g+b)+e*(z+d-100),100*(g+b+f)+e*(z-100),
  100*(g+b+v)+e*(z-100)];
 return {P,T,C,good:Math.max(...P)<100*z&&Math.max(...T)<100*c&&Math.max(...C)<100*M};
}
const a=margins(A);if(!a.good)throw Error("example");
let grid=0,pass=0,cmGain=0;
for(let e=20;e<=90;e+=5)for(let d=45;d<=70;d+=5)
 for(let f=5;f<=d;f+=5)for(let v=5;v<=d;v+=5)
 for(let M=120;M<=120+d;M+=5){
  const x=margins([115,102,101,e,4,0,d,f,v,140,104,120,M]);
  grid++;if(x.good){pass++;if(M<120+d)cmGain++;}
 }
console.log(JSON.stringify({traces,steps,strict,example:a,grid,pass,cmGain,
 cmFrontier:{classical_r2:108/100,cm_r2:945/1000,space_r2:864/1000,
  e:7125/10000,inner:7875/10000}},null,2));