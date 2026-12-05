"use strict";
function check(){
  const assert=(x,m)=>{if(!x)throw Error(m)};
  const parity=x=>{let p=0;while(x){p^=1;x&=x-1}return p};
  const bit=x=>x&-x;
  const f=(a,y,z)=>1^parity((a^y)&z[y]);
  const counts={image:0,pair:0,lateWitness:0,nonadaptive:0,degree:0};
  for(let r=1;r<=3;r++){
    const M=1<<r;
    for(let v=1;v<(1<<M);v++){
      const a=Math.log2(bit(v)), z=Array(M).fill(0);
      for(let y=0;y<M;y++)if(!(v>>y&1))z[y]=bit(a^y);
      let out=0;for(let y=0;y<M;y++)out|=f(a,y,z)<<y;
      assert(out===v,"image");counts.image++;
    }
    for(let a=0;a<M;a++)for(let b=a+1;b<M;b++){
      const z=Array(M);
      for(let y=0;y<M;y++){
        z[y]=Array.from({length:M},(_,i)=>i).find(w=>parity((a^y)&w)===(a===y?0:1)&&parity((b^y)&w)===(b===y?0:1));
        assert(z[y]!==undefined,"pair existence");
        assert(f(a,y,z)===(a===y?1:0)&&f(b,y,z)===(b===y?1:0),"pair");
        counts.pair++;
      }
    }
    for(const p of [2,3,5,7]){
      // Möbius inversion of function that is 1 only at zero, on M flags.
      const c=Array(1<<M).fill(0);c[0]=1;
      for(let j=0;j<M;j++)for(let u=0;u<c.length;u++)if(u>>j&1)c[u]=(c[u]-c[u^(1<<j)]+p)%p;
      assert(c[c.length-1]!==0,"degree");counts.degree++;
    }
  }
  for(let r=1;r<=4;r++)for(let s=0;s<=r;s++){
    const M=1<<r,d=r-s,mask=(1<<d)-1;
    // canonical snapshot fixes the high s coordinates to zero. Extend hard affine cover globally.
    const g=(a,i)=>i<d?(a>>i&1):(1^parity(a&mask));
    const index=Array.from({length:M},(_,y)=>Array.from({length:d+1},(_,i)=>i).find(i=>g(y,i)));
    const z=index.map(i=>i<d?1<<i:mask);
    for(let a=0;a<M;a++)for(let y=0;y<M;y++){
      assert(f(a,y,z)===g(a,index[y]),"late cover");counts.lateWitness++;
    }
    // Enumerate every subset of nonzero parity masks on d free coordinates.
    // For each, test whether every answer class has a common valid row.
    let best=Infinity;
    for(let set=0;set<(1<<((1<<d)-1));set++){
      let masks=[];for(let w=1;w<(1<<d);w++)if(set>>(w-1)&1)masks.push(w);
      if(masks.length>=best)continue;
      let classes=new Map();
      for(let a=0;a<(1<<d);a++){
        let reply=0;for(let j=0;j<masks.length;j++)reply|=parity(a&masks[j])<<j;
        let good=0;for(let i=0;i<=d;i++)good|=g(a,i)<<i;
        classes.set(reply,(classes.get(reply)??((1<<(d+1))-1))&good);
      }
      if([...classes.values()].every(x=>x!==0))best=masks.length;
      counts.nonadaptive++;
    }
    assert(best===d,"nonadaptive optimum");
  }
  return counts;
}
console.log(JSON.stringify(check(),null,2));
