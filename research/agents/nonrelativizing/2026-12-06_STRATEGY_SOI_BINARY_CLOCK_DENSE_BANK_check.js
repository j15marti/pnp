// SOI-BCD: finite combinatorial controls, not universal-machine simulations.
function runChecks() {
  const counts={quotientSubsets:0,quotientValid:0,orbitInvalid:0,stackRankChecks:0,seedKernelBanks:0,seedKernelChecks:0,heavyTrials:0,heavyPrefixChecks:0,heavyLeafChecks:0};
  function check(x,msg){if(!x)throw Error(msg)}
  let state=0x51ac0937;
  function rnd(n){state^=state<<13;state^=state>>>17;state^=state<<5;return (state>>>0)%n;}
  function parity(x){let p=0;while(x){p^=1;x&=x-1;}return p;}
  function val(rows,x){let z=0;for(let j=0;j<rows.length;j++)z|=parity(rows[j]&x)<<j;return z;}
  function quotient(v,m,x){let p=0;while(((v>>p)&1)===0)p++;if((x>>p)&1)x^=v;return (x&((1<<p)-1))|((x>>(p+1))<<p);}
  function basisChange(v,m,x){let p=0;while(((v>>p)&1)===0)p++;let z=((x>>(m-1))&1)?v:0;let k=0;for(let j=0;j<m;j++)if(j!==p){if((x>>k)&1)z^=1<<j;k++;}return z;}
  {
    const m=4,N=1<<m,e=N>>1;
    for(let v=1;v<N;v++)if(v!==e){
      const perm=new Set(Array.from({length:N},(_,x)=>basisChange(v,m,x)));
      check(perm.size===N && basisChange(v,m,e)===v,"basis");
      for(let mask=0;mask<(1<<N);mask++)if((mask&1)&&(mask&(1<<e))){
        counts.quotientSubsets++;
        let labels=new Set(), members=[];
        for(let x=0;x<N;x++)if(mask&(1<<x)){members.push(x);labels.add(quotient(v,m,x));}
        let noDiff=true;for(const x of members)if(mask&(1<<(x^v)))noDiff=false;
        check((labels.size===members.length)===noDiff,"quotient equivalence");
        if(!noDiff)continue;
        counts.quotientValid++;
        // C maps constant zero, r=1. I = Q_v has 3 outputs, injective on F.
        check(labels.size===members.length,"valid lifted bank");
        check(quotient(v,m,basisChange(v,m,0))===quotient(v,m,basisChange(v,m,e)),"orbit collision");
        counts.orbitInvalid++;
      }
      for(let trial=0;trial<40;trial++){
        const maps=Array.from({length:4},()=>Array.from({length:1+rnd(3)},()=>rnd(N)));
        for(let mask=1;mask<16;mask++){
          const rows=maps.flatMap((r,i)=>mask&(1<<i)?r:[]);
          const a=new Set(),b=new Set();
          for(let x=0;x<N;x++){a.add(val(rows,x));b.add(val(rows,basisChange(v,m,x)));}
          check(a.size===b.size,"stack rank");
          counts.stackRankChecks++;
        }
      }
    }
  }
  {
    const m=8,N=1<<m,r=5,L=4;
    for(let trial=0;trial<1000;trial++){
      const I=Array.from({length:L},()=>Array.from({length:r+2},()=>rnd(N)));
      const F=new Set([0]);
      for(const rows of I){let v=1;while(v<N&&val(rows,v)!==0)v++;check(v<N,"nonzero kernel");F.add(v);counts.seedKernelChecks++;}
      check(L*F.size<(1<<r),"coverage cardinality");
      for(const rows of I){check([...F].some(v=>v!==0&&val(rows,v)===0),"zero fails all");counts.seedKernelChecks++;}
      counts.seedKernelBanks++;
    }
  }
  for(let trial=0;trial<1500;trial++){
    const b=3+rnd(4), N=1<<b, L=2<<rnd(5);
    const w=Array.from({length:N},()=>rnd(30));if(!w.some(Boolean))w[0]=1;
    const total=w.reduce((a,z)=>a+z,0);
    let prefixes=[0];
    for(let depth=1;depth<=b;depth++){
      const next=[];
      for(const p of prefixes)for(let bit=0;bit<2;bit++){
        const q=2*p+bit, span=1<<(b-depth);
        let weight=0;for(let x=q*span;x<(q+1)*span;x++)weight+=w[x];
        const high=weight*L>=total, low=weight*2*L<=total;
        const accept=high||(!low&&rnd(2)===1);
        if(accept){check(weight*2*L>total,"accepted too light");next.push(q);}
        counts.heavyPrefixChecks++;
      }
      check(next.length<2*L,"width bound");
      prefixes=next;
    }
    for(let i=0;i<N;i++){if(w[i]*L>=total)check(prefixes.includes(i),"heavy leaf missing");counts.heavyLeafChecks++;}
    counts.heavyTrials++;
  }
  return counts;
}
console.log(JSON.stringify(runChecks(),null,2));
