"use strict";
function check(){
 const assert=(v)=>{if(!v)throw Error("assertion failed")};let N=0,orient=0,force=0,pairs=0;
 // Per-threshold renaming equivalence for every subset of the six proper signed triples on 3 variables, x=3..5.
 for(const x of [3,4,5]){
  const D=3*(x-1), id=(v,k)=>v*(x-1)+k-2;
  const rules=(a,b,c,s)=>{let R=[];for(let k=1;k<=x;k++){
   let L=s?[[a,k+1,1],[b,k,0],[c,k,0]]:[[a,k,0],[b,k+1,1],[c,k+1,1]];
   if(L.some(([v,t,p])=>t===1&&p===1||t===x+1&&p===0))continue;
   R.push(L.filter(([v,t])=>t>1&&t<=x).map(([v,t,p])=>[id(v,t),p]));
  }return R};
  let C=[];for(let a=0;a<3;a++){let [b,c]=[0,1,2].filter(v=>v!==a);for(let s of [0,1])C.push({a,b,c,s,R:rules(a,b,c,s)});}
  for(let mask=0;mask<64;mask++){
   let list=C.filter((_,i)=>(mask>>i)&1), possible=false;
   for(let f=0;f<8;f++){let ok=true;for(const {a,b,c,s} of list){let p=[(f>>a)&1,(f>>b)&1,(f>>c)&1];if((p[0]!==s?1:0)+(p[1]===s?1:0)+(p[2]===s?1:0)>1)ok=false;}possible||=ok;}
   let other=false;
   for(let g=0;g<(1<<D);g++){
    const flip=(v,k)=>(g>>id(v,k))&1;let ok=true;
    for(let v=0;v<3;v++)for(let k=2;k<x;k++)if(flip(v,k)<flip(v,k+1))ok=false;
    if(!ok)continue;
    for(const {R} of list)for(const L of R)if(L.filter(([i,p])=>p!==((g>>i)&1)).length>1)ok=false;
    if(ok){other=true;const f=[0,1,2].map(v=>flip(v,2));for(const {a,b,c,s} of list)assert(Number(f[a]!==s)+Number(f[b]===s)+Number(f[c]===s)<=1);}
    orient++;
   }
   assert(possible===other);N++;
  }
 }
 // All monotone Boolean relations on four bits, test negative minterm criterion for every switch.
 for(let table=0;table<65536;table++){let f=a=>(table>>a)&1;let mono=true;
  for(let a=0;a<16;a++)for(let i=0;i<4;i++)if(f(a)&&!f(a|(1<<i)))mono=false;
  if(!mono)continue;
  const M=[];for(let a=0;a<16;a++)if(f(a)&&[0,1,2,3].every(i=>!(a&(1<<i))||!f(a^(1<<i))))M.push(a);
  for(let s=0;s<16;s++){let ok=M.every(a=>{let w=a&s;return (w&(w-1))===0;});let direct=true;
   for(let a=0;a<16;a++)if(!f(a))for(let b=0;b<16;b++)if(!f(b)){pairs++;if(f(((a^s)&(b^s))^s))direct=false;}
   assert(ok===direct);
  }
 }
 for(let p=0;p<2;p++)for(let a=0;a<2;a++)for(let b=0;b<2;b++){let ok=(p||a)&&(p||b)&&!(a&&b);if(ok)assert(p===1);force++;}
 return {formulas:N,threshold_flip_checks:orient,monotone_pair_checks:pairs,force_cases:force,discrepancies:0};
}
console.log(JSON.stringify(check()));
