function check(){
 const mod=(a,q)=>((a%q)+q)%q;
 let instances=0,guardChecks=0,tapes=0,accepted=0,badAccepted=0,nontrivialBounds=0,zeroCheatChecks=0;
 for(const q of [7,11,17,31]) for(let mask=0;mask<16;mask++){
  const G=(u,v)=>{let g=1;for(let i=0;i<4;i++)if(mask>>i&1){let a=i&1?1-u:u,b=i&2?1-v:v;g=mod(g*(1-(1-a)*(1-b)),q)}return g};
  const H=u=>mod(G(u,0)+G(u,1),q);
  const P=(u,z,v)=>mod(z*(1-z)*G(u,v),q);
  for(let u=0;u<q;u++)for(let z=0;z<q;z++){if(mod(P(u,z,0)+P(u,z,1),q)!==mod(z*(1-z)*H(u),q))throw Error("guard");guardChecks++}
  for(let u=0;u<2;u++){let count=0;for(let v=0;v<2;v++)count+=G(u,v);if(H(u)!==count%q)throw Error("Boolean count")}
  instances++;
  for(let strategy=0;strategy<4;strategy++){
   let ac=0,bc=0;
   for(let u=0;u<q;u++)for(let z=0;z<q;z++)for(let v=0;v<q;v++){
    const a=[u,z,v]; let claim=0, wrong=false, collision=false, lastWrong=-1,lastCollision=-1;
    for(let j=0;j<3;j++){
     const h=t=>j===0?0:j===1?mod(t*(1-t)*H(u),q):P(u,z,t);
     let diff=mod(claim-h(0)-h(1),q);
     let b=strategy===0?0:strategy===1?(j===1?1:0):strategy===2?mod(3+j+(j>0?u:0)+(j>1?z:0),q):mod((j+1)*(j>0?u+1:1)*(j>1?z+2:1),q);
     let perturb=mod(diff*a[j]+b*a[j]*(1-a[j]),q);
     if(diff||b){wrong=true;lastWrong=j;if(!perturb){collision=true;lastCollision=j}}
     claim=mod(h(a[j])+perturb,q);
    }
    tapes++;
    if(claim===P(u,z,v)){ac++;if(wrong){bc++;if(!collision||lastWrong!==lastCollision)throw Error("last wrong")}}
   }
   if(strategy===0&&(ac!==q**3||bc!==0))throw Error("honest");
   if(bc*q>6*q**3)throw Error("union bound");
   if(q>6)nontrivialBounds++;
   accepted+=ac;badAccepted+=bc;
  }
  if(mask===0){let zero=0;for(let u=0;u<q;u++)for(let z=0;z<q;z++)for(let v=0;v<q;v++)if(P(u,z,v)===0)zero++;if(zero!==2*q*q)throw Error("zero cheat");zeroCheatChecks++}
 }
 return {instances,guardChecks,tapes,accepted,badAccepted,nontrivialBounds,zeroCheatChecks}
}
console.log(check());
