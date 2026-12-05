function runCheck(){
  let checks=0, rec=0, projections=0, strategies=0;
  const pop=x=>{let c=0;while(x){x&=x-1;c++}return c};
  let seed=0x49abc; const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
  for(let M=1;M<=4;M++){
    const N=1<<M, codes=new Map([["0",[0]]]);
    for(const C of codes.values())for(let x=0;x<N;x++)if(!C.includes(x)){const D=[...C,...C.map(c=>c^x)].sort((a,b)=>a-b);codes.set(D.join(","),D)}
    for(const C of codes.values())for(let y=0;y<N;y++)if(!C.includes(y)){
      let d=M+1; const best=Array(M+1).fill(1);
      for(let S=0;S<N;S++){
        const r=pop(S), matches=C.filter(c=>((c^y)&S)===0).length;
        if(!matches)d=Math.min(d,r);
        for(let i=r;i<=M;i++)best[i]=Math.min(best[i],matches/C.length);
      }
      for(let r=0;r<=M;r++){if(Math.abs(best[r]-(r<d?2**(-r):0))>1e-10)throw Error("range");checks++}
      for(let j=0;j<80;j++){
        const B=C.map(()=>rnd(M));
        const eps=C.filter((c,i)=>((c^y)&(1<<B[i]))===0).length/C.length;
        const memo=new Map();
        function P(S,k){if(!k)return 1; const key=S+","+k;if(memo.has(key))return memo.get(key);const inds=C.map((c,i)=>i).filter(i=>((C[i]^y)&S)===0);let v=0;if(inds.length)for(const i of inds){const bit=1<<B[i];if(!(S&bit)&&((C[i]^y)&bit))v+=P(S|bit,k-1)/inds.length}memo.set(key,v);return v}
        for(let k=1;k<=d;k++){const p=P(0,k);if(p+1e-10<1-eps*(2**k-1))throw Error("recovery");rec++}strategies++;
      }
    }
    const parity=Array.from({length:N},(_,i)=>i).filter(i=>pop(i)%2===0);
    for(let y=0;y<N;y++)if(pop(y)%2)for(let S=0;S<N;S++){const v=parity.some(c=>((c^y)&S)===0);if(v!==(S!==N-1))throw Error("projection");projections++}
  }
  return {range_checks:checks,strategies,recovery_checks:rec,parity_projection_checks:projections,discrepancies:0};
}
console.log(JSON.stringify(runCheck(),null,2));
