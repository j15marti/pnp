function check() {
  const pop=x=>{let c=0;while(x){x&=x-1;c++}return c};
  const parity=x=>pop(x)&1;
  let fibers=0,certificateBounds=0,affineControls=0,duelPaths=0,fieldControls=0,forgeryControls=0;
  let seed=20261205; const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};
  const assert=(x,msg)=>{if(!x)throw Error(msg)};
  for(let r=1;r<=4;r++){
    const n=1<<r, max=(1<<n)-1;
    let samples=r<=3?Array.from({length:max},(_,i)=>i+1):Array.from({length:2000},()=>1+rnd()%max);
    for(const A of samples){
      fibers++;let xs=Array.from({length:n},(_,i)=>i).filter(x=>(A>>>x)&1);
      let diff=new Set(xs.map(x=>x^xs[0]));let affine=xs.every(x=>xs.every(y=>diff.has(x^y)));
      for(let t=0;t<=r;t++){
        let Ts=Array.from({length:n},(_,i)=>i).filter(i=>pop(i)===t);
        let count=0;
        for(let u=0;u<n;u++){
          let good=xs.filter(x=>Ts.some(T=>xs.every(y=>((x^y)&T)!==0||parity((x^y)&u)===0)));
          count+=good.length;
          if(affine){let orth=Array.from({length:n},(_,c)=>c).filter(c=>xs.every(x=>parity((x^xs[0])&c)===0));
            let feasible=orth.some(c=>pop(c^u)<=t);
            assert(good.length===(feasible?xs.length:0),"affine certificate");affineControls++;}
        }
        assert(count<=n*Ts.length*(1<<t),"cylinder union");certificateBounds++;
      }
    }
  }
  // Opposing provers: enumerate all dishonest child messages on every live dispute.
  for(let r of [1,2,3,4,5,6]){
    for(let x=0;x<(1<<r);x++)for(let u=0;u<(1<<r);u++){
      const a=Array.from({length:r},(_,i)=>(x>>i&1)*(u>>i&1));
      const val=(l,h)=>a.slice(l,h).reduce((p,z)=>p^z,0);
      const walk=(l,h,honest,liar)=>{
        assert(honest!==liar,"dispute must disagree");
        if(h-l===1){assert(a[l]===honest,"leaf");duelPaths++;return;}
        let m=(l+h)>>1, hl=val(l,m),hr=val(m,h);
        for(let dl=0;dl<2;dl++)for(let dr=0;dr<2;dr++){
          duelPaths++;
          if((dl^dr)!==liar)continue; // verifier chooses honest root
          if(hl!==dl)walk(l,m,hl,dl);else{assert(hr!==dr,"one child differs");walk(m,h,hr,dr);}
        }
      };
      walk(0,r,val(0,r),1^val(0,r));
    }
  }
  // GF(16), x^4+x+1. Lagrange evaluation for rectangular MA protocol.
  const mul=(a,b)=>{let v=0;while(b){if(b&1)v^=a;b>>=1;a<<=1;if(a&16)a^=19;}return v};
  const pow=(a,n)=>{let v=1;while(n){if(n&1)v=mul(v,a);a=mul(a,a);n>>=1;}return v};
  const lag=(i,m,z)=>{let v=1;for(let j=0;j<m;j++)if(j!==i)v=mul(v,mul(z^j,pow(i^j,14)));return v};
  for(let m of [2,3,4])for(let trial=0;trial<300;trial++){
    const n=m*m, x=Array.from({length:n},()=>rnd()>>>31),u=Array.from({length:n},()=>rnd()>>>31);
    const evalCol=(v,j,z)=>{let a=0;for(let i=0;i<m;i++)a^=mul(v[i*m+j],lag(i,m,z));return a};
    const S=z=>{let a=0;for(let j=0;j<m;j++)a^=mul(evalCol(x,j,z),evalCol(u,j,z));return a};
    let ip=0, sum=0;for(let i=0;i<n;i++)ip^=x[i]*u[i];for(let i=0;i<m;i++)sum^=S(i);
    assert(ip===sum,"field honest sum");fieldControls++;
    // interpolate S from 2m-1 field values, check at all points.
    let d=2*m-1, ys=Array.from({length:d},(_,i)=>S(i));
    for(let z=0;z<16;z++){
      let w=0;for(let i=0;i<d;i++)w^=mul(ys[i],lag(i,d,z));assert(w===S(z),"field interpolation");fieldControls++;
    }
    let diff=Array.from({length:d},()=>rnd()>>>28);if(diff.every(v=>v===0))diff[0]=1;
    let roots=0;for(let z=0;z<16;z++){let f=0;for(let i=d-1;i>=0;i--)f=mul(f,z)^diff[i];if(!f)roots++;}
    assert(roots<=d-1,"forged polynomial roots");forgeryControls++;
  }
  return {fibers,certificateBounds,affineControls,duelPaths,fieldControls,forgeryControls,failures:0};
}
console.log(JSON.stringify(check()));
