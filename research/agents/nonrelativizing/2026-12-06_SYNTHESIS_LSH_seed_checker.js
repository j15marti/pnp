// M49-LSH finite controls; run with node. Not a formal asymptotic proof.
function check() {
  function mul(a,b,n,poly) {
    let z=0;
    for(let i=0;i<n;i++){if(b&1)z^=a;b>>=1;a<<=1;if(a&(1<<n))a^=poly;}
    return z;
  }
  function evalPoly(co,x,n,poly){let v=0;for(let i=co.length-1;i>=0;i--)v=mul(v,x,n,poly)^co[i];return v;}
  function pop(x){let c=0;for(;x;x&=x-1)c++;return c;}
  function subsets(n,k){const out=[];for(let m=0;m<(1<<n);m++)if(pop(m)===k){const a=[];for(let i=0;i<n;i++)if(m>>i&1)a.push(i);out.push(a);}return out;}
  function assert(x,msg){if(!x)throw Error(msg);}
  const stats={seedTables:0,independenceCells:0,momentChecks:0,shiftSets:0,shiftGuarantees:0};
  for(const [n,poly,k] of [[2,7,2],[3,11,2],[3,11,4]]){
    const Q=1<<n, total=Q**k, tables=[];
    for(let z=0;z<total;z++){
      let u=z,co=[];for(let j=0;j<k;j++){co.push(u%Q);u=Math.floor(u/Q);}
      let mask=0;for(let x=0;x<Q;x++)mask|=(evalPoly(co,x,n,poly)&1)<<x;
      tables.push(mask);stats.seedTables++;
    }
    for(const a of subsets(Q,k)){
      const freq=Array(1<<k).fill(0);
      for(const t of tables){let key=0;for(let j=0;j<k;j++)key|=((t>>a[j])&1)<<j;freq[key]++;}
      for(const f of freq){assert(f===total/(1<<k),"k-wise independence");stats.independenceCells++;}
    }
    for(let m=1;m<(1<<Q);m++){
      const M=pop(m);for(let p=0;p<(1<<Q);p+=Math.max(1,(1<<Q)/16)){
        let moment=0;for(const t of tables)moment+=(M-2*pop((t^p)&m))**k;
        let pairs=1;for(let j=1;j<k;j+=2)pairs*=j;
        assert(moment<=total*pairs*M**(k/2),"moment bound");stats.momentChecks++;
      }
    }
  }
  for(let r=1;r<=3;r++){
    const M=1<<r, full=(1<<M)-1, R=r+1;
    for(let a=0;a<=full;a++){
      const shifted=Array.from({length:M},(_,s)=>{let b=0;for(let x=0;x<M;x++)if(a>>x&1)b|=1<<(x^s);return b;});
      let states=new Set([0]);for(let j=0;j<R;j++){const next=new Set();for(const u of states)for(const b of shifted)next.add(u|b);states=next;}
      const cover=states.has(full), size=pop(a);stats.shiftSets++;
      if(size>=M/2){assert(cover,"large set cover");stats.shiftGuarantees++;}
      if(size*R<M){assert(!cover,"small set cannot cover");stats.shiftGuarantees++;}
    }
  }
  return stats;
}
console.log(JSON.stringify(check(),null,2));
