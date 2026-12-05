"use strict";
function check(){
  let seed=20261205;
  const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)};
  let ids=0, bad=0, mux=0, prot=0, slice=0;
  function assert(v,msg){if(!v)throw Error(msg)}
  for(const p of [2,3,5,7]){
    const mod=x=>((x%p)+p)%p;
    for(let x=0;x<p;x++)for(let y=0;y<p;y++){
      const bx=mod(x*x-x),by=mod(y*y-y),z=mod(x*y);
      assert(mod(z*z-z)===mod(y*y*bx+x*by),"AND idempotence");
      assert(mod((1-x)*(1-x)-(1-x))===bx,"NOT idempotence");
      assert(mod(z*(1-x))===mod(-y*bx),"AND local clause");
      assert(mod(z*(1-y))===mod(-x*by),"AND local clause");
      assert(mod((1-z)*x*y)===mod(-(z*z-z)),"AND local clause");
      const B=mod(x+y-2*x*y),R=mod((1-B)*x+B*(1-x));
      assert(R===mod(y+(4*y-2)*bx),"malicious strategy residual");
      bad++;
      for(let a=0;a<p;a++){
        const M=mod((1-a)*x+a*y),ba=mod(a*a-a);
        assert(mod(M*M-M)===mod((1-a)*(1-a)*bx+a*a*by+ba*(x+y-2*x*y)),"MUX idempotence");
        mux++;
      }
    }
    for(let t=0;t<300;t++){
      const n=4, x=Array.from({length:n},()=>rand(p)), b=x.map(v=>mod(v*v-v));
      const V=x.slice(), C=x.map((_,i)=>Array.from({length:n},(_,j)=>+(i===j)));
      for(let g=0;g<20;g++){
        const a=rand(V.length),k=rand(V.length),isAnd=rand(2);
        const v=isAnd?mod(V[a]*V[k]):mod(1-V[a]);
        const c=isAnd?C[a].map((q,j)=>mod(V[k]*V[k]*q+V[a]*C[k][j])):C[a].slice();
        assert(mod(v*v-v)===mod(c.reduce((s,w,i)=>s+w*b[i],0)),"DAG idempotence");
        V.push(v);C.push(c);ids++;
      }
    }
  }
  // F4 values encoded by two bits, w^2=w+1.
  const fm=(a,b)=>{let r=0;while(b){if(b&1)r^=a;b>>=1;a<<=1;if(a&4)a^=7;}return r};
  const par=x=>{let v=0;while(x){v^=x&1;x>>=1;}return v};
  for(let n=1;n<=7;n++)for(let y=0;y<(1<<n);y++)for(let a=0;a<(1<<n);a++){
    const F=par(y&a),w=2,b1=fm(w,w)^w;
    assert(b1===1 && fm(b1,F)===F,"F4 forced slice");
    // Perturb correction by syzygy: H1+=b_j K; H_j+=b1 K in char2.
    for(const k of [0,1,2,3])assert((fm(b1,F^fm(0,k))^fm(0,fm(b1,k)))===F,"slice rigidity");
    slice++;
  }
  for(let n=1;n<=5;n++)for(let t=0;t<400;t++){
    const D=1<<n, all=Array.from({length:D},(_,i)=>i), leaves=[];
    function split(A,B,d){
      if(!A.length||!B.length)return;
      if(!d || rand(4)===0){leaves.push({A,B,output:B.map(()=>rand(2))});return;}
      const row=rand(2),v=row?A:B,L=[],R=[];
      for(const i of v)(rand(2)?L:R).push(i);
      if(row){split(L,B,d-1);split(R,B,d-1)}else{split(A,L,d-1);split(A,R,d-1)}
    }
    split(all,all,1+rand(2*n+3));
    let corr=0,H=0,area=0;
    for(const {A,B,output} of leaves){
      let signed=0;for(const a of A)for(let j=0;j<B.length;j++)signed+=(par(a&B[j])^output[j])?-1:1;
      const ar=A.length*B.length,prob=ar/(D*D);
      area+=ar;corr+=signed/(D*D);H-=prob*Math.log2(prob);
      assert(Math.abs(signed)<=Math.sqrt(D*ar)+1e-9,"rectangle spectral");
    }
    assert(area===D*D,"partition");
    assert(Math.abs(corr)<=Math.sqrt(leaves.length/D)+1e-9,"fixed transcript bound");
    for(const lambda of [.125,.25,.5,.75]){
      const floor=Math.max(0,(corr-lambda)/(1-lambda))*Math.max(0,n+2*Math.log2(lambda));
      assert(H+1e-9>=floor,"entropy cut");
    }
    prot++;
  }
  return {gate_idempotence:ids,wrong_locator_identity:bad,mux_checks:mux,forced_slice_cases:slice,random_protocol_partitions:prot,discrepancies:0};
}
console.log(JSON.stringify(check(), null, 2));
