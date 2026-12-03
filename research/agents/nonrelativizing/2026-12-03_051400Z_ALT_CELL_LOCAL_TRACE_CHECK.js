'use strict';
function check() {
  let games=0,traces=0,mutations=0;
  const bit=(n,i)=>(n>>i)&1;
  const step=(prog,c,v)=>[bit(prog&15,2*c+v),bit(prog>>4,2*c+v)];
  function trueRun(prog,mem,c,H){
    mem=mem.slice();
    for(let i=0;i<H;i++){const [out,next]=step(prog,c,mem[c]);mem[c]=out;c=next;}
    return [...mem,c];
  }
  function proposed(prog,c,H,mask){
    const t=[];
    for(let i=0;i<H;i++){const before=bit(mask,i),[after,next]=step(prog,c,before);t.push({a:c,before,after,next});c=next;}
    return t;
  }
  function inspect(prog,mem,c,t,H){
    let local=t.length===H;const expected=H;
    for(const x of t){const [after,next]=step(prog,c,x.before);local=local&&x.a===c&&x.after===after&&x.next===next&&[0,1].includes(x.before);c=x.next;}
    const groups=[[],[]];for(const x of t){if(x.a===0||x.a===1)groups[x.a].push(x);else local=false;}
    const checks=[local&&t.length===expected];const end=mem.slice();
    for(let a=0;a<2;a++){const g=groups[a];if(g.length){checks.push(g[0].before===mem[a]);for(let i=1;i<g.length;i++)checks.push(g[i-1].after===g[i].before);end[a]=g[g.length-1].after;}}
    return {checks,end:[...end,c]};
  }
  for(let p=0;p<256;p++)for(let x=0;x<8;x++){
    const mem=[bit(x,0),bit(x,1)],c=bit(x,2),H=3;
    const actual=trueRun(p,mem,c,H);const ts=[];
    for(let mask=0;mask<(1<<H);mask++){
      const t=proposed(p,c,H,mask), v=inspect(p,mem,c,t,H);ts.push(v);traces++;
      if(v.checks.every(Boolean)&&v.end.some((b,i)=>b!==actual[i]))throw Error("valid trace wrong");
      const changed=t.map(y=>({...y}));changed[0].after^=1;
      if(inspect(p,mem,c,changed,H).checks.every(Boolean))throw Error("corruption accepted");
      mutations++;
    }
    if(ts.filter(v=>v.checks.every(Boolean)).length!==1)throw Error("trace uniqueness");
    for(let y=0;y<8;y++){
      const B=[bit(y,0),bit(y,1),bit(y,2)],eq=actual.every((b,i)=>b===B[i]);
      const good=v=>v.checks.every(Boolean);
      const agree=(v,i)=>v.end[i]===B[i];
      const ee=ts.some(v=>good(v)&&B.every((_,i)=>agree(v,i)));
      const en=ts.some(v=>good(v)&&B.some((_,i)=>!agree(v,i)));
      const ue=ts.every(v=>!good(v)||B.every((_,i)=>agree(v,i)));
      const un=ts.every(v=>!good(v)||B.some((_,i)=>!agree(v,i)));
      if(ee!==eq||ue!==eq||en===eq||un===eq)throw Error("signed game discrepancy");
      games+=4;
    }
  }
  return {games,traces,mutations,discrepancies:0};
}
console.log(JSON.stringify(check()));
