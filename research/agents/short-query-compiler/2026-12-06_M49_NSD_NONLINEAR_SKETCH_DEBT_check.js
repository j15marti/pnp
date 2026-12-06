/* M49-NSD finite controls; not a proof of asymptotic bounds. */
const result = (function check(){
  let counts={period:0,rankGap:0,refuter:0,sparse:0,offset:0};
  const ok=(v,k)=>{if(!v)throw Error("failed "+k);counts[k]++};
  function dot(a,b){let c=a&b,p=0;while(c){p^=1;c&=c-1}return p}
  function basis(vs){let b=[];for(let x of vs){for(const y of b)x=Math.min(x,x^y);if(x){b.push(x);b.sort((a,b)=>b-a)}}return b}
  function rank(v){return basis(v).length}
  function span(v){let a=[0];for(const x of basis(v))a=a.concat(a.map(y=>x^y));return a}
  function periods(f){let n=f.length,a=[];for(let v=0;v<n;v++)if(f.every((z,x)=>z===f[x^v]))a.push(v);return a}
  function weight(x){let w=0;while(x){x&=x-1;w++}return w}
  for(let mask=0;mask<256;mask++){
    let f=Array.from({length:8},(_,i)=>(mask>>i)&1),P=periods(f);
    let support=[];
    for(let a=0;a<8;a++){let sum=f.reduce((s,v,x)=>s+(v?-1:1)*(dot(a,x)?-1:1),0);if(sum) support.push(a)}
    ok(rank(support)===3-rank(P),"period");
    for(let u of P)for(let v of P)ok(P.includes(u^v),"period");
    let n=3,m=2,N=1<<(n+m),G=Array.from({length:N},(_,x)=>f[x&7]&&((x>>n)===3)?1:0),P2=periods(G);
    ok(5-rank(P2)===(mask?m+3-rank(P):0),"rankGap");
    if(mask){
      let w=f.indexOf(1),x=w|(3<<n);
      for(let a=0;a<N;a++){
        let z=a>>n,delta=(z&1)===0?1:(z&2)===0?2:3;
        let y=x^(delta<<n);
        ok(dot(a,x)===dot(a,y)&&G[x]===1&&G[y]===0,"refuter");
      }
    }else ok(G.every(x=>x===0),"rankGap");
  }
  let seed=123456789;function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
  for(let t=0;t<5000;t++){
    let n=8,H=span(Array.from({length:1+rnd(4)},()=>rnd(256))),V=span(Array.from({length:rnd(4)},()=>rnd(256))),d=Math.min(...H.filter(x=>x).map(weight));
    if(!isFinite(d))continue;
    let J=rnd(256),b=rnd(3),r=rank(V);
    if(weight(J)+(r+1)*b>=d)continue;
    let L=H.filter(h=>V.some(v=>weight((h^v)&(255^J))<=b));
    ok(rank(L)<=r,"sparse");
  }
  // Every offset partition covers all macro starts once per partition as a debt charge,
  // and each noninitial checkpoint is the start of exactly one block across all offsets.
  for(let K=1;K<=60;K++)for(let m=1;m<=30;m++){
    let starts=Array(K).fill(0),cover=Array(K).fill(0);
    for(let o=0;o<m;o++){
      let bs=[];if(o>0)bs.push([0,Math.min(o,K)]);for(let j=o;j<K;j+=m)bs.push([j,Math.min(j+m,K)]);
      for(let [l,r] of bs){starts[l]++;for(let j=l;j<r;j++)cover[j]++}
    }
    ok(starts[0]===m&&starts.slice(1).every(x=>x===1)&&cover.every(x=>x===m),"offset");
    let k=1+rnd(100),S=1+rnd(20),s=Array.from({length:K},(_,j)=>j?rnd(S+1):0),delta=Array.from({length:K},(_,j)=>j?rnd(2*m+1):0),lambda=Math.max(1,k/m);
    // Numerical charge bound when good block progress <= s_l + debt, bad progress <= k.
    for(let o=0;o<m;o++){
      let bs=[];if(o>0)bs.push([0,Math.min(o,K)]);for(let j=o;j<K;j+=m)bs.push([j,Math.min(j+m,K)]);
      for(let [l,r] of bs){let D=delta.slice(l,r).reduce((a,b)=>a+b,0),progress=D<=m?Math.min(k,s[l]+D):k;ok(progress<=s[l]+lambda*D+1e-9,"offset")}
    }
  }
  return counts;
})();
console.log(JSON.stringify(result));
