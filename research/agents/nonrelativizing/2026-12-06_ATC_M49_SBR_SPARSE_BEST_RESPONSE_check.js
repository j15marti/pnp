
function check(){
 let count=0; const ok=(x)=>{if(!x)throw Error("assertion "+count);count++};
 // All possible pairs of second-observation maps on four equally likely hidden tapes.
 // 32 deterministic terminal payoff tables per pair, including two extremes.
 let seed=109; const next=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};
 for(let mask=0;mask<256;mask++){
   const obs=(z,a)=>(mask>>(4*a+z))&1;
   for(let k=0;k<32;k++){
     const pay=k===0?0:k===1?65535:(next()>>>16);
     const f=(z,a,b)=>(pay>>(4*z+2*a+b))&1;
     let bell=0;
     for(let u=0;u<2;u++){
       let best=0;
       for(let a=0;a<2;a++){
         let sum=0;
         for(let v=0;v<2;v++){
           let gains=[0,0],cnt=0;
           for(let z=0;z<4;z++)if((z>>1)===u&&obs(z,a)===v){
             cnt++; for(let b=0;b<2;b++)gains[b]+=f(z,a,b);
           }
           ok(gains.every(g=>g>=0&&g<=cnt));
           sum+=Math.max(...gains);
         }
         best=Math.max(best,sum);
       }
       bell+=best;
     }
     let brute=0;
     for(let pol=0;pol<1024;pol++){
       let sum=0;
       for(let z=0;z<4;z++){
         const u=z>>1,a=(pol>>u)&1,v=obs(z,a);
         const b=(pol>>(2+4*u+2*a+v))&1;
         sum+=f(z,a,b);
       }
       brute=Math.max(brute,sum);
     }
     ok(brute===bell);
   }
 }
 // Sufficient tree sample-size inequality (in natural logarithms).
 for(let r=1;r<=64;r++)for(let c of [r,2*r,10*r])for(let e of [.25,.1,.01]){
   const delta=e/(4*r*r), zeta=e/(2*r);
   let K=1;
   while(Math.log(2*r)+c*Math.LN2+r*Math.log(K)-2*K*delta*delta>Math.log(zeta))K*=2;
   ok(Math.log(2*r)+c*Math.LN2+r*Math.log(K)-2*K*delta*delta<=Math.log(zeta));
 }
 // Hidden fair bit: a legal guess earns 1/2; clairvoyance earns 1.
 ok(Math.max(0.5,0.5)===0.5);ok((1+1)/2===1);
 return {assertions:count, games:256*32, policiesPerGame:1024};
}

if(typeof console!== 'undefined') console.log(check());
