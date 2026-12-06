'use strict';
function check(){
  let counts={local:0,distance:0,erasures:0,decoding:0,dual:0,algebra:0};
  function ok(x,k){if(!x)throw Error(k+" failed");counts[k]++}
  function primes(m){let a=[];for(let v=2;a.length<m;v++){let p=true;for(let j=2;j*j<=v;j++)if(v%j===0){p=false;break}if(p)a.push(v)}return a}
  // All possible Boolean leaves, all candidate modular label vectors, n <= 2.
  for(let n=1;n<=2;n++)for(let p of [2,3]){
    let M=2**n,L=2*M-1;
    for(let f=0;f<2**M;f++){
      let leaves=Array.from({length:M},(_,i)=>(f>>i)&1);
      let trueC=Array(L).fill(0);for(let i=0;i<M;i++)trueC[M-1+i]=leaves[i]%p;
      for(let j=M-2;j>=0;j--)trueC[j]=(trueC[2*j+1]+trueC[2*j+2])%p;
      let admitted=0;
      for(let a=0;a<p**L;a++){let x=a,c=[];for(let j=0;j<L;j++){c.push(x%p);x=Math.floor(x/p)}
        let bad=false;for(let j=0;j<M-1;j++)if(c[j]!=(c[2*j+1]+c[2*j+2])%p)bad=true;
        for(let j=0;j<M;j++)if(c[M-1+j]!=leaves[j]%p)bad=true;
        if(!bad){admitted++;ok(c.every((v,j)=>v===trueC[j]),"local")}
        let res=c[0]-leaves.reduce((s,v)=>s+v,0);
        let sum=0;for(let j=0;j<M-1;j++)sum+=c[j]-c[2*j+1]-c[2*j+2];for(let j=0;j<M;j++)sum+=c[M-1+j]-leaves[j];
        ok(sum===res,"local")
      }
      ok(admitted===1,"local");
    }
  }
  // Exact distance and sharp erasure threshold for all counts in [0,2^n].
  for(let n=1;n<=8;n++){
    let M=2**n,ps=primes(3*n+1);
    let prod=1,lambda=0;while(lambda<ps.length&&prod*ps[lambda]<=M){prod*=ps[lambda];lambda++}
    let min=ps.length;
    for(let x=0;x<=M;x++)for(let y=x+1;y<=M;y++){
      let same=ps.filter(p=>x%p===y%p).length;
      min=Math.min(min,ps.length-same);ok(same<=lambda,"distance")
    }
    ok(min===ps.length-lambda,"distance");
    // Every subset of the first min(10,m) primes: count classes have collision iff product <= M.
    let pp=ps.slice(0,10);
    for(let mask=0;mask<2**pp.length;mask++){
      let sub=pp.filter((_,i)=>(mask>>i)&1),P=sub.reduce((a,b)=>a*b,1),seen=new Set(),coll=false;
      for(let x=0;x<=M;x++){let s=sub.map(p=>x%p).join(",");if(seen.has(s))coll=true;seen.add(s)}
      ok(coll===(P<=M),"erasures");
    }
  }
  // Exhaustive received words on a small residue code, incl errors and erasures.
  let ps=[2,3,5,7],M=4;
  let code=Array.from({length:M+1},(_,x)=>ps.map(p=>x%p));
  for(let a=-1;a<2;a++)for(let b=-1;b<3;b++)for(let c=-1;c<5;c++)for(let d=-1;d<7;d++){
    let r=[a,b,c,d],s=r.filter(x=>x<0).length;
    let ds=code.map(y=>y.filter((x,i)=>r[i]>=0&&r[i]!==x).length);
    for(let t=0;t<=2;t++)if(2*t+s<3)ok(ds.filter(x=>x<=t).length<=1,"decoding")
  }
  // Constant or input-wire-only gate-free candidates on leaves cannot implement XOR.
  let leaf=[0,1,1,0],candidate=[[0,0,0,0],[1,1,1,1],[0,0,1,1],[0,1,0,1]];
  for(let r of [0,1])for(let v of candidate)ok(v.some((x,i)=>x!==leaf[i]),"dual");
  // Canonical extension midpoint equals 2^-n count in odd prime fields.
  for(let n=1;n<=3;n++)for(let p of [3,5,7,11])for(let f=0;f<2**(2**n);f++){
    let inv=(p+1)/2,weighted=0,Z=0;
    for(let x=0;x<2**n;x++){let b=(f>>x)&1;Z+=b;let term=b;for(let j=0;j<n;j++)term=term*inv%p;weighted=(weighted+term)%p}
    let pow=1;for(let j=0;j<n;j++)pow=pow*2%p;ok(weighted*pow%p===Z%p,"algebra");
  }
  return {counts,total:Object.values(counts).reduce((s,x)=>s+x,0)};
}
console.log(JSON.stringify(check()));
