// M49-FPS finite checks; run with node. Not an asymptotic proof.
function run(){
  let checks={posterior:0,joint:0,phase:0,ratio:0,fingerprint:0,ambiguity:0};
  function ok(v,k){if(!v)throw Error(k);checks[k]++}
  const H=7;
  // Complete machine state is q (plus clock and output count); output is write-only.
  function step(q,t,c,mode){
    const nq=(q*3+c+(mode%3)+t)%4;
    const emit=((q+c+t+mode)%3!==0);
    const bit=(q^(c+t+mode))&1;
    const halt=Boolean((t+1===H)||((mode&1)&&t>=2&&nq===0));
    return {q:nq,out:emit?String(bit):"",halt};
  }
  function trace(tape,mode){
    let q=0,out="",states=[{t:0,q,count:0}],halt=false,T=0;
    for(let t=0;t<H&&!halt;t++){
      const a=step(q,t,(tape>>t)&1,mode);q=a.q;out+=a.out;halt=a.halt;T=t+1;
      states.push({t:T,q,count:out.length});
    }
    return {states,out,T};
  }
  function skeleton(tr,phase,h){
    const cuts=tr.states.filter(s=>s.t===0||(s.t<tr.T&&s.t%h===phase));
    cuts.push({t:tr.T,count:tr.out.length,terminal:true});
    return cuts;
  }
  function seg(a,b,mode){
    let outs=[];
    const l=b.t-a.t;
    for(let mask=0;mask<(1<<l);mask++){
      let q=a.q,out="",valid=true;
      for(let j=0;j<l;j++){
        const z=step(q,a.t+j,(mask>>j)&1,mode);
        q=z.q;out+=z.out;
        if(z.halt!==(!!b.terminal&&j===l-1)){valid=false;break}
      }
      if(valid&&a.count+out.length===b.count&&(b.terminal||q===b.q))outs.push(out);
    }
    return outs;
  }
  for(let mode=0;mode<12;mode++){
    const traces=Array.from({length:1<<H},(_,x)=>trace(x,mode));
    for(let h=1;h<=5;h++){
      for(const tr of traces){
        let sum=0,cm=0;
        for(const s of tr.states)if(s.t>0&&s.t<tr.T)cm+=1+s.q;
        for(let phase=0;phase<h;phase++)for(const s of skeleton(tr,phase,h))if(s.t>0&&!s.terminal)sum+=1+s.q;
        ok(sum===cm,"phase");
      }
      for(let phase=0;phase<h;phase++){
        let bank=new Map();
        for(const tr of traces){
          const cuts=skeleton(tr,phase,h),key=JSON.stringify(cuts);
          if(!bank.has(key))bank.set(key,{cuts,outs:[]});
          bank.get(key).outs.push(tr.out);
        }
        for(const {cuts,outs} of bank.values()){
          let local=[];
          for(let j=0;j+1<cuts.length;j++){
            const a=cuts[j],b=cuts[j+1],o=seg(a,b,mode);
            ok(o.length>0,"posterior");local.push(o);
            for(let i=a.count;i<b.count;i++){
              const globalOne=outs.filter(s=>s[i]==="1").length;
              const localOne=o.filter(s=>s[i-a.count]==="1").length;
              ok(globalOne*o.length===localOne*outs.length,"posterior");
            }
          }
          let prod=new Map([["",1]]);
          for(const o of local){
            const next=new Map();
            for(const [p,num] of prod)for(const q of o)next.set(p+q,(next.get(p+q)||0)+num);
            prod=next;
          }
          const den=local.reduce((a,o)=>a*o.length,1);
          const global=new Map();
          for(const o of outs)global.set(o,(global.get(o)||0)+1);
          for(const key of new Set([...prod.keys(),...global.keys()]))
            ok((prod.get(key)||0)*outs.length===(global.get(key)||0)*den,"joint");
        }
      }
    }
  }
  for(let a=0;a<=128;a++)for(let b=0;b<=128;b++){
    if(a+b===0)continue;
    if(5*a>=3*(a+b))ok(100*a>121*b,"ratio");
    if(5*b>=3*(a+b))ok(100*b>121*a,"ratio");
  }
  for(let k=1;k<=4;k++)for(let m=0;m<=3;m++){
    let pass=0,exact=0;
    const parity=x=>{let p=0;while(x){p^=x&1;x>>=1}return p};
    for(let mat=0;mat<(1<<(k*m));mat++)for(let x=0;x<(1<<k);x++){
      let good=true;
      for(let j=0;j<m;j++)if(parity(x&((mat>>(j*k))&((1<<k)-1)))){good=false;break}
      if(good){pass++;if(x===0)exact++}
    }
    ok(exact*((1<<m)+(1<<k)-1)===pass*(1<<m),"fingerprint");
  }
  const paths=[0,1].map(c=>({c,chosen:c===0?1:2,endState:0}));
  ok(paths.filter(x=>x.chosen===2).every(x=>x.c===1),"ambiguity");
  ok(paths.filter(x=>x.endState===0).some(x=>x.c===0),"ambiguity");
  return {checks,total:Object.values(checks).reduce((a,b)=>a+b,0)};
}
console.log(JSON.stringify(run(),null,2));
