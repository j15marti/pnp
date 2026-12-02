// Finite mask-game semantic checks, not a universal circuit implementation.
function check(){
  const pop=x=>{let n=0;while(x){x&=x-1;n++}return n};
  const rows=[];
  for(let m=1;m<=3;m++){
    const M=1<<m,U=1<<M,full=U-1,r=M>>2;
    const wires=[0,full,...Array.from({length:m},(_,k)=>{let t=0;for(let i=0;i<M;i++)t|=((i>>k)&1)<<i;return t})];
    const F=new Set();
    for(const a of wires)for(const b of wires)for(let op=0;op<16;op++){
      let t=0;for(let i=0;i<M;i++)t|=((op>>((((a>>i)&1)<<1)|((b>>i)&1)))&1)<<i;F.add(t);
    }
    const masks=Array.from({length:U},(_,i)=>i).filter(e=>pop(e)<=r);
    let hard=0,maskChecks=0,pairChecks=0,partialChecks=0,forcedChecks=0,maxMin=0;
    for(let t=0;t<U;t++){
      let ok=true,md=M;
      for(const f of F){
        let all=true;
        for(const e of masks){const diff=t^f^e;let exists=false;for(let j=0;j<M;j++)if((diff>>j)&1){exists=true;break}if(!exists)all=false;maskChecks++}
        const dist=pop(t^f);md=Math.min(md,dist);
        if(all!==(dist>r))throw Error("mask quantifier");
        pairChecks++;ok&&=all;
      }
      maxMin=Math.max(maxMin,md);
      if(!ok)continue;hard++;
      for(const f of F){
        if(M-pop(t^f)>=M-r)throw Error("predictor");
        forcedChecks++;
      }
      for(const f0 of F)for(const f1 of F){
        if((f0&f1)!==f0)continue;
        const unknown=f0^f1,known=full^unknown;
        if(((t^f0)&known)!==0)continue;
        const coverage=pop(known);
        if(coverage>=M-2*r)throw Error("partial bound");
        partialChecks++;
      }
    }
    rows.push({m,M,functions:F.size,masks:masks.length,hard,maxMin,pairChecks,maskChecks,forcedChecks,partialChecks});
  }
  return rows;
}
console.log(JSON.stringify(check(),null,2));
