function check(){
 const assert=(x,msg)=>{if(!x)throw Error(msg)},pop=x=>{let n=0;while(x){x&=x-1;n++}return n};
 const truth=(C,x)=>C.some(l=>((x>>(Math.abs(l)-1))&1)===(l>0?1:0));
 let localChecks=0,adapter=0;
 const gadget=(C,next)=>{if(C.length===1){let l=C[0],a=next(),b=next(),c=next();return [[l,a,b],[l,a,-b],[l,-a,c],[l,-a,-c]]}if(C.length===2){let z=next();return [[...C,z],[...C,-z]]}throw Error("width")};
 for(const C of [[1],[-1],[1,2],[1,-2],[-1,2],[-1,-2]]){
  let n=C.length,top=n,G=gadget(C,()=>++top);
  for(let x=0;x<1<<n;x++)for(let S=0;S<1<<G.length;S++){
   let best=Infinity;
   for(let a=0;a<1<<(top-n);a++){let y=x|(a<<n),e=0;for(let i=0;i<G.length;i++)if(S>>i&1)e+=truth(G[i],y)?0:1;best=Math.min(best,e)}
   assert(best===+(S===(1<<G.length)-1&&!truth(C,x)),"proper gadget deletion identity");localChecks++;
  }
 }
 const nae=(a,b,c)=>+(a===b&&b===c);
 for(let x=0;x<8;x++)for(let signs=0;signs<8;signs++){
  let [a,b,c]=[0,1,2].map(i=>((x^signs)>>i)&1);
  assert(Math.min(nae(a,b,0)+nae(1,c,0),nae(a,b,1)+nae(0,c,0))===+(a===0&&b===0&&c===0),"faithful NAE");adapter++
 }
 function run(F,w){
  let top=2,blocks=[],G=[],W=[];
  for(let i=0;i<F.length;i++){let B=gadget(F[i],()=>++top),mask=0;for(let C of B){mask|=1<<G.length;G.push(C);W.push(w[i])}blocks.push(mask)}
  const ids=Array.from({length:G.length},(_,i)=>i),all=(1<<G.length)-1;
  // Exact factorization, not exhaustive whole compiled assignments: local deletion identity proved above.
  const opt=(mask)=>Math.min(...Array.from({length:4},(_,x)=>F.reduce((s,C,i)=>s+(((mask&blocks[i])===blocks[i]&&!truth(C,x))?1:0),0)));
  let threshold=0,prev=0;
  for(let a of [...new Set(W)].sort((a,b)=>a-b)){let S=ids.reduce((s,i)=>s|(W[i]>=a?1<<i:0),0);threshold+=(a-prev)*opt(S);prev=a}
  function pack(card){
   let active=all,r=W.slice(),B=0,stages=[];
   while(opt(active)>0){let e=card?opt(active):1,Q=active;for(let i of ids)if((Q>>i&1)&&opt(Q^(1<<i))>=e)Q^=1<<i;
    assert(blocks.every(b=>(Q&b)===0||(Q&b)===b),"whole gadget support");
    let a=Math.min(...ids.filter(i=>Q>>i&1).map(i=>r[i]));for(let i of ids)if(Q>>i&1){r[i]-=a;if(!r[i])active^=1<<i}
    B+=a*e;stages.push({Q:blocks.map((b,i)=>(Q&b)===b?i+1:0).filter(Boolean),a,e})
   }
   return {B,stages}
  }
  let costs=Array.from({length:4},(_,x)=>F.reduce((s,C,i)=>s+(!truth(C,x)?w[i]:0),0));
  return {F,w,originalVariables:top,properClauses:G.length,triangles:2*G.length,costs,exact:Math.min(...costs),threshold,mus:pack(false),card:pack(true)}
 }
 const improvement=run([[-1],[-2],[1],[2],[-1,-2]],[5,1,8,6,7]);
 const gap=run([[-1,-2],[-1,2],[2],[1,-2],[1]],[6,2,4,3,5]);
 assert(improvement.exact===9&&improvement.threshold===7&&improvement.mus.B===8&&improvement.card.B===9,"improvement");
 assert(gap.exact===6&&gap.threshold===4&&gap.mus.B===5&&gap.card.B===5,"gap");
 return {localChecks,adapter,improvement,gap}
}
console.log(JSON.stringify(check(),null,2));
