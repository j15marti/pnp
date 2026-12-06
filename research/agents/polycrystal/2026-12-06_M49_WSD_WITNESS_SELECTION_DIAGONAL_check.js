// M49-WSD finite controls, no complexity hypothesis simulated.
"use strict";
function check(){
 let gadgets=0, diagonal=0, replay=0;
 for(let m=1;m<=7;m++){
  for(let u=0;u<(1<<m);u++){
   for(let x=0;x<(1<<m);x++) for(let s=0;s<2;s++) for(let h=0;h<2;h++){
    let ok=true;
    for(let i=0;i<m;i++){
     const l=((x>>i)&1)===((u>>i)&1);
     for(let a=0;a<2;a++) for(let b=0;b<2;b++) ok=ok&&(l||s===a||h===b);
    }
    if(ok!==(x===u))throw Error("gadget");
    gadgets++;
   }
  }
 }
 for(let v=0;v<4;v++){
  // bits 0,1 respectively claim actual selector=0,1.
  let bit=(v&1)?1:((v&2)?0:1);
  let sound=(!(v&1)||bit===0)&&(!(v&2)||bit===1);
  if(sound!==(v===0))throw Error("two-sided diagonal");
  diagonal++;
 }
 for(let n=2;n<=20;n++)for(let q=1;q<=12;q++)for(let t=q+1;t<=2*q+5;t++){
  // Idealized exact power comparisons, no simulation overhead.
  const N=BigInt(n), T=N**BigInt(q), CM=T*T, U=N**BigInt(t);
  if(!(T<U))throw Error("time budget");
  if((CM<U)!==(t>2*q))throw Error("CM budget");
  replay++;
 }
 return {gadgets,diagonal,replay,total:gadgets+diagonal+replay};
}
console.log(check());
