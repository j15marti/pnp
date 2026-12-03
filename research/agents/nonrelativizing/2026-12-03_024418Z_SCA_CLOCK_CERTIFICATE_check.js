function checker() {
  function assert(x,msg){if(!x)throw new Error(msg)}
  function rank(cols,n){const piv=Array(n).fill(0);let r=0;for(let v of cols){for(let k=n-1;k>=0;k--)if(v&(1<<k)){if(piv[k])v^=piv[k];else{piv[k]=v;r++;break}}}return r}
  function makeF(code,n){return Array.from({length:n},()=>{const v=code%n;code=Math.floor(code/n);return v})}
  function distinctFuture(F,o,x,y){const seen=new Set();while(!seen.has(x*F.length+y)){if(o[x]!==o[y])return true;seen.add(x*F.length+y);x=F[x];y=F[y]}return false}
  const out={systems:0,quotient_pair_checks:0,closure_checks:0,certificate_tables:0,polarity_checks:0,accepted_roots:0,exact_table_checks:0,discrepancies:0};
  for(let code=0;code<256;code++){
    const F=makeF(code,4);
    for(let mask=0;mask<16;mask++){
      const o=Array.from({length:4},(_,i)=>(mask>>i)&1);
      let cols=[],v=o.slice();
      for(let j=0;j<4;j++){cols.push(v.reduce((a,b,i)=>a|(b<<i),0));v=F.map(x=>v[x]);}
      const D=rank(cols,4), sig=o.map((_,x)=>cols.slice(0,D).reduce((s,c,i)=>s|(((c>>x)&1)<<i),0)),K=new Set(sig).size;
      assert(D<=K&&K<=2**D,"rank/quotient bounds");
      for(let x=0;x<4;x++)for(let y=0;y<4;y++){
        assert((sig[x]!==sig[y])===distinctFuture(F,o,x,y),"distinguishability");
        out.quotient_pair_checks++;
        if(sig[x]===sig[y]){assert(sig[F[x]]===sig[F[y]],"closure");out.closure_checks++;}
      }
      out.systems++;
    }
  }
  for(let code=0;code<4;code++)for(let om=0;om<4;om++){
    const F=makeF(code,2),o=[om&1,(om>>1)&1];
    for(let H=0;H<=3;H++){
      let truth=o.slice();
      for(let t=1;t<=H;t++)truth.push(truth[2*(t-1)+F[0]],truth[2*(t-1)+F[1]]);
      let exactCount=0;
      for(let m=0;m<2**(2*(H+1));m++){
        const C=(x,t)=>(m>>(2*t+x))&1;
        let exact=true;
        for(let x=0;x<2;x++){
          if(C(x,0)!==o[x])exact=false;
          for(let t=1;t<=H;t++)if(C(x,t)!==C(F[x],t-1))exact=false;
        }
        assert(exact===truth.every((v,i)=>v===((m>>i)&1)),"exact table");
        exactCount+=Number(exact);out.exact_table_checks++;out.certificate_tables++;
        for(let b=0;b<2;b++){
          let valid=true;
          for(let x=0;x<2;x++){
            if(C(x,0)&&o[x]!==b)valid=false;
            for(let t=1;t<=H;t++)if(C(x,t)&&!C(F[x],t-1))valid=false;
          }
          for(let x=0;x<2;x++){
            if(valid&&C(x,H)){assert(truth[2*H+x]===b,"false certificate");out.accepted_roots++;}
            out.polarity_checks++;
          }
        }
      }
      assert(exactCount===1,"unique exact table");
      for(let b=0;b<2;b++)for(let x=0;x<2;x++) {
        const C=(s,t)=>Number(truth[2*t+s]===b);
        assert(!C(x,H)||truth[2*H+x]===b,"complete polarity");
        for(let s=0;s<2;s++)for(let t=1;t<=H;t++)assert(!C(s,t)||C(F[s],t-1),"complete propagation");
      }
    }
  }
  return out;
}
console.log(JSON.stringify(checker()));
