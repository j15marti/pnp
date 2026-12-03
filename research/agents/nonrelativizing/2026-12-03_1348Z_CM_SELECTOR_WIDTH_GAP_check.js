"use strict";
function check() {
  function assert(p,msg) { if(!p) throw new Error(msg); }
  const runs=[];
  let inputs=0, cuts=0, residualFloors=0, cmChecks=0, mergeChecks=0;
  for(const [m,r] of [[2,1],[2,2],[2,3],[2,4],[4,1],[4,2]]) {
    const a=Math.log2(m), Q=a+2*m*r, K=Math.ceil(Math.log2(Q+1))+a+2;
    const total=2**Q, ids=Array(Q+1);
    const bit=(x,t)=>(x >>> (Q-1-t)) & 1;
    function f(x) {
      const s=x >>> (Q-a), off=a+2*r*s;
      for(let j=0;j<r;j++) if(bit(x,off+j)!==bit(x,off+r+j)) return 0;
      return 1;
    }
    ids[Q]=new Uint32Array(total);
    for(let x=0;x<total;x++) ids[Q][x]=f(x);
    const widths=Array(Q+1); widths[Q]=2;
    for(let t=Q-1;t>=0;t--) {
      const next=ids[t+1], cur=new Uint32Array(2**t), map=new Map();
      for(let p=0;p<cur.length;p++) {
        const key=next[2*p]+","+next[2*p+1];
        if(!map.has(key)) map.set(key,map.size);
        cur[p]=map.get(key);
      }
      ids[t]=cur; widths[t]=map.size; cuts++;
    }
    for(let i=0;i<m;i++) {
      const off=a+2*r*i;
      for(let j=1;j<=r;j++){assert(widths[off+j]>=2**j,"A residual floor");residualFloors++;}
      for(let j=1;j<r;j++){assert(widths[off+r+j]>=2**(r-j),"B residual floor");residualFloors++;}
    }
    const B=widths.reduce((s,x)=>s+Math.log2(x),0);
    assert(B+1e-8>=m*r*r,"width sum floor");
    const actualMaps=Array.from({length:Q+1},()=>new Map());
    let maxCM=0, accepts=0;
    for(let x=0;x<total;x++){
      let s=0, ok=1, buf="", cm=K;
      for(let t=0;t<=Q;t++){
        const key=s+"|"+ok+"|"+buf;
        const resid=ids[t][x >>> (Q-t)];
        const mp=actualMaps[t];
        if(mp.has(key)) assert(mp.get(key)===resid,"state merge loses semantics"); else mp.set(key,resid);
        mergeChecks++;
        if(t===Q)break;
        const v=bit(x,t);
        if(t<a) s=2*s+v;
        else {
          const i=Math.floor((t-a)/(2*r)), j=(t-a)%(2*r);
          if(i===s){
            if(j<r)buf+=String(v);
            else { if(Number(buf[0])!==v)ok=0;buf=buf.slice(1); }
          }
        }
        cm+=K+buf.length;
      }
      assert(ok===f(x),"decision mismatch");
      assert(cm===K*(Q+1)+r*r,"area mismatch");
      maxCM=Math.max(maxCM,cm);accepts+=ok;inputs++;cmChecks++;
    }
    const actualB=actualMaps.reduce((s,mp)=>s+Math.log2(mp.size),0);
    assert(actualB+1e-8>=B,"width lower bound");
    runs.push({m,r,Q,K,inputs:total,accepts,B_min:B,actualB,maxCM});
  }
  let symbolic=0;
  for(let ell=2;ell<=20;ell++){
    const m=2**ell,r=m*ell*ell,Q=ell+2*m*r,K=Math.ceil(Math.log2(Q+1))+ell+2;
    const cm=r*r+K*(Q+1);
    assert(Q*K<=10*r*r,"overhead not dominated");
    assert(m*r*r>0&&cm>0,"positive");
    symbolic++;
  }
  return {runs,inputs,cuts,residualFloors,cmChecks,mergeChecks,symbolic,failures:0};
}
console.log(JSON.stringify(check(), null, 2));
