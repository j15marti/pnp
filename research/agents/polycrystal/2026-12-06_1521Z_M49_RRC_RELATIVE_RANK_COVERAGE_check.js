'use strict';
function check() {
  const pop=x=>{let t=0;for(;x;x&=x-1)t++;return t};
  const rank=rows=>{let p=new Map();for(let x of rows){while(x){let i=x.toString(2).length-1;if(p.has(i))x^=p.get(i);else{p.set(i,x);break}}}return p.size};
  let games=0, rankChecks=0, coverageChecks=0, robustChecks=0, coefficientChecks=0, transcriptChecks=0;
  const assert=(b,msg)=>{if(!b)throw Error(msg)};
  for(let m=1;m<=2;m++)for(let d=0;d<=3;d++){
    let k=d+1,n=m+k,full=(1<<k)-1;
    let mons=Array.from({length:1<<n},(_,i)=>i).filter(i=>pop(i)<=d);
    let rows=Array.from({length:1<<n},(_,x)=>mons.reduce((r,a,j)=>r|(((x&a)===a?1n:0n)<<BigInt(j)),0n));
    let basis=Array.from({length:1<<n},(_,i)=>i).filter(i=>pop(i)<=d);
    assert(rank(basis.map(x=>rows[x]))===mons.length,"basis");rankChecks++;
    if(mons.length<=12)for(let c=1;c<(1<<mons.length);c++){
      assert(basis.some(x=>{let v=rows[x]&BigInt(c),p=0;while(v){v&=v-1n;p^=1}return p===1}),"counterstrategy");
      coefficientChecks++;
    }
    for(let mat=0;mat<(1<<(2*(1<<m)));mat++){
      let image=new Set(), missing=[];
      const R=(a,b)=>(mat>>(2*a+b))&1;
      for(let a=0;a<(1<<m);a++)for(let b=0;b<2;b++)for(let u=0;u<=full;u++)
        image.add((a<<k)|((u===full&&R(a,b))?0:u));
      let qbf=false;
      for(let a=0;a<(1<<m);a++){
        let win=R(a,0)&&R(a,1);if(win)qbf=true;
        let y=(a<<k)|full;
        assert(!image.has(y)===Boolean(win),"QBF hole");coverageChecks++;
      }
      for(let y=0;y<(1<<n);y++)if(!image.has(y))missing.push(y);
      assert((missing.length>0)===qbf,"root");
      assert(basis.every(y=>image.has(y)),"low-weight basis retained");
      assert(rank([...image].map(x=>rows[x]))===mons.length,"full feature rank");rankChecks++;
      for(let e=0;e<=2;e++)for(let y of missing){
        // Repetition code distance is (e+1) times latent Hamming distance.
        assert([...image].every(z=>(e+1)*pop(y^z)>e),"robust hole");robustChecks++;
      }
      games++;
    }
  }
  for(let n=1;n<=8;n++)for(let s=0;s<=n;s++)for(let b=0;b<=n;b++){
    const reachable=new Set();for(let x=0;x<(1<<s);x++)for(let y=0;y<(1<<b);y++)reachable.add(((x<<b)|y)&((1<<n)-1));
    assert((reachable.size===1<<n)===(s+b>=n),"transcript counting");transcriptChecks++;
  }
  return {games,rankChecks,coverageChecks,robustChecks,coefficientChecks,transcriptChecks};
}
console.log(JSON.stringify(check(),null,2));
