'use strict';
function checker(){
  const pc=x=>{let k=0;while(x){x&=x-1;k++}return k}, par=x=>pc(x)&1;
  let seed=49873; const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};
  const assert=(b,msg)=>{if(!b)throw Error(msg)};
  function solve(rows,d){
    rows=rows.map(a=>a.slice());let rank=0,piv=[];
    for(let i=0;i<d;i++){let j=rows.findIndex((a,j)=>j>=rank&&(a[0]>>i&1));if(j<0)continue;
      [rows[rank],rows[j]]=[rows[j],rows[rank]];let [m,b]=rows[rank];
      for(let j=0;j<rows.length;j++)if(j!==rank&&(rows[j][0]>>i&1)){rows[j][0]^=m;rows[j][1]^=b}
      piv.push(i);rank++;
    }
    if(rows.some(([m,b])=>!m&&b))return null;
    let base=0;for(let j=0;j<rank;j++)base|=rows[j][1]<<piv[j];
    let dirs=[];for(let i=0;i<d;i++)if(!piv.includes(i)){let v=1<<i;for(let j=0;j<rank;j++)if(rows[j][0]>>i&1)v|=1<<piv[j];dirs.push(v)}
    return {base,dirs};
  }
  function gauss(q,active){
    const pair=[...q].find(m=>pc(m)===2);
    if(pair===undefined){if([...q].some(m=>m!==0))return 0;return (q.has(0)?-1:1)*2**pc(active)}
    const x=pair&-pair,y=pair^x,L=[],M=[],R=new Set();
    for(const m of q){if(m===pair)continue;if(m&x)L.push(m^x);else if(m&y)M.push(m^y);else R.add(m)}
    for(const l of L)for(const m of M){const z=l|m;if(R.has(z))R.delete(z);else R.add(z)}
    return 2*gauss(R,active^pair);
  }
  function context(n,gates,out){
    const g=gates.length,d=2*g;
    function form(j){let m=0;for(let i=0;i<g;i++){if(gates[i][0]>>j&1)m|=1<<(2*i);if(gates[i][1]>>j&1)m|=1<<(2*i+1)}return [m,out>>j&1]}
    const forms=Array.from({length:n+g+1},(_,j)=>form(j));
    function phase(v,skip){let p=par(forms[0][0]&v)^forms[0][1];for(let i=0;i<g;i++)if(!(skip>>i&1))p^=(v>>(2*i)&1)&(v>>(2*i+1)&1);return p}
    function eqs(skip,a){let rows=[];
      for(let i=0;i<g;i++){let [m,b]=forms[n+1+i];rows.push([m,b^(1^(skip>>i&1))]);if(skip>>i&1)rows.push([1<<(2*i),0],[1<<(2*i+1),0])}
      if(a!==null)for(let i=0;i<n;i++){let [m,b]=forms[i+1];rows.push([m,b^(a>>i&1)])}
      return rows;
    }
    function coeff(a,r){let ans=0;for(let skip=0;skip<1<<g;skip++){let k=pc(skip);if(k>=r)continue;let sol=solve(eqs(skip,a),d);if(!sol)continue;
      let {base,dirs}=sol, q=new Set(), c=phase(base,skip),ls=[];
      if(c)q.add(0);
      for(let i=0;i<dirs.length;i++){let l=phase(base^dirs[i],skip)^c;ls.push(l);if(l)q.add(1<<i)}
      for(let i=0;i<dirs.length;i++)for(let j=0;j<i;j++)if(phase(base^dirs[i]^dirs[j],skip)^c^ls[i]^ls[j])q.add((1<<i)|(1<<j));
      ans+=2**k*gauss(q,(1<<dirs.length)-1)
    }return ((ans%(2**r))+2**r)%(2**r)}
    function oddSupport(){let s=solve(eqs(0,null),d);if(!s)return [];
      const freq=v=>{let a=0;for(let i=0;i<n;i++)a|=(par(forms[i+1][0]&v)^forms[i+1][1])<<i;return a};
      let f=freq(s.base),image=new Set([f]);for(let dir of s.dirs){let delta=freq(s.base^dir)^f;for(let a of [...image])image.add(a^delta)}
      return image.size===2**s.dirs.length?[...image].sort((a,b)=>a-b):[];
    }
    function truth(x){let v=1|(x<<1);for(let i=0;i<g;i++){let [a,b]=gates[i];v|=(par(v&a)&par(v&b))<<(n+1+i)}return par(v&out)}
    return {coeff,oddSupport,truth};
  }
  let counts={circuits:0,residueComparisons:0,oddSupportComparisons:0,gaussComparisons:0,directSumComparisons:0};
  for(let trial=0;trial<200;trial++){
    let d=trial%9,q=new Set();for(let i=0;i<d;i++){if(rnd()>>>31)q.add(1<<i);for(let j=0;j<i;j++)if(rnd()>>>31)q.add((1<<i)|(1<<j))}if(rnd()>>>31)q.add(0);
    let sum=0;for(let x=0;x<1<<d;x++){let p=0;for(let m of q)p^=+( (x&m)===m );sum+=p?-1:1}assert(sum===gauss(q,(1<<d)-1),"gauss");counts.gaussComparisons++;
  }
  for(let trial=0;trial<110;trial++){
    let n=1+(rnd()%6),g=(rnd()>>>8)%7, gates=[];
    for(let i=0;i<g;i++){let mask=(1<<(n+i+1))-1;gates.push([(rnd()>>>8)&mask,(rnd()>>>8)&mask])}
    let out=(rnd()>>>8)&((1<<(n+g+1))-1),ctx=context(n,gates,out), odd=[];
    for(let a=0;a<1<<n;a++){let W=0;for(let x=0;x<1<<n;x++)W+=(ctx.truth(x)^par(a&x))?-1:1;
      let z=W*2**(g-n);assert(Number.isInteger(z),"integrality");
      if(z%2)odd.push(a);
      for(let r=1;r<=Math.min(4,g+2);r++){let exp=((z%2**r)+2**r)%2**r;assert(ctx.coeff(a,r)===exp,`residue n=${n} g=${g} a=${a} r=${r}`);counts.residueComparisons++}
    }
    assert(JSON.stringify(ctx.oddSupport())===JSON.stringify(odd),"odd support");counts.oddSupportComparisons++;counts.circuits++;
  }
  for(let k=2;k<=4;k++)for(let m=1;m<=Math.floor(12/k);m++){
    let n=k*m,g=(k-1)*m, W=0;for(let x=0;x<1<<n;x++){let p=0;for(let j=0;j<m;j++)p^=+((x>>(j*k)&((1<<k)-1))===((1<<k)-1));W+=p?-1:1}
    assert(W*2**(g-n)%2!==0,"direct sum");counts.directSumComparisons++;
  }
  return counts;
}
console.log(JSON.stringify(checker(),null,2));
