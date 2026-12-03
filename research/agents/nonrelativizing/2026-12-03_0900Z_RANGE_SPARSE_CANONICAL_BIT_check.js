function checkBit(){
  let cases=0,controls=0;
  const assert=x=>{if(!x)throw Error("check failed")};
  for(const [M,mod] of [[4,7],[8,11]]){
    function mul(a,b){let c=0;while(b){if(b&1)c^=a;b>>=1;a<<=1;if(a&M)a^=mod}return c}
    for(let t=2;t<=3;t++){
      const S=M**t,P=[];
      for(let id=0;id<S;id++){
        const coeff=Array.from({length:t},(_,j)=>Math.floor(id/M**j)%M);
        const p=Array.from({length:M},(_,x)=>coeff.reduceRight((v,c)=>mul(v,x)^c,0));
        if(new Set(p.slice(0,t).map(x=>x&1)).size>1)P.push(p);
      }
      for(let target=0;target<M;target++){
        assert(P.filter(p=>p[target]&1).length*2===P.length);controls++;
        for(let q=0;q<=M;q++)for(let policy=0;policy<8;policy++){
          let correct=0,hits=0;
          for(const p of P){
            let hash=policy+1,hit=false,guess=0;
            for(let i=0;i<q;i++){
              const j=hash%M,x=(hash>>>5)%M;
              if(p[j]===x){hit=true;guess=x&1;break}
              hash=(33*hash+11*i+5)>>>0;
            }
            if(!hit)guess=(hash>>>3)&1;
            correct+=Number(guess===(p[target]&1));hits+=Number(hit);cases++;
          }
          assert(hits*M<=q*S && 2*correct<=P.length+2*hits);controls++;
        }
      }
    }
  }
  return {cases,controls}
}
console.log(JSON.stringify(checkBit()));
