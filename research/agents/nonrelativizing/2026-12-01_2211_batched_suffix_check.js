// BST-1 finite algebra replay, not an actual QSAT solver or asymptotic proof.
let classical=0,hybrid=0,strict=0;
const check=(a,b)=>{if(a>b+1e-9)throw Error(a+" > "+b)};
for(let k=1;k<=16;k++)for(let l=2;l<=16;l++)
for(let q of [1,1.25,2,3,4,8,16])for(let tau of [1,2,4,8,16])
for(let sigma of [0,.01,.1,.5,1,2]){
 if(sigma>tau)continue;
 let z=Math.max(q*sigma,(tau+(k+l-2)*sigma)/(k-1+l/q));
 let a=Math.max(sigma,tau-(k-1)*(z-sigma));
 check(q*(a+(l-1)*sigma)/l,z);check(sigma,z);
 if(q>=l)check((tau+(k-1)*sigma)/k,z);
 classical++;
 if(z<1 && (tau+(k-1)*sigma)/k>=1)strict++;
 if(k<2)continue;
 for(let f of [0,.25,.5,.75,1]){
  const mu=tau+f*sigma;
  z=Math.max(q*sigma,(mu+(k+l-3)*sigma)/(k-1+l/q));
  const a0=Math.max(sigma,mu-z);
  check(a0,tau);check(mu-a0,z);
  a=Math.max(sigma,a0-(k-2)*(z-sigma));
  check(q*(a+(l-1)*sigma)/l,z);
  if(q>=l)check((mu+(k-2)*sigma)/k,z);
  hybrid++;
 }
}
console.log(JSON.stringify({classical,hybrid,strict,failures:0}));
// Executed result: {"classical":48720,"hybrid":228375,"strict":3405,"failures":0}
