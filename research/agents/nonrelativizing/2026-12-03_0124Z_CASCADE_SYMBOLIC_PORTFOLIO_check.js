// Node.js, no dependencies. Exhaustive finite model of SPP-1.
function span(rows) {
  const s = new Set([0]);
  for (const a of rows) for (const b of [...s]) s.add(a ^ b);
  return s;
}
function run() {
  let games=0, bankChecks=0, refutationChecks=0, protocolChecks=0, maxRows=0;
  function check(ok){if(!ok)throw Error("assertion failed");}
  function refute(rows, terminal, owner, b) {
    const d=rows.length, f=[0,1,2].map(z=>rows.reduce((v,a,i)=>v|(((a>>z)&1)<<i),0));
    const flag=1<<d, s=span([f[2]^(b*flag)]);
    let n=0;
    function val(z) {
      if(s.has(f[z]))return 0;
      if(s.has(f[z]^flag))return 1;
      return -1;
    }
    while(!s.has(flag)){
      let forced=terminal.slice();
      if(owner!==null){
        const a=val(0), c=val(1);
        forced[2]=owner==="OR"?(a===1||c===1?1:a===0&&c===0?0:-1):(a===0||c===0?0:a===1&&c===1?1:-1);
      }
      let j=forced.findIndex((t,i)=>t>=0&&!s.has(f[i]^(t*flag)));
      if(j<0)return {bad:false,n};
      const q=f[j]^(forced[j]*flag);
      for(const old of [...s])s.add(old^q);
      n++; check(n<=d+1);
    }
    return {bad:true,n};
  }
  function test(rows, terminals, owner){
    const truth=terminals.slice();
    if(owner!==null)truth[2]=owner==="OR"?truth[0]|truth[1]:truth[0]&truth[1];
    const target=truth.reduce((v,b,i)=>v|(b<<i),0);
    const all=span(rows), r=Math.log2(all.size), max=[-1,-1];
    games++;
    for(let mask=0;mask<8;mask++){
      const bank=rows.filter((_,i)=>(mask>>i)&1), sp=span(bank);
      const independent=sp.size===2**bank.length;
      bankChecks++;
      for(let b=0;b<2;b++){
        const expected=!(sp.has(target)&&truth[2]===b);
        const out=refute(bank,terminals,owner,b);
        check(out.bad===expected);refutationChecks++;maxRows=Math.max(maxRows,out.n);
        if(independent&&out.bad)max[b]=Math.max(max[b],bank.length);
      }
    }
    const exit=max[0]===r&&max[1]<r?1:max[1]===r&&max[0]<r?0:-1;
    check(exit===(all.has(target)?truth[2]:-1));protocolChecks++;
  }
  for(let code=0;code<512;code++){
    const rows=[code&7,(code>>3)&7,(code>>6)&7];
    for(let t=0;t<8;t++)test(rows,[t&1,(t>>1)&1,(t>>2)&1],null);
    for(let t=0;t<4;t++)for(const owner of ["OR","AND"])test(rows,[t&1,(t>>1)&1,-1],owner);
  }
  return {games,bankChecks,refutationChecks,protocolChecks,maxRows,failures:0};
}
console.log(JSON.stringify(run()));
