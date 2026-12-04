// AFEC-ACB-1: capped mixed-radix census with shared first-witness programs.
"use strict";
function check(){
  const eq=(a,b)=>{if(a!==b)throw Error(`${a} != ${b}`)},ok=a=>{if(!a)throw Error("assertion failed")};
  let seed=0xafeccafe;const rnd=n=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return(seed>>>0)%n};
  const pc=x=>{let n=0;for(;x;x>>>=1)n+=x&1;return n};
  let cases=0,covered=0,uncovered=0,thresholds=0,guesses=0,offpath=0,noncoveredWrong=0;
  function run(widths,rows,outputs,programs,replayOK){
    const q=widths.reduce((a,b)=>a+b,0), R=widths.reduce((a,b)=>a*(b+1),1), masks=widths.map(w=>(1<<w)-1);
    // Matrix with one existential and one universal bit. A row depends only on prior rounds.
    const good=(matrix,y)=>((matrix>>(2*y))&3)===3;
    function walk(a,program=null,capped=false){
      let prev=0,pos=0,score=0,valid=true;
      for(let j=0;j<widths.length;j++){
        const v=(a>>pos)&masks[j];score=score*(widths[j]+1)+pc(v);
        for(let i=0;i<widths[j];i++)if((v>>i)&1){
          const f=rows[j][prev][i];
          if(capped&&!replayOK[j][prev][i])valid=false;
          if(program===null?!(good(f,0)||good(f,1)):!good(f,(program>>(pos+i))&1))valid=false;
        }
        prev|=v<<pos;pos+=widths[j];
      }return [valid,score];
    }
    let a=0,pos=0;
    for(let j=0;j<widths.length;j++){const row=rows[j][a];let v=0;for(let i=0;i<widths[j];i++)if(good(row[i],0)||good(row[i],1))v|=1<<i;a|=v<<pos;pos+=widths[j]}
    const actualScore=walk(a)[1],actualZ=2*actualScore+outputs[a];
    let max=-1,maxFull=-1,best=-1,unique=-1,ties=0,validZ=[];
    for(let y=0;y<1<<q;y++){
      const [v,s]=walk(y);
      if(v){guesses++;if(s>maxFull){maxFull=s;unique=y;ties=1}else if(s===maxFull)ties++}
      const admitted=programs.some(p=>walk(y,p,true)[0]);
      if(admitted){const z=2*s+outputs[y];validZ.push(z);if(z>max){max=z;best=y}}
    }
    eq(unique,a);eq(maxFull,actualScore);eq(ties,1);
    const cover=programs.some(p=>walk(a,p,true)[0]);
    eq(max===actualZ,cover);eq(best===a,cover);
    if(cover){covered++;if(replayOK.some((layer,j)=>layer.some((r,h)=>h!==(a&((1<<widths.slice(0,j).reduce((x,y)=>x+y,0))-1))&&r.some(x=>!x))))offpath++}
    else{uncovered++;ok(max<actualZ);if((max&1)!==outputs[a])noncoveredWrong++}
    let lo=0,hi=2*R-1;
    while(lo<hi){const mid=Math.floor((lo+hi+1)/2);const answer=validZ.some(z=>z>=mid);thresholds++;if(answer)lo=mid;else hi=mid-1}eq(lo,max);cases++;
  }
  for(let t=0;t<10000;t++){
    const widths=[[2,2],[1,3,1],[2,1,2],[3],[1,1,1,1]][t%5];
    let prev=1,q=widths.reduce((a,b)=>a+b,0),rows=[],flags=[];
    for(const w of widths){rows.push(Array.from({length:prev},()=>Array.from({length:w},()=>rnd(16))));flags.push(Array.from({length:prev},()=>Array.from({length:w},()=>rnd(7)>0)));prev*=1<<w}
    if(t%2===0){let a=0,pos=0;for(let j=0;j<widths.length;j++){const row=rows[j][a];flags[j][a].fill(true);let v=0;for(let i=0;i<widths[j];i++)if((row[i]&3)===3||((row[i]>>2)&3)===3)v|=1<<i;a|=v<<pos;pos+=widths[j]}}
    const outputs=Array.from({length:1<<q},()=>rnd(2));
    const programs=t%3===0?Array.from({length:1<<q},(_,i)=>i):Array.from({length:1+rnd(4)},()=>rnd(1<<q));
    run(widths,rows,outputs,programs,flags);
  }
  return {cases,covered,uncovered,offpath,noncoveredWrong,guesses,thresholds,discrepancies:0};
}
console.log(JSON.stringify(check()));
