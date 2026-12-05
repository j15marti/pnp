// M49-WHL finite checker. Run with node.
function run(){
  let seed=20261205;const rng=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
  const check=(x,m)=>{if(!x)throw Error(m)};
  const mods={2:7,3:11,4:19,5:37,6:67,7:131};
  function mul(a,b,k){let v=0;while(b){if(b&1)v^=a;b>>>=1;a<<=1;if(a&(1<<k))a^=mods[k]}return v}
  function ev(x,z,k,r){let v=0;for(let i=r-1;i>=0;i--)v=mul(v,z,k)^((x>>>i)&1);return v}
  function top(arr,L){return arr.slice().sort((a,b)=>b-a).slice(0,L).reduce((a,b)=>a+b,0)}
  let root=0,fibers=0,list=0,strict=0,crt=0,orbits=0;
  for(let k=2;k<=7;k++){const Q=1<<k;
    for(let r=1;r<=Math.min(8,Q);r++)for(let x=1;x<(1<<r);x++){
      let zeros=0;for(let z=0;z<Q;z++)zeros+=ev(x,z,k,r)===0;
      check(zeros<=r-1,"root bound");root++;
    }
    for(let r=2;r<=7;r++)for(let trial=0;trial<120;trial++){
      const xs=[];for(let x=0;x<(1<<r);x++)if(rng(11)<5)xs.push(x);if(!xs.length)xs.push(0);
      const m=xs.length;let L=1;
      for(let z=0;z<Q;z++)L=Math.max(L,new Set(xs.map(x=>ev(x,z,k,r))).size);
      check(Q*(m-L)<=L*(r-1)*(m-1),"fiber collision bound");fibers++;
      const t=rng(Math.min(r,4)+1), cap=1<<t, M=1<<rng(3), H=1+rng(3);
      const w=Array.from({length:1<<r},()=>rng(11));let W=w.reduce((a,b)=>a+b,0);if(!W){w[0]=1;W=1}
      const hs=w.map(()=>rng(H)),ss=w.map(()=>rng(M));let success=0,lmass=0;
      for(let h=0;h<H;h++){
        lmass+=top(w.filter((_,x)=>hs[x]===h),M*cap);
        for(let s=0;s<M;s++)for(let z=0;z<Q;z++){
          const bins=Array(Q).fill(0);
          for(let x=0;x<w.length;x++)if(hs[x]===h&&ss[x]===s)bins[ev(x,z,k,r)]+=w[x];
          success+=top(bins,cap);
        }
      }
      const gap=BigInt(Math.max(0,success-Q*lmass));
      check(gap*gap<=BigInt(cap*(r-1)*Q)*BigInt(W)**2n,"conditional list bound");
      list++;if(lmass/W+Math.sqrt(cap*(r-1)/Q)<1)strict++;
    }
    // Canonical full-degree Frobenius orbit representatives and their minimal polynomials.
    const reps=[];
    for(let z=0;z<Q;z++){
      let a=z, orb=[];do{orb.push(a);a=mul(a,a,k);check(orb.length<=k,"invalid modulus")}while(a!==z);
      if(orb.length!==k||Math.min(...orb)!==z)continue;
      let coeff=[1];for(const u of orb){const n=Array(coeff.length+1).fill(0);for(let i=0;i<coeff.length;i++){n[i]^=mul(coeff[i],u,k);n[i+1]^=coeff[i]}coeff=n}
      check(coeff.every(c=>c===0||c===1),"nonbinary minimal polynomial");
      const mod=coeff.reduce((n,c,i)=>n|(c<<i),0);
      check(ev(mod,z,k,k+1)===0,"minimal polynomial evaluation");
      reps.push({z,mod});orbits++;
    }
    const deg=x=>x===0n?-1:x.toString(2).length-1;
    function pm(a,b){let c=0n;while(b){if(b&1n)c^=a;b>>=1n;a<<=1n}return c}
    function rem(a,b){while(deg(a)>=deg(b))a^=b<<BigInt(deg(a)-deg(b));return a}
    for(let r=1;r<=Math.min(24,k*reps.length);r++)for(let trial=0;trial<30;trial++){
      const x=rng(1<<r);let R=0n,P=1n;
      for(const {z,mod} of reps.slice(0,Math.ceil(r/k))){
        const y=ev(x,z,k,r);
        let residue=-1;for(let u=0;u<Q;u++)if(ev(u,z,k,k)===y){check(residue<0,"nonunique residue");residue=u}
        check(residue>=0,"no residue");
        const m=BigInt(mod), target=BigInt(residue)^rem(R,m);
        let c=-1n;for(let u=0;u<Q;u++)if(rem(pm(P,BigInt(u)),m)===target){check(c<0n,"nonunique CRT correction");c=BigInt(u)}
        check(c>=0n,"no CRT correction");R^=pm(P,c);P=pm(P,m);
      }
      check(R===BigInt(x),"CRT recovery");crt++;
    }
  }
  return {root,fibers,list,strict,orbits,crt,failures:0}
}
if(typeof console!=='undefined') console.log(run());
