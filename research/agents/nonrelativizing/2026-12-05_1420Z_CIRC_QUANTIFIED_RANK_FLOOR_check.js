"use strict";
function check(){
  const assert=(x,msg)=>{if(!x)throw Error(msg)};
  const pc=x=>{let s=0;while(x){x&=x-1;s++}return s};
  const counts={rootMasks:0,exactOptima:0,randomizedBounds:0,linearCache:0,smallBias:0,fourierFibers:0};
  function flats(d,r){const M=1<<d,arr=[];for(let mask=1;mask<1<<M;mask++){const n=pc(mask);if(n>(1<<(d-r))||(n&(n-1)))continue;let xs=[];for(let i=0;i<M;i++)if(mask>>i&1)xs.push(i);let base=xs[0];if(xs.every(a=>xs.every(b=>mask>>(a^b^base)&1)))arr.push(mask)}return arr}
  function plays(d,r,k){const all=(1<<(1<<d))-1,fs=flats(d,r);let S=[0,(all<<1)|1];for(let i=0;i<k;i++){let out=new Set(S);for(let q of fs)for(let y of S)for(let n of S){let m=((y>>1)&q)|((n>>1)&(all^q));out.add((m<<1)|(n&1))}S=[...out]}return S}
  function power(S,w,op){for(let i=0;i<w;i++){let T=new Set();for(let x of S)for(let y of S)T.add(op(x,y));S=[...T]}return S}
  for(let d=1;d<=3;d++)for(let r=1;r<=d;r++)for(let k=0;k<=2;k++){
    const M=1<<d,all=(1<<M)-1,ps=plays(d,r,k);
    for(let f=0;f<=2;f++){const and=power(ps,f,(x,y)=>x&y);for(let e=0;e<=2;e++){
      const roots=power(and,e,(x,y)=>x|y),u=Math.min(1,k*2**(e-r+1)),v=Math.min(1,k*2**(f-r+1));
      for(let root of roots){let m=root>>1,D=root&1;assert(pc(m^(D?all:0))<=k*2**((D?f:e)+d-r),"root default");counts.rootMasks++}
      for(let ell=1;ell<M;ell++){let target=0;for(let z=0;z<M;z++)if(pc(ell&z)%2)target|=1<<z;
        let best=0,exact=false;
        for(let root of roots){let m=root>>1,D=root&1,yes=pc(m&target)/(M/2),no=pc((all^m)&(all^target))/(M/2);
          assert(D?no<=v:yes<=u,"conditional coverage");counts.randomizedBounds++;
          best=Math.max(best,(yes+no)/2);if(m===target)exact=true;
        }
        assert(Math.abs(best-Math.min(1,.5+k*2**(Math.max(e,f)-r)))<1e-12,"uniform optimum");
        assert(exact===(k*2**Math.max(e,f)>=2**(r-1)),"exact optimum");counts.exactOptima++;
        if(u<1&&v<1){let lam=(1-v)/(2-u-v),p=(1-u*v)/(2-u-v);assert(Math.abs(lam*u+1-lam-p)<1e-12&&Math.abs(lam+(1-lam)*v-p)<1e-12,"mixture");}
      }
    }}
  }
  for(let d=1;d<=3;d++)for(let r=1;r<=d;r++)for(let s=0;s<d;s++){
    const M=1<<d,all=(1<<M)-1,fiber=(1<<(1<<(d-s)))-1;
    // fiber consists of high s coordinates fixed to zero; ell=1 is an uncached parity.
    let target=0;for(let z=0;z<M;z++)if((z&1)&&((fiber>>z)&1))target|=1<<z;
    for(let k=1;k<=2;k++)for(let e=0;e<=2;e++)for(let f=0;f<=2;f++){
      const roots=power(power(plays(d,r,k),f,(x,y)=>x&y),e,(x,y)=>x|y);
      const exact=roots.some(root=>((root>>1)&fiber)===target);
      assert(exact===(k*2**Math.max(e,f)>=2**Math.max(0,r-s-1)),"linear cache");counts.linearCache++;
    }
  }
  function mul(a,b,h,poly){let p=0;while(b){if(b&1)p^=a;b>>=1;a<<=1;if(a&(1<<h))a^=poly}return p}
  function trace(a,h,poly){let v=a,t=a;for(let j=1;j<h;j++){v=mul(v,v,h,poly);t^=v}assert(t===0||t===1,"trace");return t}
  for(let [h,poly] of [[2,7],[3,11],[4,19]])for(let d=1;d<=Math.min(6,1<<h);d++){
    let F=1<<h, masks=[];
    for(let x=0;x<F;x++)for(let y=0;y<F;y++){let v=1,m=0;for(let i=0;i<d;i++){if(trace(mul(y,v,h,poly),h,poly))m|=1<<i;v=mul(v,x,h,poly)}masks.push(m)}
    let delta=(d-1)/F;
    for(let z=1;z<1<<d;z++){let bias=masks.reduce((a,m)=>a+(pc(m&z)%2?-1:1),0)/masks.length;assert(Math.abs(bias)<=delta+1e-12,"bias");counts.smallBias++}
    let subsets=[];if(d<=3){for(let mask=1;mask<1<<(1<<d);mask++)subsets.push(Array.from({length:1<<d},(_,i)=>i).filter(i=>mask>>i&1));}
    else{let state=12345;for(let j=0;j<100;j++){let A=[];for(let z=0;z<1<<d;z++){state=(Math.imul(1664525,state)+1013904223)>>>0;if(state>>>31)A.push(z)}if(A.length)subsets.push(A)}}
    for(let A of subsets){let avg=masks.reduce((a,m)=>a+Math.abs(A.reduce((v,z)=>v+(pc(m&z)%2?-1:1),0)),0)/(A.length*masks.length);assert(avg<=Math.sqrt(1/A.length+delta)+1e-12,"small-bias Fourier");counts.fourierFibers++}
  }
  return counts;
}
console.log(JSON.stringify(check(),null,2));
