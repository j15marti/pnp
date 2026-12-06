"use strict";
function check(){
  "use strict";
  const out={score_cases:0,score_point_checks:0,maximum_gap_cases:0,unlifted_controls:0,lift_uniform_checks:0,lift_bias_checks:0,fallback_checks:0,parameter_checks:0};
  const assert=(v,msg)=>{if(!v)throw Error(msg)};
  const parity=x=>{let r=0;while(x){r^=1;x&=x-1}return r};
  const pop=x=>{let r=0;while(x){r++;x&=x-1}return r};
  const accept=(F,x,r1,r2,j,k,M)=>k>M?0:j<2?((F>>x)&1)*Number(r1<k):j===2?Number(!(r1<k&&r2<k)):1;
  for(let n=1;n<=3;n++){const M=1<<n;
    for(let F=0;F<1<<M;F++){const C=pop(F);
      for(let k=0;k<=M+1;k++){let sum=0;
        for(let x=0;x<M;x++)for(let a=0;a<M;a++)for(let b=0;b<M;b++)for(let j=0;j<4;j++){sum+=accept(F,x,a,b,j,k,M);out.score_point_checks++}
        const numerator=k>M?0:2*M*M+2*C*k-k*k;
        assert(sum===M*numerator,"score identity");out.score_cases++;
      }
      let adaptive=0;
      for(let x=0;x<M;x++)for(let a=0;a<M;a++)for(let b=0;b<M;b++)for(let j=0;j<4;j++)adaptive+=accept(F,x,a,b,j,j<2?M:0,M);
      assert(adaptive===2*M*M*(M+C),"unlifted affine selector");
      if(C>0)assert(adaptive>M*(2*M*M+C*C),"unlifted strict escape");
      out.unlifted_controls++;
    }
    for(let K=0;K<=M;K++)for(let C=0;C<=K;C++)for(let k=0;k<=M;k++){
      const gap=K*K-2*C*k+k*k;
      assert(gap===(K-k)*(K-k)+2*(K-C)*k,"gap identity");
      if(k!==K||C!==K)assert(gap>=1,"strict bad response gap");
      else assert(gap===0,"optimal response");
      out.maximum_gap_cases++;
    }
  }
  let seed=293857;
  const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};
  for(let m=1;m<=3;m++)for(let l=1;l<=3;l++){
    const W=2*m+2*l-1, size=1<<W, mask=(1<<l)-1, vals=new Uint8Array(size), full=new Int32Array(1<<l);
    for(let z=0;z<size;z++){let q=(z>>(2*m+l-1))&mask;
      for(let i=0;i<l;i++)for(let j=0;j<m;j++)q^=(((z>>j)&1)&((z>>(m+j+i))&1))<<i;
      vals[z]=q;full[q]++;
    }
    for(let j=0;j<=mask;j++){assert(full[j]===size/(1<<l),"uniform mask");out.lift_uniform_checks++}
    for(let trial=0;trial<40;trial++){let c=trial%3, rows=[],rhs=[];for(let j=0;j<c;j++){rows.push(rng()%size);rhs.push(rng()&1)}
      let cnt=new Int32Array(1<<l), total=0;
      for(let z=0;z<size;z++){if(rows.some((r,j)=>parity(r&z)!==rhs[j]))continue;cnt[vals[z]]++;total++}
      if(!total)continue;
      for(let lam=1;lam<=mask;lam++){let bias=0;for(let a=0;a<=mask;a++)bias+=(parity(a&lam)?-1:1)*cnt[a];
        assert(Math.abs(bias)*2**m<=total*2**c,"restricted bias");out.lift_bias_checks++}
    }
  }
  for(let h=2;h<=3;h++){const W=4*h,size=1<<W, q=(z,offset)=>{let b=0;for(let i=0;i<h;i++)b^=((z>>(offset+2*i))&(z>>(offset+2*i+1)))&1;return b};
    for(let trial=0;trial<100;trial++){const c=trial%2,row=rng()%size,rhs=(rng()>>>8)&1, a=rng()%size,b=rng()%size,d=(rng()>>>10)&1,e=(rng()>>>9)&1;let good=0,total=0;
      for(let z=0;z<size;z++){if(c&&parity(z&row)!==rhs)continue;total++;good+=Number(q(z,0)===(parity(z&a)^d)&&q(z,2*h)===(parity(z&b)^e))}
      if(total){const ub=(1+2*2**(c-h)+2**(c-2*h))/4;assert(good/total<=ub+1e-12,"joint fallback bound");out.fallback_checks++}
    }
  }
  for(let n=1;n<=20;n++)for(let w=0;w<=20;w++)for(let J=0;J<=20;J++){
    const r=n+1,L=3*n+2,h=J+3,C=J+1+w+r,m=Math.max(2*C+L+2*n+8,L+2*h+w+r+1);
    const logTV=-1+L/2+C-m, logGap=-2*n-2-C;
    assert(logTV<logGap-2,"TV versus minimum bad cell gap");
    assert(m>=L+2*h+w+r,"exact lift budget");
    assert((1+2*2**(J+1-h)+2**(J+1-2*h))/4<.5-2**(-2*n-2),"fallback strict gap");
    out.parameter_checks++;
  }
  return out;
}
console.log(JSON.stringify(check(),null,2));
