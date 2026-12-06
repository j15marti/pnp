function checkM49MRF(){
  "use strict";
  let seed=123456789;
  function rng(m){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return (seed>>>8)%m;}
  function ok(t){if(!t)throw Error("assertion failed");}
  const C={agreement:0,line:0,masked:0,approximation:0,truncation:0,oneHot:0};
  function mul(a,b,q){let out=0;const ir=q===4?7:19;while(b){if(b&1)out^=a;b>>=1;a<<=1;if(a&q)a^=ir;}return out;}
  function tr(a,q){let s=0;for(let j=1;j<q;j*=2){s^=a;a=mul(a,a,q);}return s;}
  function pop(v){let s=0;while(v){s+=v&1;v>>=1;}return s;}
  function f(x){return x%3===1?1:0;}
  function p(z,q){const w=Array.from({length:q},(_,i)=>i).find(a=>a>1&& (mul(a,a,q)^a^1)===0);
    const w2=mul(w,w,q);let A=1,B=1;
    for(const a of z){A=mul(A,1^mul(w^1,a,q),q);B=mul(B,1^mul(w2^1,a,q),q);}
    return 1^mul(w2,A,q)^mul(w,B,q);}
  for(const q of [4,16]){
    const lam=Array.from({length:q},(_,i)=>i).find(a=>tr(a,q)===1);
    const H=z=>tr(mul(lam,p(z,q),q),q);
    for(let n=1;n<=Math.min(q-2,10);n++){
      for(let a=0;a<1<<n;a++){const z=Array.from({length:n},(_,i)=>(a>>i)&1);ok(p(z,q)===f(pop(a))&&H(z)===f(pop(a)));C.agreement++;}
      for(let j=0;j<200;j++){const a=Array.from({length:n},()=>rng(q)),x=Array.from({length:n},()=>rng(q));let v=0;for(let t=0;t<q;t++)v^=H(a.map((u,i)=>u^mul(t,x[i],q)));ok(v===0);C.line++;}
    }
    for(let n=1;n<=Math.min(7,(q-2)/2);n++){
      const HM=(x,y)=>H(x.map((u,i)=>mul(u,y[i],q)));
      for(let j=0;j<200;j++){const a=Array.from({length:2*n},()=>rng(q)),d=Array.from({length:2*n},()=>rng(q));let sum=0;for(let t=0;t<q;t++){let z=a.map((u,i)=>u^mul(t,d[i],q));sum^=HM(z.slice(0,n),z.slice(n));}ok(sum===0);C.masked++;}
    }
  }
  for(let n=1;n<=6;n++){
    for(let d=0;d<=1;d++){
      const mons=Array.from({length:1<<n},(_,a)=>a).filter(a=>pop(a)<=d);
      const bound=Array.from({length:1<<n},(_,a)=>a).filter(a=>pop(a)<=Math.floor(n/2)+d).length;
      for(let code=0;code<4**mons.length;code++){
        let agree=0;
        for(let x=0;x<1<<n;x++){let v=0;for(let i=0;i<mons.length;i++)if((x&mons[i])===mons[i])v^=(code>>(2*i))&3;
          if(v===[1,2,3][pop(x)%3])agree++;}
        ok(agree<=bound);C.approximation++;
      }
    }
  }
  for(let n=2;n<=7;n++){
    for(let trial=0;trial<250;trial++){
      const d=rng(n+1),K=1+rng(12),flats=[];
      for(let j=0;j<K;j++){const cod=rng(n+1),idx=Array.from({length:n},(_,i)=>i);
        for(let i=n-1;i>0;i--){const k=rng(i+1);[idx[i],idx[k]]=[idx[k],idx[i]];}
        let mask=0;for(let i=0;i<cod;i++)mask|=1<<idx[i];
        flats.push({mask,v:rng(1<<n)&mask,cod});}
      let err=0;for(let x=0;x<1<<n;x++){let a=0,b=0;for(const R of flats)if((x&R.mask)===R.v){a^=1;if(R.cod<=d)b^=1;}err+=a^b;}
      const bound=flats.filter(R=>R.cod>d).reduce((s,R)=>s+(1<<(n-R.cod)),0);
      ok(err<=bound);C.truncation++;
    }
  }
  for(let n=1;n<=10;n++)for(let x=0;x<1<<n;x++){let z=0;for(let i=0;i<n;i++)z|=f(pop(x&(1<<i)))<<i;ok(z===x);C.oneHot++;}
  return C;
}
console.log(JSON.stringify(checkM49MRF()));
