// M49-FST exact finite checks. Run: node this-file.js
const main = function main(){
  const start=Date.now();
  let seed=0x491305;
  const rng=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0};
  const pop=x=>{let n=0;while(x){x&=x-1n;n++}return n};
  const wt=x=>{let n=0;while(x){x&=x-1;n++}return n};
  const choose=(n,k)=>{let a=1;for(let j=1;j<=k;j++)a=a*(n-j+1)/j;return Math.round(a)};
  const vol=(n,q)=>Array.from({length:q+1},(_,j)=>choose(n,j)).reduce((a,b)=>a+b,0);
  const assert=(x,msg)=>{if(!x)throw Error(msg)};
  const metrics={cells:0,cdf_checks:0,query_trees:0,dp_nodes:0,split_trials:0,affine_cells:0,affine_checks:0,expected_cut_checks:0,adaptive_offline_cells:0,adaptive_offline_paths:0,growth_queries:0,growth:[],hostile:[]};
  function testCell(n,F,affine=false,offset=0){
    const N=1<<n, full=(1n<<BigInt(N))-1n, sz=pop(F);
    const coord=Array.from({length:n},(_,i)=>{let v=0n;for(let x=0;x<N;x++)if(x&(1<<i))v|=1n<<BigInt(x);return v});
    let totals=Array(n+1).fill(0), minCost=0;
    for(let z=0;z<N;z++){
      let ones=0n;
      for(let x=0;x<N;x++)if(wt(x&z)%2)ones|=1n<<BigInt(x);
      let memo=new Map();
      const best=(A,q)=>{
        const key=A.toString()+':'+q;
        if(memo.has(key))return memo.get(key);
        metrics.dp_nodes++;
        let out=0;
        if((A&ones)===0n||(A&(full^ones))===0n)out=pop(A);
        else if(q>0){
          for(const b of coord){
            let B=A&b,C=A&(full^b);
            if(!B||!C)continue;
            metrics.split_trials++;
            out=Math.max(out,best(B,q-1)+best(C,q-1));
          }
        }
        memo.set(key,out);return out;
      };
      let leader=n;
      if(affine){
        for(let e=0;e<N;e++){
          let ok=true;
          for(let x=0;x<N;x++)if((F&(1n<<BigInt(x)))&&wt((x^offset)&(z^e))%2){ok=false;break}
          if(ok)leader=Math.min(leader,wt(e));
        }
      }
      for(let q=0;q<=n;q++){
        const good=best(F,q);totals[q]+=good;
        if(affine){metrics.affine_checks++;assert(good===(q>=leader?sz:0),'affine leader discrepancy')}
      }
      metrics.query_trees++;
    }
    for(let q=0;q<=n;q++){metrics.cdf_checks++;assert(totals[q]<=N*Math.min(sz,vol(n,q)),'frame CDF discrepancy')}
    // Even the separately optimized CDF envelope must obey the expectation bound.
    let lower=0;
    for(let q=0;q<n;q++)lower+=(1-totals[q]/(N*sz))*Math.log2(vol(n,q+1)/vol(n,q));
    assert(lower+1e-10>=Math.log2(sz)-Math.LOG2E,'mean volume discrepancy');
    metrics.expected_cut_checks++;
    metrics.cells++;if(affine)metrics.affine_cells++;
    return {size:sz,lower};
  }
  for(let n=1;n<=3;n++){
    for(let F=1n;F<(1n<<BigInt(1<<n));F++)testCell(n,F);
  }
  for(let n=4;n<=6;n++){
    for(let t=0;t<35;t++){
      let F=0n;
      for(let x=0;x<(1<<n);x++)if((rng()%100)<(15+20*(t%4)))F|=1n<<BigInt(x);
      if(!F)F=1n;
      testCell(n,F);
    }
  }
  for(let n=2;n<=6;n++){
    for(let t=0;t<20;t++){
      let off=rng()%(1<<n), C=new Set([0]);
      for(let j=0;j<t%(n+1);j++){let a=rng()%(1<<n);for(let x of [...C])C.add(x^a)}
      let F=0n;for(let x of C)F|=1n<<BigInt(x^off);
      testCell(n,F,true,off);
    }
  }
  // Adaptive preprocessing: read bit 0, then bit 1 or 2, retain XOR of the two.
  // Actual observed index set is charged in the entropy identity, not a free input to the algorithm.
  for(let n=3;n<=8;n++){
    let cells=new Map(),obs=0,unseen=0;
    for(let x=0;x<(1<<n);x++){
      let a=x&1,j=a?2:1,b=(x>>j)&1,key=j+':'+(a^b);
      cells.set(key,(cells.get(key)||0n)|(1n<<BigInt(a+2*b)));
      for(let z=0;z<(1<<n);z++){unseen+=wt(z&~(1|(1<<j)));obs+=wt(z&(1|(1<<j)));metrics.adaptive_offline_paths++}
    }
    for(let F of cells.values()){testCell(2,F);metrics.adaptive_offline_cells++}
    assert(unseen===((1<<n)**2)*(n-2)/2,'unseen compulsory parity count');
    assert(obs===((1<<n)**2),'observed count');
  }
  // Hamming-kernel blocks: store a basis of ker(H) parities; syndrome identifies at most one raw read.
  for(let n of [10,30,100,300])for(let B of [1,2,5]){
    const blocks=[];let p=0,s=0,expected=0,preXor=0;
    const X=Array.from({length:n},()=>rng()&1);
    for(let b=0;b<B;b++){
      let l=Math.floor(n/B)+(b<n%B?1:0),h=Math.floor(Math.log2(l+1)),D=(1<<h)-1;
      let cols=Array.from({length:l},(_,i)=>i<D?i+1:0);
      let piv=Array.from({length:h},(_,j)=>(1<<j)-1),pv=new Set(piv),summary=[];
      for(let i=0;i<l;i++)if(!pv.has(i)){
        let v=X[p+i];for(let j=0;j<h;j++)if(cols[i]&(1<<j)){v^=X[p+piv[j]];preXor++}
        summary.push([i,v]);s++;
      }
      blocks.push({p,l,h,cols,summary});expected+=1-1/(1<<h);p+=l;
    }
    let probes=0,maskScans=0,outputXor=0;
    for(let t=0;t<200;t++){
      let z=Array.from({length:n},()=>rng()&1),got=0,ref=0;
      for(let i=0;i<n;i++)ref^=z[i]&X[i];
      for(let b of blocks){
        let syn=0;for(let i=0;i<b.l;i++){maskScans++;if(z[b.p+i])syn^=b.cols[i]}
        if(syn){got^=X[b.p+syn-1];probes++;outputXor++}
        for(let [i,v] of b.summary)if(z[b.p+i]^(syn===i+1&&syn!==0?1:0)){got^=v;outputXor++}
      }
      assert(got===ref,'Hamming kernel decoder');metrics.growth_queries++;
    }
    metrics.growth.push({n,blocks:B,stored:s,offline_distinct_reads:n,preXor,mean_probes:probes/200,expected,maskScans,outputXor});
  }
  // Access-model falsifiers: challenge known before preprocessing, or a derived parity oracle.
  metrics.hostile.push({case:'query known early',n:300,summary_bits:1,raw_online:0});
  metrics.hostile.push({case:'free derived parity reply',n:300,summary_bits:0,raw_online:0,derived_replies:1});
  metrics.elapsed_ms=Date.now()-start;return metrics;
};
console.log(JSON.stringify(main(), null, 2));
