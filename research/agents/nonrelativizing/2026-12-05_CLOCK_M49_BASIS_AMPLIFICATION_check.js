// Run with node. Throws on any discrepancy.
console.log((function checker(){
  let rankChecks=0, cacheChecks=0, exactBuckets=0, corrChecks=0, gameChecks=0, boundChecks=0;
  function ok(b){if(!b)throw Error("assertion failed")}
  function mul(a,b,d,poly){let v=0;while(b){if(b&1)v^=a;b>>=1;a<<=1;if(a&(1<<d))a^=poly;}return v}
  function mat(c,d,p){let v=0n;for(let j=0;j<d;j++){let col=mul(c,1<<j,d,p);for(let i=0;i<d;i++)if(col>>i&1)v|=1n<<BigInt(i*d+j)}return v}
  function parity(x){let v=0;while(x){v^=1;x&=x-1n}return v}
  function rank(a,d){let rows=Array.from({length:d},(_,i)=>Number((a>>BigInt(i*d))&((1n<<BigInt(d))-1n)));let r=0;for(let j=0;j<d;j++){let k=r;while(k<d&&!(rows[k]>>j&1))k++;if(k===d)continue;[rows[k],rows[r]]=[rows[r],rows[k]];for(let i=r+1;i<d;i++)if(rows[i]>>j&1)rows[i]^=rows[r];r++}return r}
  function choose(n,k){let v=1;for(let i=1;i<=k;i++)v=v*(n-i+1)/i;return v}
  let seed=51061;function rnd(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed}
  const polys={3:11,4:19,5:37,6:67,7:131,8:283};
  for(let d=3;d<=8;d++){
    let p=polys[d], all=(1<<d)-1, inv=1;while(mul(inv,all,d,p)!==1)inv++;
    let basis=Array.from({length:d},(_,i)=>mat(mul(inv,1<<i,d,p),d,p));
    let id=0n;for(let i=0;i<d;i++)id|=1n<<BigInt(i*d+i);
    ok(basis.reduce((a,b)=>a^b,0n)===id);
    for(let a=1;a<=all;a++){let M=0n;for(let i=0;i<d;i++)if(a>>i&1)M^=basis[i];ok(rank(M,d)===d);rankChecks++}
    let l=Math.floor((d-1)/2), B=Array.from({length:l+1},(_,i)=>choose(d,i)).reduce((a,b)=>a+b,0);
    ok(Math.ceil(Math.log2(B))===d-1);boundChecks++;
    let residual=basis.map((a,i)=>a^(1n<<BigInt(i*d+i)));
    let samples=d<=4?2**(d*d):2000;
    const buckets=new Map();
    for(let z=0;z<samples;z++){let X=d<=4?BigInt(z):(BigInt(rnd())<<32n|BigInt(rnd()))&((1n<<BigInt(d*d))-1n);
      let c=0;for(let i=0;i<d-1;i++)c|=parity(X&residual[i])<<i;
      for(let i=0;i<d;i++){
        let a=i<d-1?c>>i&1:parity(BigInt(c));
        let y=parity(X&basis[i]);ok((a^Number(X>>BigInt(i*d+i)&1n))===y);cacheChecks++;
        if(d===3){let root=false;for(let j=0;j<d;j++){let allB=true;for(let b=0;b<2;b++){allB&&=!!(y||(b!==parity(X&basis[j])))}root||=allB}ok(root===!!y);gameChecks++;}
      }
      if(d<=4)buckets.set(c,(buckets.get(c)||0)+1);
    }
    if(d<=4){ok(buckets.size===2**(d-1));for(const count of buckets.values()){ok(count*B<=2**(d*d));exactBuckets++}}
  }
  // d=3, arbitrary nonlinear buckets; best one-raw-bit continuation for each basis query.
  let d=3,p=11,inv=1;while(mul(inv,7,d,p)!==1)inv++;let basis=Array.from({length:d},(_,i)=>mat(mul(inv,1<<i,d,p),d,p));
  for(let trial=0;trial<160;trial++){
    let s=trial%5, groups=Array.from({length:1<<s},()=>[]);
    for(let X=0;X<512;X++)groups[(rnd()>>>16)%groups.length].push(X);
    let total=512; // empty-subset correlation, plus 3 singleton correlations
    for(let A of groups){
      if(!A.length)continue;
      let perfect=true;
      for(let U of basis){let best=0;
        for(let j=0;j<9;j++){let c=[0,0];for(let X of A)c[X>>j&1]+=parity(BigInt(X)&U)?-1:1;best=Math.max(best,Math.abs(c[0])+Math.abs(c[1]));}
        total+=best;if(best!==A.length)perfect=false;
      }
      if(perfect){ok(A.length*4<=512);exactBuckets++}
    }
    ok(total/(512*4)<=Math.min(1,Math.sqrt(2**s/4))+1e-12);corrChecks++;
  }
  return {rankChecks,cacheChecks,exactBuckets,corrChecks,gameChecks,boundChecks};
})());
