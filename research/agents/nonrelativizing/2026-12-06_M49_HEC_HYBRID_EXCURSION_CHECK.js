function main(){
  let seed=123456789,checks=0,raws=0,macros=0,inside=0,skips=0;
  const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
  const check=(v,m)=>{if(!v)throw new Error(m);checks++};
  for(let trial=0;trial<180;trial++){
    const T=30+rnd(100),b=1+rnd(8),lim=3;
    const mem=Array.from({length:T+1},()=>1+rnd(10)),coin=Array.from({length:T},()=>rnd(5)!==0),emit=Array.from({length:T},()=>rnd(3)===0);
    // Force some long high intervals and low boundaries, plus a terminal raw interval.
    if(trial%3===0){for(let t=0;t<T;t++)mem[t]=t<2||t%23===0?1:8;}
    const good=Array.from({length:T+1},()=>rnd(7)&1),raw=Array.from({length:T+1},()=>rnd(11)&1);
    const copy=s=>({...s});
    const route=s=>!coin[s.t]?"none":s.g%b!==0||mem[s.t]<=lim?"good":"raw";
    const startGood=s=>route(s)==="good"&&s.g%b===0;
    function step(s,getRaw){
      const k=route(s);let bit=0;
      if(k==="good")bit=good[s.g++];else if(k==="raw")bit=getRaw(s.r++);
      s.x=(s.x*3+bit+s.t)%17;
      const v=emit[s.t]?(s.x&1):null;if(v!==null)s.o++;
      s.t++;return v;
    }
    const states=[],out=[],ex=[];let s={t:0,g:0,r:0,o:0,x:0},open=null;
    function close(){if(open){ex.push({...open,e:s.t,re:s.r,oe:s.o,end:copy(s),bits:out.slice(open.os,s.o),coins:raw.slice(open.rs,s.r)});open=null;}}
    while(s.t<T){
      states.push(copy(s));
      if(open&&startGood(s))close();
      if(!open&&route(s)==="raw")open={a:s.t,rs:s.r,os:s.o};
      const v=step(s,i=>raw[i]);if(v!==null)out.push(v);
    }
    close();states.push(copy(s));
    check(ex.reduce((a,e)=>a+e.coins.length,0)===s.r,"raw accounting");
    for(let k=0;k<ex.length;k++){const e=ex[k];check(e.a<e.e&&e.rs<e.re,"nonempty excursion");check(e.bits.length===e.oe-e.os,"output span");if(k)check(ex[k-1].e<=e.a,"disjoint");}
    for(const h of [1,3,7,17,51,T+1]){
      const cp=[states[0]];
      for(let a=0;a+h<=T+1;a+=h){let m=a;for(let t=a;t<a+h;t++)if(mem[t]<mem[m])m=t;cp.push(states[m]);}
      const cm=mem.reduce((a,v)=>a+v,0);
      check(h*cp.slice(1).reduce((a,v)=>a+mem[v.t],0)<=cm,"checkpoint minima");
      for(let mode=0;mode<4;mode++){
        const records=ex.map((e,k)=>{const macro=mode===1||(mode===2&&k%2===0)||(mode===3&&e.coins.length>e.bits.length+5);return {a:e.a,e:e.e,rs:e.rs,re:e.re,os:e.os,oe:e.oe,macro,...(macro?{end:e.end,bits:e.bits}:{coins:e.coins})}});
        for(let i=0;i<out.length;i++){
          const direct=records.find(e=>e.macro&&e.os<=i&&i<e.oe);
          if(direct){check(direct.bits[i-direct.os]===out[i],"macro output");macros++;continue;}
          let c=cp[0];for(const p of cp)if(p.o<=i)c=p;
          let st=copy(c),got=null,steps=0;
          while(st.t<T&&st.o<=i){
            const rec=records.find(e=>e.a<=st.t&&st.t<e.e);
            if(rec?.macro){if(st.t>rec.a)inside++;check(i>=rec.oe,"skip cannot cross target");st=copy(rec.end);skips++;continue;}
            const old=st.o;
            const v=step(st,j=>{check(!!rec&&!rec.macro&&j>=rec.rs&&j<rec.re,"raw record coverage");raws++;return rec.coins[j-rec.rs]});
            steps++;
            if(v!==null&&old===i){got=v;break;}
          }
          check(got===out[i],"indexed replay");
          check(st.t-c.t<=2*h+1,"native span");
          check(steps<=2*h+1,"actual replay steps");
        }
      }
    }
  }
  // Exact GF(2) affine output code control: all affine functions on 3 bits,
  // and the quadratic counterexample x0*x1.
  const parity=v=>{let p=0;while(v){p^=v&1;v>>>=1}return p};
  for(let mask=0;mask<8;mask++)for(let c=0;c<2;c++){
    const y=Array.from({length:8},(_,i)=>parity(mask&i)^c);
    for(let i=0;i<8;i++)check(y[i]===parity(mask&i)^c,"affine readout");
    check(y[0]^y[1]^y[2]^y[3]===0,"affine rectangle");
  }
  let matches=0;for(let mask=0;mask<8;mask++)for(let c=0;c<2;c++)if(Array.from({length:8},(_,i)=>parity(mask&i)^c).every((v,i)=>v===((i&3)===3?1:0)))matches++;
  check(matches===0,"quadratic cannot be affine");
  return {checks,rawReads:raws,directMacroQueries:macros,insideMacroRestarts:inside,macroSkips:skips};
}
console.log(JSON.stringify(main()));
