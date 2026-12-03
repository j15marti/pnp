"use strict";
function check(){
  const assert=(b)=>{if(!b)throw Error("assertion failure")};
  const counts={tables:0,dyadicSchedules:0,markerChecks:0,irregularSchedules:0,irregularClosure:0,coarseClosure:0,cnfProjections:0,cnfAssignmentChecks:0};
  const SCAN=0,MARK=1,BAD=2,INVALID=3;
  const bit=(f,x)=>(f>>>x)&1;
  for(let m=1;m<=3;m++)for(let f=0;f<2**(2**m);f++){
    counts.tables++;
    for(let r=3;r<=4;r++){
      const W=2**r,H=2**m*W,L=W/4,U=3*W/4;
      function step(t,q){
        if(q===BAD||q===INVALID)return BAD;
        const x=Math.floor(t/W),p=t%W,b=bit(f,x);
        if(p===L-1)return b?MARK:SCAN;
        if(p>=L&&p<U){
          if(q===MARK&&!b)return BAD;
          return p===U-1?SCAN:q;
        }
        return SCAN;
      }
      function advance(a,b,q){for(let t=a;t<b;t++)q=step(t,q);return q;}
      const actual=[SCAN];for(let t=0;t<H;t++)actual.push(step(t,actual[t]));
      assert(actual[H]===SCAN);
      for(let d=0;d<r;d++){
        counts.dyadicSchedules++;
        const D=2**d,p=d===r-1?W/2:L;
        assert(p%D===0);
        for(let x=0;x<2**m;x++){
          const t=x*W+p;
          const reached=actual[t]===MARK, safe=advance(t,H,MARK)!==BAD;
          assert(reached===!!bit(f,x)&&safe===!!bit(f,x));
          counts.markerChecks+=2;
        }
      }
      for(let t=0;t<H;t+=W){
        assert(advance(t,t+W,SCAN)===SCAN);
        counts.coarseClosure++;
      }
      const times=[];
      for(let t=0;t<H;t++){
        const x=Math.floor(t/W),p=t%W;
        if(p<L||p>=U||p%2===bit(f,x))times.push(t);
      }
      times.push(H);counts.irregularSchedules++;
      const invariant=(t,q)=>q===SCAN||(q===MARK&&t%2===1);
      assert(invariant(0,SCAN)&&!invariant(H,BAD));
      for(let j=0;j+1<times.length;j++){
        const a=times[j],b=times[j+1];
        assert(b-a<=2);
        for(let q=0;q<4;q++)if(invariant(a,q)){
          assert(invariant(b,advance(a,b,q)));
          counts.irregularClosure++;
        }
      }
    }
  }
  // Standard block-parity CNF with s existential running-parity bits.
  for(let m=1;m<=8;m++)for(let s=0;s<m;s++){
    const blocks=s+1,clauses=[];
    let prev=-1;
    for(let b=0;b<blocks;b++){
      const lo=Math.floor(b*m/blocks),hi=Math.floor((b+1)*m/blocks);
      const ids=Array.from({length:hi-lo},(_,i)=>lo+i);
      if(prev>=0)ids.push(prev);
      if(b<s)ids.push(m+b);
      const target=b===s?1:0;
      for(let z=0;z<2**ids.length;z++){
        let par=0;for(let i=0;i<ids.length;i++)par^=(z>>i)&1;
        if(par===target)continue;
        clauses.push(ids.map((id,i)=>((z>>i)&1)?-(id+1):id+1));
      }
      prev=m+b;
    }
    for(let x=0;x<2**m;x++){
      let yes=false;
      for(let y=0;y<2**s;y++){
        const z=x+(y<<m);
        const sat=clauses.every(c=>c.some(l=>!!((z>>(Math.abs(l)-1))&1)===(l>0)));
        counts.cnfAssignmentChecks++;yes||=sat;
      }
      let parity=0;for(let i=0;i<m;i++)parity^=(x>>i)&1;
      assert(yes===!!parity);counts.cnfProjections++;
    }
  }
  return counts;
}
console.log(JSON.stringify(check(), null, 2));
