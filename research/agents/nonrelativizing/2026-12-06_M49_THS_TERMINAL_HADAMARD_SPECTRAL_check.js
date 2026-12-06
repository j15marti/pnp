"use strict";
function checker(){
  let seed=0x7ac2f131,checks=0,aff=0,replays=0,matrices=0,blockers=0,ramps=0,nontrivial=0;
  const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed>>>8};
  const pop=x=>{let n=0;for(;x;x&=x-1)n++;return n};
  const sign=x=>pop(x)%2?-1:1;
  const check=(b,msg)=>{checks++;if(!b)throw Error(msg)};
  const volume=(n,q)=>{let c=1,s=1;for(let i=1;i<=Math.min(n,q);i++){c=c*(n-i+1)/i;s+=c}return Math.round(s)};
  const hash=(x)=>{x=Math.imul(x^(x>>>16),0x45d9f3b);x=Math.imul(x^(x>>>16),0x45d9f3b);return (x^(x>>>16))>>>0};
  // Adaptive raw-bit tree: per y, cache, path, stop or query; output sign.
  function run(n,x,y,t,salt,qmax=n){let h=hash(y+131*t+salt),q=0;
    while(q<qmax && h%5!==0){let i=hash(h+q*67)%n;h=hash(h+1+((x>>>i)&1)*997);q++}
    return {q,z:(h&1)?1:-1};
  }
  for(let n=2;n<=7;n++){let N=1<<n;
    for(let a=0;a<12;a++){
      let span=[0],rows=[];for(let i=0;i<n;i++)if(rnd()%3===0){let z=rnd()%N;if(!span.includes(z)){rows.push(z);span=span.concat(span.map(v=>v^z))}}
      let groups=new Map();for(let x=0;x<N;x++){let t=rows.reduce((t,z,i)=>t|((pop(z&x)%2)<<i),0);if(!groups.has(t))groups.set(t,[]);groups.get(t).push(x)}
      for(let q=0;q<=n;q++){let covered=0;
        for(let y=0;y<N;y++){let ds=span.map(z=>pop(y^z)),i=ds.indexOf(Math.min(...ds)),z=span[i];let cov=ds[i]<=q;if(cov)covered++;
          for(let [t,xs] of groups){let corr=0;for(let x of xs){let o=run(n,x,y,t,a,q);corr+=o.z*sign(x&y);if(cov)check(sign(x&(y^z))*sign(xs[0]&z)===sign(x&y),"affine construction")}
            if(!cov)check(corr===0,"uncovered affine target correlation");aff++;
          }
        }
        check(covered<=span.length*volume(n,q),"covering ball union");
      }
    }
  }
  for(let n=4;n<=8;n++){let N=1<<n;
    for(let a=0;a<16;a++){let m=1+a%3,mask=(1<<m)-1, paths=[],ends=[];
      const halt=(t,v)=>t===n||(t>=2&&(v&3)===3);
      for(let x=0;x<N;x++){let t=0,v=0,p=[0];while(!halt(t,v)){v=((v*3+((x>>>t)&1)+a%2)&mask);t++;p.push((t<<m)|v)}paths.push(p);ends.push(p[p.length-1]);}
      function key(x,j){let p=paths[x],T=p.length-1;if(T<j)return "s:"+((x&((1<<T)-1))); // padded trailing zeroes, numeric
        let t=T-j;return "r:"+p[t]+":"+((x>>>t)&((1<<j)-1))}
      for(let j=0;j<=n;j++){let g=new Map();for(let x=0;x<N;x++){let k=key(x,j);if(g.has(k))check(g.get(k)===ends[x],"terminal replay");g.set(k,ends[x]);replays++}
        let l=m+Math.ceil(Math.log2(n+1));check(g.size<=Math.pow(2,l+1+j),"packet count");
      }
      // For each q choose one source-only low-cut selector (arbitrary masks); then sum exactly-q matrices.
      let C=0,E=0,R=0;
      for(let q=0;q<=2;q++){let groups=new Map(),eligible=[];
        for(let x=0;x<N;x++){let j=1+(hash(ends[x]+q*457+a)%Math.min(3,n));if(hash(paths[x].length+ends[x]+q*13+a)%4===0)continue;let k=j+"|"+key(x,j);eligible.push(x);if(groups.has(k))check(groups.get(k)===ends[x],"selected replay");groups.set(k,ends[x]);}
        let cq=0,eq=0;
        for(let x of eligible)for(let y=0;y<N;y++){let o=run(n,x,y,ends[x],a,n);if(o.q===q){cq++;if(o.z!==sign(x&y))eq++;}}
        let rq=Math.min(N,groups.size*volume(n,q));check((cq-2*eq)**2<=N*rq*cq+1e-7,"single q spectral bound");if(rq<N)nontrivial++;
        C+=cq;E+=eq;R+=rq;matrices++;
      }
      check(C<=N*N,"disjoint q support");check((C-2*E)**2<=N*Math.min(N,R)*C+1e-7,"union spectral bound");matrices++;
    }
  }
  // Exact rational dependence using integer fraction-free row elimination.
  const abs=x=>x<0n?-x:x;
  function gcd(a,b){a=abs(a);b=abs(b);while(b){let t=a%b;a=b;b=t}return a}
  function dep(xs,mons){let basis=[];
    for(let i=0;i<xs.length;i++){let row=mons.map(z=>BigInt(sign(xs[i]&z))),v=xs.map((_,j)=>i===j?1n:0n);
      for(let [p,b,c] of basis){if(!row[p])continue;let f=row[p],g=b[p];row=row.map((z,k)=>z*g-b[k]*f);v=v.map((z,k)=>z*g-c[k]*f);let d=0n;for(let z of row.concat(v))d=gcd(d,z);if(d>1n){row=row.map(z=>z/d);v=v.map(z=>z/d)}}
      let p=row.findIndex(z=>z!==0n);if(p<0)return v;basis.push([p,row,v]);
    }throw Error("no dependence")
  }
  for(let n=3;n<=7;n++){let N=1<<n;
    for(let a=0;a<18;a++){let q=1+a%Math.min(2,n-1),mons=Array.from({length:N},(_,i)=>i).filter(z=>pop(z)<=q),M=mons.length;if(M>=N)continue;
      let pool=Array.from({length:N},(_,i)=>i);for(let i=pool.length-1;i>0;i--){let j=rnd()%(i+1);[pool[i],pool[j]]=[pool[j],pool[i]]}
      let xs=pool.slice(0,M+1),v=dep(xs,mons);
      check(v.some(z=>z!==0n),"nonzero dependence");
      for(let z of mons)check(v.reduce((s,c,i)=>s+c*BigInt(sign(xs[i]&z)),0n)===0n,"exact dependence");
      function moment(y,t){let groups=new Map();for(let i=0;i<xs.length;i++){let k=xs[i]>>>t;groups.set(k,(groups.get(k)||0n)+v[i]*BigInt(sign(xs[i]&y)))}let z=0n;for(let g of groups.values())z+=g*g;return z}
      let y=0;for(let t=0;t<n;t++){let m0=moment(y,t+1),m1=moment(y|(1<<t),t+1);check(m0+m1===2n*moment(y,t),"conditional Walsh moment");if(m1>m0)y|=1<<t}
      check(moment(y,n)>0n,"nonzero witness");
      let actual=v.reduce((s,c,i)=>s+c*BigInt(run(n,xs[i],y,0,a,q).z),0n);check(actual===0n,"candidate column dependence");check(xs.some(x=>run(n,x,y,0,a,q).z!==sign(x&y)),"verified blocker");blockers++;
    }
  }
  for(let n=16;n<=4096;n*=2)for(let q of [0,1,2,3])for(let w of [1,8,32]){let b=n-Math.log2(volume(n,q)),lam=Math.log2((n+1)**2/0.01),a=3,B=b-lam-a-2,A=Math.max(0,B-w),J=Math.max(0,Math.floor(B/w)),sum=0,rat=0;
    for(let j=1;j<=J;j++){let l=Math.floor(b-lam-w*j-1);sum+=l-a;rat+=2**(l+1+w*j-b)}
    check(sum+1e-8>=A*A/(2*w),"triangle");check(rat<=0.01/(n+1)+1e-12,"union budget");ramps++;
  }
  return {checks,affineFiberTargetTests:aff,replayChecks:replays,spectralMatrices:matrices,nontrivialSingleQBounds:nontrivial,blockerCases:blockers,rampTests:ramps,failures:0};
}
console.log(JSON.stringify(checker(),null,2));
