// CLOCK-SOI-HCI finite controls. Run: node FILE.js
const assert = (b) => { if (!b) throw Error("assertion failed"); };
const parity = x => { let p=0; while(x){p^=1;x&=x-1;} return p; };
const hash = (mat,x,n,h) => {let v=0;for(let j=0;j<h;j++)v|=parity(((mat>>(n*j))&((1<<n)-1))&x)<<j;return v;};
let cases=0, point=0, collision=0, variation=0, transfer=0, cal=0;
for(let n=1;n<=3;n++){
 const width=1<<n;
 for(let mask=1;mask<(1<<width);mask++){
  const S=Array.from({length:width},(_,x)=>x).filter(x=>(mask>>x)&1);
  const s=S.length;
  for(let h=0;h<=3;h++){
   const M=1<<(n*h), V=1<<h;
   const counts=[Array(s).fill(0),Array(s).fill(0),Array(s).fill(0)];
   const misses=[0,0,0]; let coll=0;
   for(let mat=0;mat<M;mat++){
    const bins=Array.from({length:V},()=>[]);
    S.forEach((x,i)=>bins[hash(mat,x,n,h)].push(i));
    for(const bin of bins){
     if(bin.length>1)coll+=bin.length;
     if(!bin.length)continue;
     for(let p=0;p<3;p++){
      // Three hostile local policies: full lex min, omit some singleton
      // outputs, and omit ALL singleton outputs. All remain support sound.
      const skip=p===1&&bin.length===1&&((S[bin[0]]+mat)%3===0)||p===2&&bin.length===1;
      if(skip){misses[p]++;continue;}
      counts[p][p===2?bin[bin.length-1]:bin[0]]++;
     }
    }
   }
   assert(coll*V<=s*(s-1)*M);collision++;
   for(let p=0;p<3;p++){
    const c=counts[p], A=c.reduce((a,b)=>a+b,0);
    for(const cr of c){assert(cr<=M);point++;}
    assert(A>=s*M-coll-misses[p]);transfer++;
    assert(A<=s*M);cases++;
    if(A>0){
     const abs=c.reduce((a,b)=>a+Math.abs(s*b-A),0);
     assert(abs*M<=2*A*(s*M-A));variation++;
    }
   }
  }
 }
}
// Check width threshold arithmetic with exact rational dyadic parameters,
// adversarial error endpoints and all selected width candidates.
for(let s=1;s<=256;s++)for(let j=3;j<=12;j++){
 const eta=2**(-j), hstar=Math.ceil(Math.log2(s/eta)), lam=s/2**hstar;
 assert(lam>eta/2&&lam<=eta); 
 const lower=lam*(1-2*eta);
 assert(lower-eta/16>=eta/4);cal++;
 for(let h=hstar;h<=hstar+4;h++){
  const lambda=s/2**h;
  if(lambda+eta/16>=eta/4){assert(lambda>=3*eta/16&&lambda<=eta);cal++;}
 }
}
console.log(JSON.stringify({cases,point,collision,variation,transfer,cal,total:cases+point+collision+variation+transfer+cal}));
