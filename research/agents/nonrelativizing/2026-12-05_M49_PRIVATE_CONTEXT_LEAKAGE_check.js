// M49-PCL finite check; node script, no dependencies.
'use strict';
const assert=(x,msg)=>{if(!x)throw Error(msg)};
let cases=0,privateCases=0,perfectCases=0,guardChecks=0,sharp=0;
for(let y=0;y<4;y++) {
  const M=2,R=2,q=2,T=M*R,n=T*q;
  const address=k=>2*Math.floor(Math.floor(k/q)/R)+(k%q);
  const accept=(a,t)=>(((a>>(q*t))&1)===((y>>Math.floor(t/R))&1))||(((a>>(q*t+1))&1)===(t%R));
  for(let g=0;g<(1<<n);g++){
    let ones=[0,0,0,0],freq=[0,0,0,0];
    for(let k=0;k<n;k++){const i=address(k);freq[i]++;ones[i]+=(g>>k)&1;}
    let maj=0,min=0;
    for(let i=0;i<4;i++){if(2*ones[i]>freq[i])maj|=1<<i;min+=Math.min(ones[i],freq[i]-ones[i]);}
    let global=0;for(let t=0;t<T;t++){let i=Math.floor(t/R);if(((maj>>(2*i))&1)!==((y>>i)&1)&&((maj>>(2*i+1))&1)!==(t%R))global++;}
    let dist=0,err=0,per=[0,0];
    for(let i=0;i<M;i++){if(((maj>>(2*i))&1)!==((y>>i)&1))dist++;for(let t=0;t<R;t++)if(((g>>(q*(i*R+t)))&1)!==((y>>i)&1)){err++;per[t]++;}}
    assert(dist*R<=2*global,'selector soundness');
    assert(R*Math.min(...per)<=err,'common tape');
    for(let a=0;a<(1<<n);a++){
      let bad=0;
      for(let t=0;t<T;t++)for(let j=0;j<q;j++){let k=q*t+j;if(!accept(a,t)||(((a^g)>>k)&1))bad++;}
      assert(global<=bad+min,'global failure');
      assert(err<=2*bad+3*min,'decoder distortion');
      if(global===bad+min)sharp++;
      if(min===0){privateCases++;assert(dist*R<=2*bad,'private bound');}
      if(bad===0)perfectCases++;
      cases++;
    }
  }
}
// Two guard bits, two selector banks. Choose polarity 0, all other bits 0.
// q=5: selector, two bank0 guard bits, two bank1 guard bits.
for(let y=0;y<16;y++){
  let n=0,minority=0,entropy=0,errors=0;
  for(let i=0;i<4;i++){
    let cnt=[0,0,0,0,0];
    for(let u=0;u<4;u++) {
      let a=[0,u&1,(u>>1)&1,0,0];
      assert((a[1]+2*a[2])===u,'guard local success');
      for(let j=0;j<5;j++){cnt[j]+=a[j];n++;}
      if((y>>i)&1)errors++;
    }
    for(let j=0;j<5;j++){minority+=Math.min(cnt[j],4-cnt[j]);entropy+=cnt[j]===2?4:0;}
  }
  assert(minority*5===n,'minority 1/q');assert(entropy*5===2*n,'entropy 2/q');
  assert(errors===4*y.toString(2).split('1').length-4,'all zero distortion');
  guardChecks++;
}
console.log(JSON.stringify({cases,privateCases,perfectCases,sharp,guardChecks,assertionFailures:0}));