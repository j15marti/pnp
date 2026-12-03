// Standalone Node.js checker. Finite controls, not unrestricted SAT tests.
function check(){
  let families=0,small=0,peelable=0,weighted=0,randomBanks=0,telescope=0,fullRankControl=0;
  function pop(x){let s=0;while(x){x&=x-1;s++;}return s}
  function peel(M,bank){let S=(1<<M)-1,removed=[];while(S){const a=bank.find(a=>pop(a&S)===1);if(a===undefined)break;const bit=a&S;removed.push(bit);S^=bit;}return {S,removed}}
  for(let f=0;f<65536;f++){
    const bank=[];for(let a=0;a<16;a++)if(f>>a&1)bank.push(a);
    const result=peel(4,bank);
    let universal=true;for(let s=1;s<16;s++)if(!bank.some(a=>pop(a&s)===1)){universal=false;break}
    if(universal!==(result.S===0))throw Error("peel equivalence");
    if(result.removed.length>bank.length)throw Error("charge");
    if(bank.length<4){small++;if(!result.S)throw Error("small bank")}
    if(universal)peelable++;families++;
  }
  const weights=[];for(let c=0;c<27;c++){let x=c,w=[];for(let i=0;i<3;i++){w.push(x%3);x=Math.floor(x/3)}weights.push(w)}
  for(let i=0;i<27;i++)for(let j=0;j<27;j++){
    const bank=[weights[i],weights[j]];let S=7,removed=0;
    while(S){let hit=-1;for(const w of bank){let sum=0,idx=-1;for(let k=0;k<3;k++)if(S>>k&1){sum+=w[k];if(w[k]===1)idx=k}if(sum===1){hit=idx;break}}if(hit<0)break;S^=1<<hit;removed++}
    if(!S||removed>2)throw Error("weighted peel");weighted++;
  }
  let seed=123456789;function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed}
  for(let M=2;M<=16;M++)for(let trial=0;trial<200;trial++){let q=rand()%M,bank=Array.from({length:q},()=>rand()&((1<<M)-1));const r=peel(M,bank);if(!r.S||pop(r.S)<M-q||bank.some(a=>pop(a&r.S)===1))throw Error("random bank");randomBanks++}
  for(let m=1;m<=12;m++){
    for(let a=1;a<=2**m;a++){
      let total=0;
      for(let j=0;j<m;j++){
        const p=2**(-j);
        const left=a*p*((p===1&&a===1)?1:Math.exp((a-1)*Math.log1p(-p)));
        const right=2*(Math.exp(a*Math.log1p(-p/2))-Math.exp(a*Math.log1p(-p)));
        if(left>right+1e-10)throw Error("telescoping step");
        total+=left;telescope++;
      }
      if(total>2+1e-10)throw Error("telescoping sum");
    }
  }
  // Full rank over F2 but no singleton for the full universe.
  const a=[3,6,7];const span=new Set([0]);for(const row of a)for(const x of [...span])span.add(x^row);
  if(span.size!==8||peel(3,a).S!==7)throw Error("rank control");fullRankControl++;
  return {families,small,peelable,weighted,randomBanks,telescope,fullRankControl,discrepancies:0};
}
console.log(JSON.stringify(check(),null,2));
