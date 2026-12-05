// Deterministic finite checks of PPR tree inequality and split protocol.
function check(){
 let state=123456789;
 const rnd=n=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return (state>>>8)%n};
 const parity=x=>{let p=0;while(x){p^=1;x&=x-1}return p};
 let controls=0,targetChecks=0,uniform=0,weighted=0,mixtures=0;
 for(let D=1;D<=6;D++){
  const M=1<<D;
  for(let trial=0;trial<100;trial++){
   const C=rnd(6),L=1<<C;
   const mk=()=>({who:Array.from({length:L},()=>rnd(2)),send:Array.from({length:L},()=>Array.from({length:M},()=>rnd(2))),out:Array.from({length:L},()=>Array.from({length:M},()=>rnd(2)?1:-1))});
   const trees=[mk(),mk()];
   const weights=Array.from({length:M},()=>trial%2?1+rnd(5):1),W=weights.reduce((a,b)=>a+b,0),wmax=Math.max(...weights);
   const vals=trees.map(tree=>Array.from({length:M},(_,y)=>{
    const go=(i,qs)=>{
     if(i>=L)return qs.reduce((z,q)=>z+weights[q]*tree.out[i-L][q]*(parity(q&y)?-1:1),0);
     if(tree.who[i]===0)return go(2*i,qs.filter(q=>tree.send[i][q]===0))+go(2*i+1,qs.filter(q=>tree.send[i][q]===1));
     return Math.max(go(2*i,qs),go(2*i+1,qs));
    };
    return go(1,Array.from({length:M},(_,i)=>i));
   }));
   for(const vs of vals){let ss=vs.reduce((a,b)=>a+b*b,0);if(ss>M*(1<<C)*wmax*W)throw Error("L2 failure");controls++;targetChecks+=M;if(trial%2)weighted++;else uniform++;}
   const ss=vals[0].reduce((a,b,i)=>a+(b+vals[1][i])**2,0);
   if(ss>4*M*(1<<C)*wmax*W)throw Error("public coin mixture");mixtures++;
  }
 }
 let split=0;
 for(let D=1;D<=7;D++)for(let d=0;d<=D;d++)for(let a=0;a<=D-d;a++)for(let y=0;y<(1<<D);y++)for(let q=0;q<(1<<D);q++){
  const prefix=(1<<d)-1,mid=((1<<a)-1)<<d,tail=((1<<D)-1)^prefix^mid;
  if((parity(q&y&prefix)^parity(q&y&mid)^parity(q&y&tail))!==parity(q&y))throw Error("split");split++;
 }
 return {controls,targetChecks,uniform,weighted,mixtures,split};
}
console.log(check());
