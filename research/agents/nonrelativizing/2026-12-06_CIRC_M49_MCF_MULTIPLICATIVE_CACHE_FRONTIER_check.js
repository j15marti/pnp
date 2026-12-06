'use strict';
function checker(){
  const pc=x=>{let n=0;while(x){x&=x-1;n++}return n};
  const rank=(a)=>{const b=new Map;for(let x of a){while(x){const j=31-Math.clz32(x);if(b.has(j))x^=b.get(j);else{b.set(j,x);break}}}return b.size};
  let sourceChecks=0,pairChecks=0,monomialChecks=0,fiberChecks=0,quadraticChecks=0,encoderChecks=0;
  const assert=(x)=>{if(!x)throw Error("assertion failed")};
  for(const raw of [false,true])for(let D=2;D<=12;D++)for(let d=0;d<=Math.floor(Math.log2(D+(raw?0:1)));d++){
    if(raw&&d===0)continue;
    const L=(1<<d)-(raw?0:1),G=(1<<d)-1-d;
    assert(G>=0);let gates=0;for(let m=1;m<1<<d;m++)if(pc(m)>=2)gates++;assert(gates===G);
    const cols=Array.from({length:L},(_,i)=>raw?i:i+1);
    const syndrome=x=>{let s=0;for(let i=0;i<L;i++)if(x>>i&1)s^=cols[i];return s};
    const groups=new Map;
    for(let x=0;x<1<<D;x++){
      const s=syndrome(x),v=Array.from({length:1<<d},(_,m)=>+( (s&m)===m ));
      for(let bit=1;bit<1<<d;bit*=2)for(let j=0;j<1<<d;j++)if(!(j&bit))v[j]^=v[j|bit];
      for(let j=0;j<1<<d;j++){assert(v[j]===+(j===s));monomialChecks++}
      const pos=cols.indexOf(s),center=x^(pos<0?0:1<<pos);
      assert(syndrome(center)===0);sourceChecks++;
      if(!groups.has(center))groups.set(center,[]);groups.get(center).push(x);
    }
    assert(groups.size===1<<(D-d));
    for(const [center,F] of groups){
      assert(F.length===1<<d);assert(rank(F.map(x=>x|(1<<D)))===F.length);fiberChecks++;
      for(const z of F){
        const diff=z^center;
        for(const x of F){
          if(raw){assert(diff!==0);assert(!!(x&diff)===!!(z&diff) ? x===z : x!==z)}
          else {const w=diff===0?(1<<L)-1:diff;const a=pc(x&w)&1,b=pc(z&w)&1;assert((a===b)===(x===z))}
          pairChecks++;
        }
      }
    }
  }
  for(let D=1;D<=3;D++){
    const N=1<<D;
    for(let mask=1;mask<1<<N;mask++){
      const F=Array.from({length:N},(_,x)=>x).filter(x=>mask>>x&1);
      const rows=Array.from({length:D+1},(_,j)=>F.reduce((a,x,i)=>a|((j===D?1:(x>>j&1))<<i),0));
      const r=rank(rows);let good=true;
      for(let i=0;i<D;i++)for(let j=i+1;j<D;j++){
        const q=F.reduce((a,x,k)=>a|(((x>>i&1)&(x>>j&1))<<k),0);
        if(rank([...rows,q])>r)good=false;
      }
      assert(good===(r===F.length));quadraticChecks++;
    }
  }
  // Exhaustive 3-input caches with 0/1 AND, 1 or 2 output bits.
  const D=3,N=1<<D,af=Array.from({length:16},(_,a)=>Array.from({length:N},(_,x)=>(pc((a&7)&x)&1)^(a>>3)));
  for(const G of [0,1])for(const a of af)for(const b of (G?af:[af[0]]))for(const c of [1,2]){
    const and=a.map((v,i)=>v&b[i]),outs=af.concat(G?af.map(v=>v.map((x,i)=>x^and[i])):[]);
    for(const p of outs)for(const q of (c===2?outs:[af[0]])){
      const groups=new Map;for(let x=0;x<N;x++){let u=p[x]+2*q[x];if(!groups.has(u))groups.set(u,[]);groups.get(u).push(x)}
      if([...groups.values()].every(F=>rank(F.map(x=>x|N))===F.length)){
        let d=D-c;assert(G>=(1<<d)-1-d);
      }encoderChecks++;
    }
  }
  return {sourceChecks,pairChecks,monomialChecks,fiberChecks,quadraticChecks,encoderChecks};
}
console.log(JSON.stringify(checker()));
