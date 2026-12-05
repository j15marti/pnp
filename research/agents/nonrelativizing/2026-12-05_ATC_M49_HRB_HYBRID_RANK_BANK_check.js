/* M49-HRB: finite semantic checks, not asymptotic benchmarks. Run with node. */
function check(){
  let seed=19307,rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
  const pc=x=>{let a=0;while(x){a++;x&=x-1}return a};
  const parity=x=>pc(x)&1;
  const rank=(z,n)=>{let rows=Array.from({length:n},(_,i)=>{let r=0;for(let j=0;j<n;j++)r|=((z>>(j*n+i))&1)<<j;return r});let k=0;for(let j=0;j<n;j++){let l=rows.findIndex((r,i)=>i>=k&&(r&(1<<j)));if(l<0)continue;[rows[k],rows[l]]=[rows[l],rows[k]];for(let i=0;i<n;i++)if(i!==k&&(rows[i]&(1<<j)))rows[i]^=rows[k];k++}return k};
  const mul=(a,b,n)=>{let p=0,poly=({2:7,3:11,4:19})[n];while(b){if(b&1)p^=a;b>>=1;a<<=1;if(a&(1<<n))a^=poly}return p};
  const code=(n,k)=>Array.from({length:2**(n*k)},(_,a)=>{let z=0;for(let j=0;j<n;j++){let x=1<<j,y=0;for(let i=0;i<k;i++){y^=mul((a>>(n*i))&((1<<n)-1),x,n);x=mul(x,x,n)}z|=y<<(j*n)}return z});
  const R=(n,k,b)=>n*Math.min(k,Math.max(0,2*b-(n-k)));
  const binom=(m,q)=>{let v=1;for(let i=1;i<=q;i++)v=v*(m-i+1)/i;return v};
  const assert=(v,m)=>{if(!v)throw Error(m)};
  let counts={rankCode:0,rankBalls:0,optimalMixed:0,variablePolicies:0,tailEvents:0,penalty:0,counterexample:0};
  for(let n of [2,3,4])for(let k=1;k<=n;k++){
    if(n===4&&k>2)continue;
    const C=code(n,k),set=new Set(C);
    assert(set.size===C.length,"code injection");
    for(let x of C.slice(1)){assert(rank(x,n)>=n-k+1,"code distance");counts.rankCode++}
    for(let b=0;b<=n;b++){assert(R(n,k,b)<=2*k*b,"penalty envelope");counts.penalty++}
    if(n<=3)for(let b=0;2*b<n-k+1;b++){
      let seen=new Set(),ball=Array.from({length:2**(n*n)},(_,i)=>i).filter(z=>rank(z,n)<=b);
      for(let c of C)for(let a of ball){assert(!seen.has(a^c),"rank ball overlap");seen.add(a^c);counts.rankBalls++}
    }
  }
  // Optimal signed correlation (abort is permitted). Every extra query partitions
  // the current fiber; repeated observations have no benefit for this objective.
  for(let trial=0;trial<72;trial++){
    const n=trial<48?2:3,N=n*n,k=n===2?1+rand(2):1, C=code(n,k);
    const F=Array.from({length:2**N},(_,i)=>i).filter(()=>rand(101)<(n===2?60:5));
    if(!F.length)continue;
    const M=2+rand(3),w=1+rand(2),bank=Array.from({length:M},()=>Array.from({length:2**N},()=>rand(2**w)));
    const probes=Array.from({length:2**N-1},(_,i)=>i+1).filter(a=>rank(a,n)===1);
    const b=n===2?0:trial%2,q=trial%3;
    let sum=0;
    for(let c of C){
      const memo=new Map();
      function opt(f,b,q){
        const key=f.join(",")+"/"+b+"/"+q;if(memo.has(key))return memo.get(key);
        let v=Math.abs(f.reduce((a,z)=>a+(parity(c&z)?-1:1),0));
        if(v===f.length){memo.set(key,v);return v}
        function split(fn,bb,qq){let parts=new Map();for(let z of f){let x=fn(z);if(!parts.has(x))parts.set(x,[]);parts.get(x).push(z)}if(parts.size<=1)return;let s=0;for(let sub of parts.values())s+=opt(sub,bb,qq);v=Math.max(v,s)}
        if(b)for(let a of probes)split(z=>parity(a&z),b-1,q);
        if(q)for(let a of bank)split(z=>a[z],b,q-1);
        memo.set(key,v);return v;
      }
      sum+=opt(F,b,q);
    }
    const h=N-Math.log2(F.length),d=n*k,qq=Math.min(q,M);
    assert(sum/(C.length*F.length)<=binom(M,qq)*2**((w*qq+h-d)/2)+1e-9,"fixed mixed cap");
    counts.optimalMixed++;
  }
  // Actual deterministic adaptive trees, tested on every source in a fiber and
  // every code challenge. Bank responses, rank replies and stops can interleave.
  for(let trial=0;trial<160;trial++){
    const n=trial<100?2:3,N=n*n,k=1+rand(n),C=code(n,k),M=3,w=1,coef=w+2*Math.log2(M);
    const F=Array.from({length:2**N},(_,i)=>i).filter(()=>rand(101)<(n===2?75:15));if(!F.length)continue;
    const bank=Array.from({length:M},()=>Array.from({length:2**N},()=>rand(101)%2));
    const rankOne=Array.from({length:2**N-1},(_,i)=>i+1).filter(a=>rank(a,n)===1);
    let stats=[];
    for(let c of C){
      function tree(depth){
        let t=depth===0?0:rand(4);
        if(t===0)return {answer:rand(2)};
        if(t===1){let j=rand(M);return {j,children:[tree(depth-1),tree(depth-1)]}}
        let a=rankOne[rand(rankOne.length)];
        return {a,children:[tree(depth-1),tree(depth-1)]}
      }
      let root=tree(4);
      for(let z of F){
        let cur=root,B=0,S=new Set;
        while(cur.answer===undefined){
          if(cur.j!==undefined){S.add(cur.j);cur=cur.children[bank[cur.j][z]]}
          else{B++;cur=cur.children[parity(cur.a&z)]}
        }
        stats.push({B,Q:S.size,err:+(cur.answer!==parity(c&z))});
      }
    }
    let h=N-Math.log2(F.length),D=n*k,e=stats.reduce((a,x)=>a+x.err,0)/stats.length;
    let mean=stats.reduce((a,x)=>a+R(n,k,x.B)+coef*x.Q,0)/stats.length;
    assert(h+mean>=D*(1-2*e)-2*Math.log2(k+1)-2/Math.LN2-1e-9,"expected mixed");
    counts.variablePolicies++;
    for(let b=0;b<n/2;b++)for(let q=0;q<=M;q++){
      if(2*b>=n-k+1)continue;
      let signed=stats.filter(x=>x.B<=b&&x.Q<=q).reduce((a,x)=>a+1-2*x.err,0)/stats.length;
      assert(signed<=binom(M,q)*2**((w*q+h-D)/2)+1e-9,"signed abort mixed");
      counts.tailEvents++;
    }
  }
  for(let n=2;n<=128;n++)for(let k=1;k<=n;k++){
    let levels=new Set();for(let b=0;2*b<n;b++){let r=R(n,k,b);levels.add(r);assert(n*Math.min(k,n-2*b)===n*k-r,"subcode penalty");assert(r<=2*k*b,"envelope");counts.penalty++}
    assert(levels.size<=k+1,"number of groups");
  }
  // Fixed target I_3, bank stores parity of I_3+E_11. Neither
  // single bank bit nor single rank-one parity gives I_3; together exact.
  let n=3,c=(1<<0)|(1<<4)|(1<<8),a=1,d=c^a;
  assert(rank(c,n)===3&&rank(a,n)===1&&d!==c&&d!==0,"control ranks");
  for(let z=0;z<512;z++){assert((parity(d&z)^parity(a&z))===parity(c&z),"hybrid escape");counts.counterexample++}
  return counts;
}
console.log(JSON.stringify(check(),null,2));
