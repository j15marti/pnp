"use strict";
function check(){
  const assert=(x,msg)=>{if(!x)throw Error(msg)};
  let tables=0,markers=0,subsetTests=0,validInvariants=0,rankChecks=0,clauseTests=0;
  const results=[];
  function build(m, f){
    const d=1<<m, done=2*d, bad=3*d;
    const next=x=>x===d-1?done:x+1;
    const T=Array.from({length:4*d},(_,s)=>{
      const x=s%d, mode=Math.floor(s/d);
      return mode===0?(f(x)?d+x:next(x)):mode===1?(f(x)?next(x):bad):mode===2?done:bad;
    });
    return {d,done,bad,T};
  }
  function orbit(T,s){let a=new Set();while(!a.has(s)){a.add(s);s=T[s]}return a}
  for(let m=1;m<=3;m++){
    const d=1<<m;
    for(let tt=0;tt<(1<<d);tt++){
      tables++;
      const f=x=>(tt>>x)&1;
      const {T,done,bad}=build(m,f);
      const reach=orbit(T,0);
      const safe=T.map((_,s)=>!orbit(T,s).has(bad));
      assert(!reach.has(bad)&&reach.has(done),"root");
      for(let x=0;x<d;x++){markers++;assert(reach.has(d+x)===!!f(x)&&safe[d+x]===!!f(x),"marker sandwich")}
      const rank=T.map((_,s)=>{
        if(!safe[s])return 0;
        let r=0;while(s!==done){s=T[s];r++;assert(r<T.length,"termination")}return r;
      });
      for(let s=0;s<T.length;s++)if(safe[s]){rankChecks++;assert(safe[T[s]]&&(s===done||rank[T[s]]<rank[s]),"rank")}
      if(m<=2)for(let bits=0;bits<(1<<T.length);bits++){
        subsetTests++;
        const has=s=>!!((bits>>>s)&1);
        if(!has(0)||has(bad)||T.some((t,s)=>has(s)&&!has(t)))continue;
        validInvariants++;
        for(let x=0;x<d;x++)assert(has(d+x)===!!f(x),"all invariants marker");
      }
    }
  }
  for(let m=1;m<=8;m++){
    const d=1<<m;
    const parity=x=>{let p=0;while(x){p^=x&1;x>>=1}return p};
    const even=new Set();
    let implicates=0;
    for(let code=0;code<3**m;code++){
      clauseTests++;
      let t=code,mask=0,val=0;
      for(let i=0;i<m;i++){let digit=t%3;t=Math.floor(t/3);if(digit){mask|=1<<i;if(digit===2)val|=1<<i}}
      let falsified=[];for(let x=0;x<d;x++)if((x&mask)===val)falsified.push(x);
      if(falsified.some(parity))continue;
      implicates++;assert(falsified.length===1,"parity clause singleton");even.add(falsified[0]);
    }
    assert(even.size===d/2&&implicates===d/2,"exact clause bound");
    results.push({m,clauses:implicates});
  }
  return {tables,markers,subsetTests,validInvariants,rankChecks,clauseTests,results};
}
console.log(JSON.stringify(check(),null,2));
