// ABI-SOI-OMC finite mathematical checks; run with node.
function check() {
  let counts={fiberCompetitors:0,pointComparisons:0,degreeChecks:0,partialDegreeRanks:0,directSumChecks:0};
  function ok(x,msg){if(!x)throw Error(msg)}
  function parity(x){let v=0;while(x){v^=1;x&=x-1}return v}
  function wt(x){let v=0;while(x){v++;x&=x-1}return v}
  function deg(vals,n){let a=vals.slice(),d=-1;for(let j=0;j<n;j++)for(let x=0;x<(1<<n);x++)if(x&(1<<j))a[x]^=a[x^(1<<j)];for(let x=0;x<a.length;x++)if(a[x])d=Math.max(d,wt(x));return d}
  function rank(rows){let b=[];for(let x of rows){while(x){let j=31-Math.clz32(x);if(b[j])x^=b[j];else{b[j]=x;break}}}return b.filter(Boolean).length}
  for(let n=2;n<=6;n++)for(let k=2;k<=n;k++){
    for(let chart=0;chart<2;chart++){
      const L=x=>{let z=x&((1<<k)-1);if(chart){for(let i=0;i<k;i++)if(i+1<n)z^=((x>>(i+1))&1)<<i;if(k===n){/* upper triangular, invertible */}}return z};
      const Q=1<<k,N=1<<n;
      for(let a=0;a<Q;a++){
        let f=Array.from({length:N},(_,x)=>+(L(x)===a));ok(deg(f,n)===k,"target degree");counts.degreeChecks++;
        for(let b=0;b<Q;b++){
          let d=a^b,p=d?31-Math.clz32(d):0;
          let g=Array.from({length:N},(_,x)=>{let y=L(x);if(!d)return 0;for(let j=0;j<k;j++)if(j!==p){if((((y^a)>>j)&1)!==(((d>>j)&1)*(((y^a)>>p)&1)))return 0}return 1});
          ok(deg(g,n)<=k-1,"competitor degree");counts.degreeChecks++;
          for(let x=0;x<N;x++){ok((f[x]^g[x])===+(L(x)===b),"fiber difference");counts.pointComparisons++}
          counts.fiberCompetitors++;
        }
      }
    }
  }
  for(let n=1;n<=3;n++)for(let k=1;k<=n;k++){
    const N=1<<n,mons=Array.from({length:N},(_,i)=>i).filter(m=>wt(m)<k);
    const rows=Array.from({length:N},(_,x)=>mons.reduce((a,m,j)=>a|(((x&m)===m?1:0)<<j),0));
    for(let s=0;s<(1<<N);s++){let q=wt(s);if(q>=(1<<k))continue;ok(rank(rows.filter((_,x)=>s&(1<<x)))===q,"partial degree row independence");counts.partialDegreeRanks++}
  }
  for(let n=2;n<=10;n++){
    for(let cuts=0;cuts<(1<<(n-1));cuts++){
      let lens=[],z=1;for(let j=0;j<n-1;j++){if(cuts&(1<<j)){lens.push(z);z=1}else z++}lens.push(z);
      let offsets=[],off=0;for(let k of lens){offsets.push(off);off+=k}
      for(let phase=0;phase<2;phase++){
        let f=Array.from({length:1<<n},(_,x)=>{for(let i=0;i<lens.length;i++){let mask=(1<<lens[i])-1;if(((x>>offsets[i])&mask)!==(phase?mask:0))return 0}return 1});
        ok(deg(f,n)===n,"product full degree");
        ok(n-lens.length===lens.reduce((a,k)=>a+k-1,0),"direct sum gate ledger");counts.directSumChecks++;
      }
    }
  }
  return counts;
}
console.log(JSON.stringify(check(),null,2));
