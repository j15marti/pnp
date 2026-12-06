"use strict";
function checker(){
  let seed=0x5e8d13a7;
  function rng(n){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n}
  const pc=x=>{let s=0;while(x){x&=x-1;s++}return s}, par=x=>pc(x)&1;
  function choose(n,k){if(k<0||k>n)return 0;let z=1;for(let i=1;i<=k;i++)z=z*(n-i+1)/i;return Math.round(z)}
  const vol=(n,t)=>Array.from({length:Math.min(n,t)+1},(_,i)=>choose(n,i)).reduce((a,b)=>a+b,0);
  const h=p=>p<=0||p>=1?0:-p*Math.log2(p)-(1-p)*Math.log2(1-p);
  const geom=m=>m===0?0:(1+m)*Math.log2(1+m)-m*Math.log2(m);
  function ent(xs){const m=new Map;for(let x of xs)m.set(x,(m.get(x)||0)+1);return [...m.values()].reduce((a,v)=>a-v/xs.length*Math.log2(v/xs.length),0)}
  function assert(x,msg){if(!x)throw Error(msg)}
  function basis(K){let a=Array.from({length:K},(_,i)=>1<<i);for(let t=0;t<10*K;t++){let i=rng(K),j=rng(K);if(i!==j)a[i]^=a[j]}return a}
  function invert(rows,y){for(let u=0;u<1<<rows.length;u++)if(rows.every((z,i)=>par(z&u)===((y>>i)&1)))return u;throw Error("not invertible")}
  let configs=0,replays=0,tail=0,entropy=0, positiveChecks=0;
  for(let k=1;k<=3;k++)for(let J=1;J<=3;J++){
    let K=J*k;if(K>7)continue;let d=1<<k,N=1<<K;
    for(let trial=0;trial<20;trial++){
      let s=rng(K+1),q=rng(Math.min(J*d,10)+1),rows=basis(K), salts=Array.from({length:K},()=>rng(65536));
      const bank=Array.from({length:N},()=>rng(1<<s)); // arbitrary nonlinear cache
      function simulate(cache,read){
        let y=0,requests=0;
        for(let t=0;t<K;t++){
          let z=rows[t],v=(cache*104729+z*331+salts[t])>>>0;
          let found=Array(J).fill(-1),seen=Array.from({length:J},()=>new Set());
          let budget=trial%2?q:(q? (v%(q+1)):0);
          for(let step=0;step<budget;step++){
            let j=(v+step)%J,i=((v>>>5)+step*3)%d;
            if(found[j]>=0){j=(j+1)%J}
            let b=read(j,i);requests++;seen[j].add(i);
            if(b)found[j]=i;
            v=(Math.imul(v^((b+1)*12345),1664525)+1013904223)>>>0;
          }
          let pred=0;
          for(let j=0;j<J;j++){
            let u=found[j];if(u<0){let options=Array.from({length:d},(_,i)=>i).filter(i=>!seen[j].has(i));u=options.length?options[(v+j)%options.length]:0}
            pred^=par(u&((z>>(j*k))&(d-1)));
          }
          y|=pred<<t;
        }
        return {y,requests}
      }
      let hist=Array(K+1).fill(0),gapsByJ=Array.from({length:J},()=>[]),allErrors=[],sumQ=0,codeSet=new Set;
      for(let u=0;u<N;u++){
        function makeReader(replay,positions){
          let known=Array(J).fill(-1),neg=Array.from({length:J},()=>new Set()),counter=0,ones=[],last=0;
          function read(j,i){
            if(known[j]>=0)return +(known[j]===i);
            if(neg[j].has(i))return 0;
            counter++;
            let b=replay?+positions.includes(counter):+(((u>>(j*k))&(d-1))===i);
            if(b){known[j]=i;ones.push(counter)}else neg[j].add(i);
            return b;
          }
          return {read,stats:()=>({counter,ones})}
        }
        const r=makeReader(false,[]),a=simulate(bank[u],r.read),stats=r.stats();
        let truth=rows.reduce((acc,z,t)=>acc|(par(z&u)<<t),0),e=truth^a.y;
        let code=JSON.stringify([bank[u],stats.ones,e]);assert(!codeSet.has(code),"injectivity");codeSet.add(code);
        const r2=makeReader(true,stats.ones),b=simulate(bank[u],r2.read);
        assert(b.y===a.y && JSON.stringify(r2.stats())===JSON.stringify(stats),"replay");
        assert(invert(rows,b.y^e)===u,"decode");
        assert(stats.ones.length<=J&&stats.counter<=K*q&&stats.counter<=a.requests,"sparse cap");
        positiveChecks++;replays++;sumQ+=stats.counter;hist[pc(e)]++;allErrors.push(e);
        let last=0;for(let j=0;j<J;j++){let g=j<stats.ones.length?stats.ones[j]-last:0;gapsByJ[j].push(g);if(g)last=stats.ones[j]}
      }
      let cumulative=0;for(let t=0;t<=K;t++){cumulative+=hist[t];assert(cumulative<=Math.pow(2,s)*vol(K*q,J)*vol(K,t)+1e-8,"tail");tail++}
      const meanF=hist.reduce((a,b,i)=>a+b*i,0)/N,meanQ=sumQ/N;
      const Hcache=ent(bank),Hgap=gapsByJ.reduce((a,b)=>a+ent(b),0),Herr=ent(allErrors);
      assert(Hcache+Hgap+Herr+1e-9>=K,"entropy replay");
      assert(J*geom(meanQ/J)+1e-9>=Hgap,"geometric gap entropy");
      assert(K*h(meanF/K)+1e-9>=Herr,"error entropy");
      assert(s+J*geom(meanQ/J)+K*h(meanF/K)+1e-9>=K,"mean bound");entropy+=4;configs++;
    }
  }
  let fiberChecks=0, partitions=0, table=[];
  function stats(mask,d,q){
    let m=pc(mask),err=0,worst=0,squares=0;
    for(let z=1;z<d;z++){
      let a=0,b=0;for(let u=0;u<d;u++)if(mask>>u&1){if(par(u&z))b++;else a++}
      let t=Math.min(a,b);err+=Math.max(0,t-q);worst=Math.max(worst,t);squares+=(a-b)**2;
    }
    assert(squares===m*(d-m),"Parseval");fiberChecks++;
    assert(worst>=Math.ceil((m-Math.sqrt(m*(d-m)/(d-1)))/2-1e-9),"balance");
    return [err,worst]
  }
  for(let k=1;k<=4;k++){
    let d=1<<k,full=(1<<d)-1;
    for(let s=0;s<=Math.min(k,2);s++){
      let c=1<<s;if(d===16&&c>2)continue;
      let pre=Array.from({length:d/2+1},(_,q)=>Array.from({length:full+1},(_,m)=>m?stats(m,d,q):[0,0]));
      let best=Array(d/2+1).fill(Infinity),w=Infinity,witness=null, parts=Array(c).fill(0);
      function dfs(i,used){
        if(i===d){partitions++;let ww=Math.max(...parts.map(m=>pre[0][m][1]));if(ww<w){w=ww;witness=parts.slice()}
          for(let q=0;q<=d/2;q++){let e=parts.reduce((a,m)=>a+pre[q][m][0],0);best[q]=Math.min(best[q],e)}
          return}
        for(let p=0;p<Math.min(c,used+1);p++){parts[p]|=1<<i;dfs(i+1,Math.max(used,p+1));parts[p]^=1<<i}
      }dfs(0,0);
      let linear=Array.from({length:c},(_,i)=>Array.from({length:d},(_,u)=>u).filter(u=>u%(c)===i).reduce((a,u)=>a|(1<<u),0));
      let lin=linear.reduce((a,m)=>a+pre[0][m][0],0);
      table.push({k,s,optimal_worst:w,linear_worst:Math.floor(d/(2*c)),best_zero_probe_error_numerator:best[0],linear_zero_probe_error_numerator:lin,denominator:d*(d-1),witness});
    }
  }
  // Independent exact decision tree on subsets for every small fiber and parity mask.
  let dpChecks=0;
  for(let d of [2,4,8])for(let z=1;z<d;z++){
    const memo=new Map;
    function opt(mask,q){
      const key=mask+":"+q;if(memo.has(key))return memo.get(key);
      let n0=0,n1=0;for(let i=0;i<d;i++)if(mask>>i&1){if(par(i&z))n1++;else n0++}
      let ans=Math.min(n0,n1);
      if(q&&ans)for(let i=0;i<d;i++)if(mask>>i&1)ans=Math.min(ans,opt(mask^(1<<i),q-1));
      memo.set(key,ans);return ans
    }
    for(let mask=1;mask<1<<d;mask++)for(let q=0;q<=d/2;q++){
      let n1=0;for(let i=0;i<d;i++)if(mask>>i&1)n1+=par(i&z);
      assert(opt(mask,q)===Math.max(0,Math.min(n1,pc(mask)-n1)-q),"one block DP");dpChecks++
    }
  }
  assert(table.some(r=>r.k===2&&r.s===1&&r.best_zero_probe_error_numerator===3&&r.linear_zero_probe_error_numerator===4),"nonlinear counterexample");
  return {configs,replays,tail,entropy,positiveChecks,fiberChecks,partitions,dpChecks,table};
}
console.log(JSON.stringify(checker(),null,2));
