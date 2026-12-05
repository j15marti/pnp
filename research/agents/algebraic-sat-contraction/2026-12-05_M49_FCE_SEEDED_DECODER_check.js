// Finite half-integral witnesses and pairwise-independent priority decoder controls.
function seedCheck(){
 const pop=x=>{let a=0;for(;x;x&=x-1)a++;return a};
 const prime=n=>{for(let q=n;;q++){let ok=true;for(let d=2;d*d<=q;d++)if(q%d===0){ok=false;break}if(ok)return q;}};
 let checks={classes:0,seedOrders:0,pointCoordinateBounds:0,pointDecodes:0};
 const assert=x=>{if(!x)throw Error("seed control failed "+JSON.stringify(checks))};
 for(let r=1;r<=4;r++){
  const n=1<<r;
  const weights=Array.from({length:3**r},(_,a)=>{let w=[];for(let i=0;i<r;i++){w.push(a%3);a=Math.floor(a/3)}return {w,sum:w.reduce((a,b)=>a+b,0)}}).sort((a,b)=>a.sum-b.sum);
  for(let sign=0;sign<2;sign++){
   const P=Array.from({length:n},(_,i)=>i).filter(x=>pop(x)%2===sign);
   for(let bits=1;bits<(1<<P.length);bits++){
    const C=P.filter((_,i)=>(bits>>i)&1);let maxW=0;
    for(let y=0;y<n;y++)if(pop(y)%2!==sign){
      const wt=weights.find(({w})=>C.every(x=>w.reduce((s,v,i)=>s+(((x^y)>>i)&1)*v,0)>=2));
      assert(wt);maxW=Math.max(maxW,wt.sum);
    }
    const q=prime(Math.max(r+1,2*maxW));
    const orders=[];
    for(let a=0;a<q;a++)for(let b=0;b<q;b++){
      orders.push(Array.from({length:r},(_,i)=>i).sort((i,j)=>((a*i+b)%q)-((a*j+b)%q)||i-j));
    }
    checks.seedOrders+=orders.length;
    for(const x of C){
      const cnt=Array(r).fill(0);let best=-1,order=null,bestPayload=null;
      for(const ord of orders){
        let cand=C,forced=0;const payload=[];
        for(const i of ord){
          const bit=(x>>i)&1;
          const opp=cand.some(z=>((z>>i)&1)!==bit);
          if(opp)payload.push(bit);else{forced++;cnt[i]++;}
          cand=cand.filter(z=>((z>>i)&1)===bit);
        }
        assert(cand.length===1&&cand[0]===x);
        if(forced>best){best=forced;order=ord;bestPayload=payload;}
      }
      for(const c of cnt){assert(c*4*maxW>=q*q);checks.pointCoordinateBounds++;}
      assert(best*4*maxW>=r);
      let cand=C,position=0,z=0;
      for(const i of order){
        const zero=cand.some(v=>((v>>i)&1)===0),one=cand.some(v=>((v>>i)&1)===1);
        const bit=zero&&one?bestPayload[position++]:one?1:0;
        z|=bit<<i;cand=cand.filter(v=>((v>>i)&1)===bit);
      }
      assert(z===x&&position===bestPayload.length&&bestPayload.length===r-best);
      checks.pointDecodes++;
    }
    checks.classes++;
   }
  }
 }
 return checks;
}
console.log(JSON.stringify(seedCheck()));
