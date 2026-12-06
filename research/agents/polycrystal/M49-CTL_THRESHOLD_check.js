'use strict';
function thresholdChecker(){
  let parity=x=>{let p=0;while(x){p^=1;x&=x-1;}return p;};
  function trial(m,n,maxc){
    let D=2*m+n-1,N=1<<D, Q=x=>{let a=x&((1<<m)-1),b=x>>>m,z=0;for(let i=0;i<n;i++)z|=parity(a&(b>>>i))<<i;return z;};
    let zz=Array.from({length:N},(_,x)=>Q(x)),level=[{F:Array.from({length:N},(_,x)=>x),rows:[]}],ans=[];
    for(let c=0;c<=maxc;c++){
      let bad=0,ex=null;for(let o of level){let set=new Set(o.F.map(x=>zz[x]));if(set.size<(1<<n)){bad++;if(!ex)ex={constraints:o.rows,missing:Array.from({length:1<<n},(_,i)=>i).filter(z=>!set.has(z))};}}
      ans.push({c,flats:level.length,bad,ex});if(bad||c===maxc)break;
      let next=new Map();for(let o of level)for(let a=1;a<N;a++){let p=[[],[]];for(let x of o.F)p[parity(a&x)].push(x);if(!p[0].length||!p[1].length)continue;for(let b=0;b<2;b++){let key=p[b].join(",");if(!next.has(key))next.set(key,{F:p[b],rows:[...o.rows,[a,b]]});}}level=[...next.values()];
    }
    return {m,n,ans};
  }
  let out=[trial(2,2,2),trial(3,2,2),trial(2,3,2)];
  if(out[0].ans[1].bad!==0||out[0].ans[2].bad!==229||out[1].ans[2].bad!==0||out[2].ans[1].bad!==7)throw Error("unexpected threshold");
  // Explicit missing z=010 on v1=v2 in m=2,n=3.
  for(let u=0;u<4;u++)for(let v=0;v<16;v++)if(((v>>>1)&1)===((v>>>2)&1)){
    let q=parity(u&v)|(parity(u&(v>>>1))<<1)|(parity(u&(v>>>2))<<2);
    if(q===2)throw Error("missing output found");
  }
  return out;
}
console.log(JSON.stringify(thresholdChecker(),null,2));
