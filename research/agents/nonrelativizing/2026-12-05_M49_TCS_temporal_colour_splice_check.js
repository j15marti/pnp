// M49-TCS finite controls; no asymptotic RAM benchmark.
const check = function check(){
  let seed=0x4721f9ac;
  const rnd=n=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n};
  const stats={projectionChecks:0,spliceChecks:0,gameChecks:0,uniqueStrategyChecks:0,varianceChecks:0,colouringControls:0,cutBudgetChecks:0,recurrenceChecks:0};
  const assert=(b,key)=>{if(!b)throw Error("failure "+key);stats[key]++};
  const pop=x=>{let k=0;while(x){x&=x-1;k++}return k};
  function field(w,poly){
    const Q=1<<w;
    const mul=(a,b)=>{let c=0;while(b){if(b&1)c^=a;b>>=1;a<<=1;if(a&Q)a^=poly}return c};
    const inv=a=>{if(!a)throw Error("zero inv");let z=1,k=Q-2;while(k){if(k&1)z=mul(z,a);a=mul(a,a);k>>=1}return z};
    return {Q,mul,inv};
  }
  function family(M,r,w,poly){
    const {Q,mul,inv}=field(w,poly),u=M-r;
    const A=Array.from({length:r},(_,i)=>Array.from({length:u},(_,j)=>inv((u+i)^j)));
    const transform=U=>A.map(row=>row.reduce((s,x,j)=>s^mul(x,U[j]),0));
    const encode=U=>[...U,...transform(U)];
    const member=X=>transform(X.slice(0,u)).every((v,i)=>v===X[u+i]);
    const allWords=len=>Array.from({length:Q**len},(_,v)=>Array.from({length:len},(_,i)=>Math.floor(v/Q**i)%Q));
    const code=allWords(u).map(encode);
    for(let mask=0;mask<1<<M;mask++)if(pop(mask)===u){
      const s=new Set(code.map(x=>x.filter((_,j)=>(mask>>j)&1).join(",")));
      assert(s.size===code.length,"projectionChecks");
    }
    // Splicing of any two codewords sharing outside A,B: if hybrid is a member it must equal both.
    for(let a=1;a<1<<M;a++)if(pop(a)===r){
      for(let b=1;b<1<<M;b++)if(!(a&b)&&pop(b)===r){
        const outside=((1<<M)-1)^(a|b);
        const buckets=new Map();
        for(const x of code){const key=x.filter((_,j)=>(outside>>j)&1).join(",");if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(x)}
        for(const bucket of buckets.values()){
          // For larger toy code test a bounded number per bucket, not exhaustive.
          let tests=bucket.length<=8?bucket.length**2:64;
          for(let t=0;t<tests;t++){
            const x=bucket[bucket.length<=8?Math.floor(t/bucket.length):rnd(bucket.length)];
            const y=bucket[bucket.length<=8?t%bucket.length:rnd(bucket.length)];
            const z=x.map((v,j)=>((b>>j)&1)?y[j]:v);
            assert(member(z)===x.every((v,j)=>v===y[j]),"spliceChecks");
          }
        }
      }
    }
    const samples=Q**M<=5000?allWords(M):Array.from({length:1000},()=>Array.from({length:M},()=>rnd(Q)));
    // Include member cases explicitly.
    samples.push(...code.slice(0,Math.min(200,code.length)));
    for(const X of samples){
      const W=transform(X.slice(0,u));let win=false;
      for(let i=0;i<r;i++)for(let j=0;j<w;j++)for(let d=0;d<2;d++){
        const a=(W[i]>>j)&1,v=(X[u+i]>>j)&1;
        const R0=d!==v,R1=d===a;
        if(R0&&R1)win=true;
        if(member(X)){
          assert(R0!==R1 && (d===0?(v===0?!R0:!R1):true),"uniqueStrategyChecks");
        }
      }
      assert(win===!member(X),"gameChecks");
    }
  }
  family(4,1,3,0b1011);
  family(4,2,3,0b1011);
  // Exact variance tests for small arbitrary read schedules and block partitions.
  for(let trial=0;trial<400;trial++){
    const M=4+rnd(9),k=1+rnd(3),b=1+rnd(4),seq=Array.from({length:M},(_,i)=>i);
    while(seq.length<k*M)seq.push(rnd(M));
    for(let i=seq.length-1;i>0;i--){const j=rnd(i+1);[seq[i],seq[j]]=[seq[j],seq[i]]}
    const sets=Array.from({length:M},()=>new Set()),occ=Array(M).fill(0);
    seq.forEach((v,i)=>{sets[v].add(Math.floor(i/b));occ[v]++});
    const low=sets.filter((s,i)=>occ[i]<=2*k);
    const pr=low.map(s=>2**(-s.size)),mean=pr.reduce((a,b)=>a+b,0);
    let variance=0;
    for(let i=0;i<low.length;i++)for(let j=0;j<low.length;j++){
      const union=new Set([...low[i],...low[j]]);
      variance+=2**(-union.size)-pr[i]*pr[j];
    }
    assert(mean+1e-9>=M/2**(2*k+1)&&variance>=-1e-9&&variance<=2*k*b*mean+1e-9,"varianceChecks");
  }
  // Test the guaranteed regime at small but nontrivial sizes, constructing a coloring.
  for(let k=1;k<=3;k++)for(let trial=0;trial<8;trial++){
    const M=k*2**(2*k+8),mu=M/2**(2*k+1),b=Math.floor(mu/(64*k)),r=Math.floor(mu/2);
    const seq=Array.from({length:M},(_,i)=>i);while(seq.length<k*M)seq.push(rnd(M));
    for(let i=seq.length-1;i>0;i--){const j=rnd(i+1);[seq[i],seq[j]]=[seq[j],seq[i]]}
    let good=false;
    for(let attempt=0;attempt<40&&!good;attempt++){
      const colour=Array.from({length:Math.ceil(seq.length/b)},()=>1+rnd(2));
      const mask=new Uint8Array(M),occ=new Uint8Array(M);
      seq.forEach((v,i)=>{mask[v]|=colour[Math.floor(i/b)];if(occ[v]<255)occ[v]++});
      let A=0,B=0;for(let i=0;i<M;i++)if(occ[i]<=2*k){if(mask[i]===1)A++;if(mask[i]===2)B++}
      good=A>=r&&B>=r;
    }
    assert(good,"colouringControls");
  }
  for(let n=1;n<=7;n++){
    const M=2*n,all=Array.from({length:1<<M},(_,x)=>x).filter(x=>pop(x)===n);
    for(let i=0;i<M;i++)for(let j=i+1;j<M;j++){
      const sep=all.filter(x=>((x>>i)&1)!==((x>>j)&1)).length;
      assert(sep*(M-1)===all.length*n,"cutBudgetChecks");
    }
  }
  for(const p of [1,1.3,2,3,10,100,10000])for(const s of [0,.2,.5,1,4,100]){
    const J=Math.ceil(Math.log2(Math.max(1,Math.max(0,p-1.2)/.003,2*s)));
    let t=p,u=s;for(let j=0;j<J;j++){t=Math.max(1.2,.6+t/2);u=Math.max(.5,u/2)}
    assert(t<=1.203000000001&&u<=.500000000001,"recurrenceChecks");
  }
  return stats;
};
console.log(JSON.stringify(check(), null, 2));
