function check(){
 let cases=0, inequalities=0, factorTests=0, saturation=0;
 const h=p=>p===0||p===1?0:-p*Math.log2(p)-(1-p)*Math.log2(1-p);
 for(let map=0;map<64;map++) for(let ans=0;ans<64;ans++){
   let i=Array.from({length:6},(_,j)=>(map>>j)&1), b=Array.from({length:6},(_,j)=>(ans>>j)&1);
   let counts=[[0,0],[0,0]]; for(let j=0;j<6;j++)counts[i[j]][b[j]]++;
   let majority=counts.map(([z,o])=>+(o>z));
   let e=counts.reduce((a,[z,o])=>a+Math.min(z,o),0)/6;
   let ent=counts.reduce((a,[z,o])=>a+(z+o?((z+o)/6)*h(o/(z+o)):0),0);
   let pair=counts.reduce((a,[z,o])=>a+(z+o?2*z*o/(6*(z+o)):0),0);
   let bad=0, mism=0; for(let t=0;t<3;t++){let x=0;for(let j=0;j<2;j++)x+=+(majority[i[2*t+j]]!==b[2*t+j]);bad+=+(x>0);mism+=x;}
   if(Math.abs(mism/6-e)>1e-10||bad/3>2*e+1e-10||ent+1e-10<2*e||pair+1e-10<e||pair>2*e+1e-10)throw Error('agreement');
   inequalities+=5;cases++;
 }
 // Rational factor 17/16. If approximate counts can reverse the true majority, bound excess.
 for(let a=0;a<=100;a++)for(let b=0;b<=100;b++){
   if(a+b===0)continue;let hi=Math.max(a,b),lo=Math.min(a,b);
   if(hi*256<=lo*289){if(16*(hi-lo)>hi+lo)throw Error('factor');saturation++}factorTests++;
 }
 // Explicit two-context contradiction: same address, opposing locally accepted values.
 if(h(.5)!==1)throw Error('counterexample');
 return {cases,inequalities,factorTests,possibleReversals:saturation,failures:0}
}
console.log(check());
