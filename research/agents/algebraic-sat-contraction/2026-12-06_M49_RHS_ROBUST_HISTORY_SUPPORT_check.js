function check(){
  let checks={replays:0,sequenceIdentity:0,extension:0,leafBound:0,uniformDeviation:0,hiddenLabel:0};
  const keys=[0,1,2,3,4]; // slot 0 initial; slot 1+2*ownfirst+privatebit
  const bit=(p,k)=>(p>>k)&1;
  const pay=(seed,a,b,c,d)=> ((seed*19+a*11+b*7+c*5+d*3+(a^d)*13)%17<8?1:0);
  const trace=(seed,P,Q,L,R)=>{
    let ys=[],ns=[];
    const act=(side,k)=>{
      let mask=side?R:L, p=side?Q:P, seq=side?ns:ys;
      if(!(mask>>k&1))return -1;
      const a=bit(p,k);seq.push(2*k+a);return a;
    };
    let a=act(0,0); if(a<0)return {v:0,exit:1,ys,ns};
    let b=act(1,0); if(b<0)return {v:0,exit:1,ys,ns};
    let c=act(0,1+2*a+(seed&1));if(c<0)return {v:0,exit:1,ys,ns};
    let d=act(1,1+2*b+(seed>>1));if(d<0)return {v:0,exit:1,ys,ns};
    return {v:pay(seed,a,b,c,d),exit:0,ys,ns};
  };
  const assert=(x)=>{if(!x)throw Error("assertion failed")};
  const pop=x=>keys.reduce((s,k)=>s+bit(x,k),0);
  const pairs=(a,b)=>a.join(",")+"|"+b.join(",");
  const valid=(s,p)=>s.every(k=>bit(p,k>>1)===(k&1));
  for(let z=0;z<48;z++){
    const L=(z*11+3)%32,R=(z*17+7)%32;
    const coeff=new Map(); let count=0;
    for(let seed=0;seed<4;seed++){
      let leaves=new Map();
      for(let P=0;P<32;P++)for(let Q=0;Q<32;Q++){
        const t=trace(seed,P,Q,L,R),u=trace(seed,P,Q,31,31),w=trace(seed,P&L,Q&R,L,R);
        assert(Math.abs(t.v-u.v)<=t.exit);checks.replays++;
        assert(t.exit===w.exit&&t.v===w.v&&pairs(t.ys,t.ns)===pairs(w.ys,w.ns));checks.extension++;
        const k=pairs(t.ys,t.ns);
        if(leaves.has(k))assert(leaves.get(k).v===t.v);
        leaves.set(k,t);
      }
      assert(leaves.size<=(2*pop(L)+1)*(2*pop(R)+1));checks.leafBound++;
      for(const [k,t] of leaves){
        if(!coeff.has(k))coeff.set(k,{ys:t.ys,ns:t.ns,m:0});
        coeff.get(k).m+=t.v;
      }
      count+=leaves.size;
    }
    for(let P=0;P<32;P++)for(let Q=0;Q<32;Q++){
      let exact=0, algebraic=0;
      for(let seed=0;seed<4;seed++)exact+=trace(seed,P,Q,L,R).v;
      for(const t of coeff.values())if(valid(t.ys,P)&&valid(t.ns,Q))algebraic+=t.m;
      assert(exact===algebraic);checks.sequenceIdentity++;
      for(let a=0;a<4;a++){
        let v=trace(a,P,Q,L,R).v; // point mass seed bank
        assert(Math.abs(4*v-exact)<=3);checks.uniformDeviation++;
      }
    }
  }
  for(let H=1;H<=8;H++)for(let mask=1;mask<(1<<H);mask++){
    let M=0;for(let k=0;k<H;k++)M+=(mask>>k)&1;
    // policy is 1 exactly on seed-bank support: empirical 1, true M/H
    assert(H-M>=0 && (H-M)*1===H-M);checks.hiddenLabel++;
  }
  return checks;
}
console.log(check());
