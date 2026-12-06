"use strict";
function checker(){
  let seed=0x394ba813;
  function rng(n){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n}
  function pc(x){let c=0;while(x){x&=x-1;c++}return c}
  const par=x=>pc(x)&1;
  function choose(n,k){if(k<0||k>n)return 0;let z=1;for(let i=1;i<=k;i++)z=z*(n-i+1)/i;return Math.round(z)}
  function vol(n,t){let z=0;for(let i=0;i<=Math.min(n,t);i++)z+=choose(n,i);return z}
  function assert(x,msg){if(!x)throw Error(msg)}
  function rank(xs,K){let basis=Array(K).fill(0),r=0;for(let x of xs)for(let i=K-1;i>=0;i--)if(x>>i&1){if(basis[i])x^=basis[i];else{basis[i]=x;r++;break}}return r}
  function image(rows,u){return rows.reduce((a,z,i)=>a|(par(z&u)<<i),0)}
  let centers=0,rankChecks=0,codeControls=0,exactBadControls=0;
  for(let K=2;K<=5;K++)for(let trial=0;trial<16;trial++){
    let m=7+rng(6),t=rng(Math.floor(m/2)+1),rows=Array.from({length:m},()=>rng(1<<K));
    let words=Array.from({length:1<<K},(_,u)=>image(rows,u));
    for(let y=0;y<1<<m;y++){
      let list=Array.from({length:1<<K},(_,u)=>u).filter(u=>pc(words[u]^y)<=t);
      let r=rank(list,K);assert(list.length<=1<<r,"rank/list");
      for(let a=1;a<=K;a++){assert(!(list.length>1<<(a-1))||r>=a,"independent witness");rankChecks++}
      centers++;
    }
    codeControls++;
  }
  // Exact enumeration of random linear encoders, zero-radius rank-event controls.
  for(let m=2;m<=8;m++){
    let count=0,K=2,total=1<<(K*m);
    for(let bits=0;bits<total;bits++){
      let rows=Array.from({length:m},(_,i)=>(bits>>(2*i))&3);
      // a zero-radius list containing two independent inputs exists iff kernel dimension >=2
      // (both nonzero independent may also have same nonzero image: rank 1 gives a coset of size 2)
      // therefore evaluate rank of all nonempty cosets directly.
      let groups=new Map;for(let u=0;u<4;u++){let y=image(rows,u);if(!groups.has(y))groups.set(y,[]);groups.get(y).push(u)}
      if([...groups.values()].some(xs=>rank(xs,2)>=2))count++;
    }
    assert(count<=Math.pow(2,m+K*2)*Math.pow(1/Math.pow(2,m),2)*total+1e-8,"union bound");
    exactBadControls++;
  }
  // Exact pairwise-independent subset-sum masks.
  let pairControls=0;
  for(let K=1;K<=3;K++){
    let N=1<<K;
    for(let a=1;a<4;a++)for(let b=a+1;b<4;b++){
      let counts=Array(N*N).fill(0);
      for(let x=0;x<N;x++)for(let y=0;y<N;y++){
        let u=(a&1?x:0)^(a&2?y:0),v=(b&1?x:0)^(b&2?y:0);counts[u*N+v]++;
      }
      assert(counts.every(c=>c===1),"pairwise uniform");pairControls+=N*N;
    }
  }
  // Executed sparse replay of list decoding and polynomial-time Goldreich-Levin-style recovery.
  let listReplays=0,listSuccess=0,glReplays=0,glSuccess=0,rawQueries=0,glCalls=0,glAdviceBits=0;
  const k=2,J=2,K=4,d=1<<k,N=1<<K,q=J*(d-1);
  function service(u,z,read,errMask){let out=0;for(let j=0;j<J;j++){
      let label=d-1;for(let i=0;i<d-1;i++)if(read(j,i)){label=i;break}
      out^=par(label&((z>>(j*k))&(d-1)));
    }return out^((errMask>>z)&1)
  }
  function reader(u,replay,positions){
    let known=Array(J).fill(-1),counter=0,ones=[];
    return {read:(j,i)=>{if(known[j]>=0)return +(known[j]===i);counter++;
       let b=replay?+positions.has(counter):+(((u>>(j*k))&(d-1))===i);
       if(b){known[j]=i;ones.push(counter)}return b},stats:()=>({counter,ones})}
  }
  for(let trial=0;trial<24;trial++){
    let m=12,rows=Array.from({length:m},()=>rng(N)),errMask=1<<rng(N);
    if(trial%2)errMask|=1<<rng(N);
    let R=2, maxList=0,words=Array.from({length:N},(_,u)=>image(rows,u));
    for(let y=0;y<1<<m;y++)maxList=Math.max(maxList,words.filter(w=>pc(w^y)<=R).length);
    let codes=new Set;
    for(let u=0;u<N;u++){
      let r=reader(u,false,new Set),y=0;for(let i=0;i<m;i++)y|=service(u,rows[i],r.read,errMask)<<i;
      let stat=r.stats(),list=Array.from({length:N},(_,u)=>u).filter(u=>pc(words[u]^y)<=R),idx=list.indexOf(u);
      if(idx<0)continue;
      let code=JSON.stringify([stat.ones,idx]);assert(!codes.has(code),"list replay injective");codes.add(code);
      let a=reader(0,true,new Set(stat.ones)),y2=0;for(let i=0;i<m;i++)y2|=service(0,rows[i],a.read,errMask)<<i;
      let l2=Array.from({length:N},(_,v)=>v).filter(v=>pc(words[v]^y2)<=R);
      assert(y2===y&&l2[idx]===u,"list decoder");
      assert(stat.ones.length<=J&&stat.counter<=m*q,"list sparse");listSuccess++;
    }
    assert(codes.size<=vol(m*q,J)*maxList,"list count");listReplays+=N;
  }
  for(let trial=0;trial<8;trial++){
    let ell=9,groups=5,M=(1<<ell)-1;
    let shifts=Array.from({length:groups},()=>Array.from({length:ell},()=>rng(N)));
    let sumsets=shifts.map(rs=>Array.from({length:M},(_,j)=>rs.reduce((a,r,i)=>a^(((j+1)>>i&1)?r:0),0)));
    // Up to four erroneous masks out of 16; first trial is exact.
    let errMask=0;for(let i=0;i<(trial?4:0);i++)errMask|=1<<rng(N);
    for(let u=0;u<N;u++){
      const advice=shifts.map(rs=>rs.reduce((a,z,i)=>a|(par(z&u)<<i),0));
      function run(read){
        let out=0;for(let i=0;i<K;i++){
          let correctGroups=0;for(let g=0;g<groups;g++){
            let ones=0;for(let t=0;t<M;t++)ones+=service(0,sumsets[g][t]^(1<<i),read,errMask)^par(advice[g]&(t+1));
            if(ones>M/2)correctGroups++;
          }
          if(correctGroups>groups/2)out|=1<<i;
        }return out
      }
      let a=reader(u,false,new Set),x=run(a.read),stat=a.stats();
      let b=reader(0,true,new Set(stat.ones)),x2=run(b.read);
      assert(x===x2&&JSON.stringify(stat)===JSON.stringify(b.stats()),"GL replay");
      if(trial===0)assert(x===u,"exact GL");
      assert(stat.ones.length<=J&&stat.counter<=K*groups*M*q,"GL sparse");
      rawQueries+=stat.counter;glCalls+=K*groups*M;glAdviceBits+=ell*groups;glReplays++;
      if(x===u)glSuccess++;
    }
  }
  return {codeControls,centers,rankChecks,exactBadControls,pairControls,listReplays,listSuccess,glReplays,glSuccess,rawQueries,glCalls,glAdviceBits};
}
console.log(JSON.stringify(checker(),null,2));
