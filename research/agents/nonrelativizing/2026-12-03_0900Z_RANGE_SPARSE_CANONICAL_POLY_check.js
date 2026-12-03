function checkPolynomial(){
  const out={fieldSeeds:0,interpolation:0,controllers:0,transcripts:0,partial:0,goodFibers:0};
  const assert=x=>{if(!x)throw Error("check failed")};
  function choose(n,k){let c=1;for(let i=1;i<=k;i++)c=c*(n-i+1)/i;return Math.round(c)}
  for(const [M,mod] of [[4,7],[8,11]]){
    function mul(a,b){let c=0;while(b){if(b&1)c^=a;b>>=1;a<<=1;if(a&M)a^=mod}return c}
    for(let t=1;t<=3;t++){
      const K=M, count=M**t, tables=[];
      for(let id=0;id<count;id++){
        const coeff=Array.from({length:t},(_,j)=>Math.floor(id/M**j)%M);
        const p=Array.from({length:K},(_,x)=>coeff.reduceRight((v,c)=>mul(v,x)^c,0));
        tables.push(p);out.fieldSeeds++;
      }
      function comb(n,k,start=0,prefix=[]){if(k===0)return [prefix];let a=[];for(let i=start;i<=n-k;i++)a.push(...comb(n,k-1,i+1,[...prefix,i]));return a}
      for(let c=1;c<=t;c++)for(const positions of comb(K,c)){
        const hist=new Map();for(const p of tables){let key=positions.map(j=>p[j]).join(",");hist.set(key,(hist.get(key)||0)+1)}
        assert(hist.size===M**c && [...hist.values()].every(v=>v===M**(t-c)));out.interpolation++;
      }
      // Example good condition: no monochromatic support of size t for one chosen support,
      // tested only where t >= 2. It is not a circuit hardness experiment.
      const good=t>=2?tables.map(p=>new Set(p.slice(0,t).map(v=>v&1)).size===2):tables.map(()=>true);
      assert(good.filter(Boolean).length>=count/2);
      for(let q=0;q<=t*(M-1);q++)for(let policy=0;policy<4;policy++){
        const leaves=new Map(), partial=Array(t+1).fill(0), goodPartial=Array(t+1).fill(0);
        for(let id=0;id<count;id++){
          let viable=Array.from({length:count},(_,i)=>i),hash=policy+1,history="",hits=new Set(),asked=new Set();
          for(let step=0;step<q && viable.length>1 && hits.size<t;step++){
            let opts=[];for(let j=0;j<K;j++)if(!hits.has(j))for(let x=0;x<M;x++)if(!asked.has(j*M+x))opts.push([j,x]);
            if(!opts.length)break;
            const [j,x]=opts[hash%opts.length];asked.add(j*M+x);
            const yes=tables[id][j]===x;history+=yes?"1":"0";
            if(yes)hits.add(j);
            viable=viable.filter(i=>(tables[i][j]===x)===yes);
            hash=(hash*33+7*j+x+13*Number(yes)+1)>>>0;
          }
          assert(hits.size<=t && viable.includes(id));
          if(hits.size===t)assert(viable.length===1);
          const key=history.padEnd(q,"0"), pred=tables[viable[0]];
          if(leaves.has(key))assert(leaves.get(key).join(",")===pred.join(","));else leaves.set(key,pred);
          const correct=pred.filter((x,j)=>x===tables[id][j]).length;
          for(let c=1;c<=t;c++){partial[c]+=Number(correct>=c);goodPartial[c]+=Number(good[id]&&correct>=c)}
          out.transcripts++;
        }
        const bound=Array.from({length:Math.min(t,q)+1},(_,i)=>choose(q,i)).reduce((a,b)=>a+b,0);
        assert(leaves.size<=bound);out.controllers++;
        for(let c=1;c<=t;c++){
          const cap=leaves.size*choose(K,c)*M**(t-c);
          assert(partial[c]<=cap && goodPartial[c]<=cap);out.partial++;
        }
        // Full table recovery is equivalent to recovery of its t coefficients.
        assert(partial[t]<=leaves.size*choose(K,t)); // loose generic c-of-K bound
        out.goodFibers++;
      }
    }
  }
  return out
}
console.log(JSON.stringify(checkPolynomial()));
