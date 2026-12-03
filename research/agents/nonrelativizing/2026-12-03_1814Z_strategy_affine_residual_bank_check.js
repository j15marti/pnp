'use strict';
const check=function () {
  // Small exhaustive-history checker. Each row is an augmented bit mask.
  let seed=123456789; const rng=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n;};
  function basis(rows,dim){
    const p=Array(dim).fill(0);
    for(let a of rows){for(let j=0;j<dim&&a;j++)if((a>>>j)&1){if(p[j])a^=p[j];else{p[j]=a;break;}}}
    for(let j=dim-1;j>=0;j--)if(p[j])for(let i=0;i<j;i++)if((p[i]>>>j)&1)p[i]^=p[j];
    return p.filter(Boolean);
  }
  const inSpan=(v,rs,dim)=>basis([...rs,v],dim).length===rs.length;
  const parity=x=>{let b=0;while(x){b^=1;x&=x-1;}return b;};
  let games=0, nodes=0, memberships=0, roots=0, universalChecks=0, reverseWitnesses=0, empty=0;
  function trial(q,leaf){
    const n=q.length,r=q.filter(x=>x==="E").length,d=r+1,K=1<<r;
    const ei=[],ui=[]; let e=0,u=0; for(const s of q){ei.push(e);ui.push(u);if(s==="E")e++;else u++;}
    const prefixE=i=>q.slice(0,i).filter(s=>s==="E").length;
    function norm(rows,i){const b=basis(rows,d);if(inSpan(K,b,d))return [...Array(prefixE(i)).keys()].map(j=>1<<j).concat(K);return b;}
    function project(rs,bit){const p=rs.find(x=>x&bit);return p===undefined?rs:rs.filter(x=>x!==p).map(x=>x&bit?x^p:x);}
    function direct(i,h,x){if(i===n)return leaf[h].every(a=>parity((a&(K-1))&x)===+(!!(a&K)));if(q[i]==="E")return direct(i+1,h,x)||direct(i+1,h,x|(1<<ei[i]));return direct(i+1,h,x)&&direct(i+1,h|(1<<ui[i]),x);}
    function build(i,h){
      let z;
      if(i===n)z=norm(leaf[h],i);
      else if(q[i]==="E")z=norm(project(build(i+1,h),1<<ei[i]),i);
      else{
        const a=build(i+1,h), b=build(i+1,h|(1<<ui[i])), union=basis([...a,...b],d);z=norm(union,i);
        if(![...a,...b].every(v=>inSpan(v,z,d)))throw Error("containment");
        const targets=inSpan(K,z,d)?[K]:z;
        for(const v of targets){if(!inSpan(v,union,d))throw Error("reverse");reverseWitnesses++;}
        universalChecks++;
      }
      nodes++;if(inSpan(K,z,d))empty++;
      for(let x=0;x<(1<<prefixE(i));x++){let val=z.every(a=>parity((a&(K-1))&x)===+(!!(a&K)));if(val!==direct(i,h,x))throw Error("semantic mismatch");memberships++;}
      return z;
    }
    const z=build(0,0);if((!inSpan(K,z,d))!==direct(0,0,0))throw Error("root mismatch");roots++;games++;
  }
  for(const q of [["E","U"],["U","E"]]){
    for(let a=0;a<16;a++)for(let b=0;b<16;b++)trial(q,[Array.from({length:4},(_,j)=>j).filter(j=>a>>j&1),Array.from({length:4},(_,j)=>j).filter(j=>b>>j&1)]);
  }
  for(let t=0;t<6000;t++){
    const n=1+rng(7),q=Array.from({length:n},()=>rng(2)?"E":"U"),r=q.filter(x=>x==="E").length,u=n-r;
    const leaf=Array.from({length:1<<u},()=>Array.from({length:rng(5)},()=>rng(1<<(r+1))));
    trial(q,leaf);
  }
  // One-direction checks are not enough: unconstrained child vs false parent;
  // false child vs unconstrained parent.
  const all=[1,2],none=[]; const falseRow=2;
  if(!none.every(v=>inSpan(v,all,2))||inSpan(falseRow,none,2))throw Error("overconstraint control");
  if(!none.every(v=>inSpan(v,all,2))||all.every(v=>inSpan(v,none,2)))throw Error("underconstraint control");
  return {games,nodes,memberships,roots,universalChecks,reverseWitnesses,empty,discrepancies:0,oneWayControls:2};
};
console.log(JSON.stringify(check(),null,2));
