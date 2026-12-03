// RLC-1: exhaustive finite regression for sound t-CNF one-hot covers.
// Run: node 2026-12-03_0507Z_flmv_row_locality_check.js
const stats=[];
for(const [m,q] of [[2,2],[2,3],[2,4],[3,2]]) {
  const n=m*q, full=(1<<n)-1;
  const inputs=Array.from({length:1<<n},(_,x)=>x);
  const row=(x,i)=>(x>>i*q)&((1<<q)-1);
  const pos=inputs.filter(x=>Array.from({length:m},(_,i)=>row(x,i)).every(v=>v && !(v&(v-1))));
  const neg=inputs.filter(x=>Array.from({length:m},(_,i)=>row(x,i)).some(v=>!v));
  const pc=x=>x.toString(2).replace(/0/g,"").length;
  for(let t=1;t<=q;t++){
    const clauses=[];
    for(let mask=1;mask<=full;mask++){
      if(pc(mask)>t)continue;
      for(let pat=mask;;pat=(pat-1)&mask){
        let hits=0;
        for(let i=0;i<pos.length;i++)if((pos[i]&mask)===pat)hits|=1<<i;
        let bad=0n;
        for(let j=0;j<neg.length;j++)if((neg[j]&mask)===pat)bad|=1n<<BigInt(j);
        clauses.push([hits,bad]);if(!pat)break;
      }
    }
    let best=0, families=0,sound=0;
    const target=(1n<<BigInt(neg.length))-1n;
    // All clauses that accept every selected one-hot input form the strongest
    // t-CNF containing that set. Soundness iff it excludes every negative input.
    for(let set=1;set<(1<<pos.length);set++){
      families++;let cover=0n;
      for(const [hit,bad] of clauses){if(!(hit&set))cover|=bad;if(cover===target)break;}
      if(cover===target){
        sound++;const size=pc(set);best=Math.max(best,size);
        if(Math.log2(size)>m*Math.log2(q)-m/t*Math.log2(q/t)+1e-10)throw Error("entropy bound");
        if(t<=2 && size>t**m)throw Error("exact width-1/2 bound");
      }
    }
    if(t<=2 && best!==t**m)throw Error("width-1/2 sharpness");
    stats.push({m,q,t,families,sound,best,upper:Math.floor(q**m*(t/q)**(m/t)+1e-9)});
  }
}
console.log(JSON.stringify({stats,total:stats.reduce((s,v)=>s+v.families,0),sound:stats.reduce((s,v)=>s+v.sound,0),discrepancies:0},null,2));
