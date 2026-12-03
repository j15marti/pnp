"use strict";
function check(){
 const assert=(p,m)=>{if(!p)throw Error(m)};
 let seed=0x3172f9a1;
 function rnd(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0;}
 const stats={tables:0,even:0,odd:0,directGameChecks:0,endpointChecks:0,rankChecks:0,singleDeletionChecks:0,forcedStrategyChecks:0};
 function minimax(C,m,b,omit=-1){
  function rec(j,h,l,r){
   if(j===m)return h===omit || ((l^r)===C[h]);
   for(let x=0;x<2;x++)if(rec(j+1,h*2,l,x)&&rec(j+1,h*2+1,x,r))return true;
   return false;
  }
  // Independent literal game recursion with terminal recomputation of endpoint selectors.
  function raw(j,h,xs){
   if(j===m){
    if(h===omit)return true;
    let L=0,R=b;
    for(let i=0;i<m;i++){if((h>>(m-1-i))&1)L=xs[i];else R=xs[i];}
    return (L^R)===C[h];
   }
   for(let x=0;x<2;x++)if(raw(j+1,2*h,[...xs,x])&&raw(j+1,2*h+1,[...xs,x]))return true;
   return false;
  }
  const v=raw(0,0,[]);assert(v===rec(0,0,0,b),"two minimax encodings disagree");return v;
 }
 function linear(rows){
  const basis=new Map();
  for(let [mask,b] of rows){
   while(mask){const j=mask.toString(2).length-1;if(basis.has(j)){const [v,z]=basis.get(j);mask^=v;b^=z;}else{basis.set(j,[mask,b]);break;}}
   if(!mask&&b)return [false,basis.size];
  }
  return [true,basis.size];
 }
 function trial(m,C){
  const L=1<<m,p=C.reduce((x,y)=>x^y,0);
  stats.tables++;if(p)stats.odd++;else stats.even++;
  let rows=[],prefix=[0];for(const v of C)prefix.push(prefix.at(-1)^v);
  for(let h=0;h<L;h++){
   let a=0,z=L;
   for(let j=0;j<m;j++){const mid=(a+z)/2;if((h>>(m-1-j))&1)a=mid;else z=mid;}
   assert(a===h&&z===h+1,"endpoints");stats.endpointChecks++;
   const mask=(a===0?0n:1n<<BigInt(a-1))^(z===L?0n:1n<<BigInt(z-1));
   rows.push([mask,C[h]]);
   assert((prefix[a]^prefix[z])===C[h],"forced prefix assignment");stats.forcedStrategyChecks++;
  }
  for(let b=0;b<2;b++){
   assert(minimax(C,m,b)===(b===p),"game parity");stats.directGameChecks++;
   const R=rows.map(([mask,v],i)=>[mask,v^(i===L-1?b:0)]);
   const [ok,rank]=linear(R);assert(ok===(b===p),"linear consistency");if(ok)assert(rank===L-1,"unique solution rank");stats.rankChecks++;
   if(b!==p)for(let j=0;j<L;j++){
     const [yes,r]=linear(R.filter((_,i)=>i!==j));assert(yes&&r===L-1,"single deletion independence");stats.singleDeletionChecks++;
   }
  }
 }
 for(let m=1;m<=3;m++)for(let t=0;t<(1<<(1<<m));t++)trial(m,Array.from({length:1<<m},(_,i)=>(t>>i)&1));
 for(let m=4;m<=6;m++)for(let t=0;t<64;t++)trial(m,Array.from({length:1<<m},()=>rnd()&1));
 return stats;
}
console.log(JSON.stringify(check(),null,2));
