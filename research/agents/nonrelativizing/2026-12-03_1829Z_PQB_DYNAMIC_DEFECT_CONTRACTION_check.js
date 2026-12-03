// PQB-DDC-1 independent exhaustive set/period/hull checker. Node.js; no dependencies.
function main(){
  const log2=x=>Math.log2(x);
  const pop=x=>{let c=0;for(;x;x&=x-1)c++;return c;};
  let cases=0,defectChecks=0,periodChecks=0,affineChecks=0,polarityChecks=0,walshChecks=0;
  const assert=(b,s)=>{if(!b)throw Error(s);};
  for(let r=1;r<=3;r++){
    const K=1<<r, full=(1<<K)-1;
    const vals=M=>Array.from({length:K},(_,i)=>i).filter(i=>(M>>i)&1);
    const shift=(M,a)=>{let out=0;for(const x of vals(M))out|=1<<(x^a);return out;};
    const hull=M=>{
      const v=vals(M);if(!v.length)return 0;
      let S=1;for(const x of v)S|=shift(S,x^v[0]);
      return shift(S,v[0]);
    };
    const per=M=>{let P=0;for(let a=0;a<K;a++)if(shift(M,a)===M)P|=1<<a;return P;};
    const T=Array.from({length:full+1},(_,M)=>{
      const h=hull(M),p=per(M);
      return {h,p,d:M?log2(pop(h))-log2(pop(p)):0};
    });
    for(let W=0;W<=full;W++){
      const t=T[W],u=T[full^W];
      assert(t.p===u.p,"complement period");
      if(W&&W!==full&&t.h!==full){assert(t.d<=u.d,"proper hull polarity");polarityChecks++;}
      const freq=[];for(let a=0;a<K;a++){let z=0;for(const x of vals(W))z+=pop(a&x)%2?-1:1;if(z)freq.push(a);}
      for(let v=0;v<K;v++){assert(freq.every(a=>pop(a&v)%2===0)===!!((t.p>>v)&1),"Walsh period");walshChecks++;}
      if(!W)continue;
      for(let A=1;A<=full;A++){
        const a0=vals(A)[0],w0=vals(W)[0], G=shift(A,a0),U=shift(t.h,w0);
        let E=0,F=full,J=0;
        for(const a of vals(A)){E|=shift(W,a);F&=shift(W,a);}
        for(const g of vals(hull(G)))J|=shift(U,g);
        const e=log2(pop(J))-log2(pop(U));
        assert(T[E].h===shift(J,a0^w0),"existential hull");affineChecks++;
        assert(T[E].d===t.d+e-(log2(pop(T[E].p))-log2(pop(t.p))),"existential defect identity");
        assert(!F||T[F].d<=t.d,"universal defect");defectChecks+=2;
        assert((T[E].p&t.p)===t.p&&(T[E].p&T[A].p)===T[A].p,"sum period");
        assert((T[F].p&t.p)===t.p&&(T[F].p&T[A].p)===T[A].p,"erosion period");periodChecks+=2;
        if((G&U)!==G)assert(!F,"universal outside hull");
        cases++;
      }
    }
  }
  return {cases,defectChecks,periodChecks,affineChecks,polarityChecks,walshChecks,discrepancies:0};
}
console.log(JSON.stringify(main()));
