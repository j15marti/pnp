// Exact finite semantics; run with node. No asymptotic timing benchmark.
function checker(){
 let seed=0x20261204; const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};
 const assert=(b,m)=>{if(!b)throw Error(m)};
 const stats={sourceCases:0,prefixChecks:0,adaptivePolicies:0,adaptiveInputs:0,leafConditionalChecks:0,plateauChecks:0};
 const bit=(x,i)=>(x>>>i)&1;
 function parity(x,start,end){let y=0;for(let i=start;i<end;i++)y^=bit(x,i);return y}
 for(let n=1;n<=12;n++)for(let x=0;x<(1<<n);x++){
   stats.sourceCases++;
   for(let q=1;q<=n;q*=2){
    const advice=[];for(let i=0;i<=n;i+=q)advice.push(parity(x,0,i));
    for(let t=0;t<=n;t++){const b=Math.floor(t/q);assert((advice[b]^parity(x,b*q,t))===parity(x,0,t),"prefix");stats.prefixChecks++}
   }
   const schedule=[];for(let t=0;t<4*n;t++)if((t&1)===bit(x,Math.floor(t/4)))schedule.push(t);
   assert(schedule[0]<=1&&schedule.at(-1)>=4*n-2,"boundary");
   for(let j=1;j<schedule.length;j++)assert(schedule[j]-schedule[j-1]<=3,"gap");
   for(let j=0;j<n;j++){const t=schedule.find(t=>Math.floor(t/4)===j);assert(t!==undefined&&(t&1)===bit(x,j),"plateau");stats.plateauChecks++}
 }
 for(const [n,l] of [[4,2],[6,3],[8,4],[9,3],[12,4]]){
   const m=Math.floor(n/l);
   for(let q=0;q<=Math.min(l-1,3);q++)for(let rep=0;rep<24;rep++){
    const keys=Array.from({length:m},()=>rnd());let correct=0;
    const leaves=new Map();
    for(let x=0;x<(1<<n);x++){
     let preds=[],observed=new Map(),tr="";
     for(let j=0;j<m;j++){
      let state=keys[j];
      for(let i=0;i<q;i++){
       state=(Math.imul(state^0x9e3779b9,1664525)+1013904223)>>>0;
       let k=(state>>>8)%n,v=bit(x,k);observed.set(k,v);tr+=`${k}:${v},`;
       state=(Math.imul(state,33)^v)>>>0;
      }
      preds.push((state>>>9)&1);
     }
     const ok=preds.every((v,j)=>v===parity(x,j*l,(j+1)*l));
     if(ok)correct++;
     let complete=0;for(let j=0;j<m;j++){let full=true;for(let k=j*l;k<(j+1)*l;k++)if(!observed.has(k))full=false;if(full)complete++}
     let record=leaves.get(tr);if(!record){record={total:0,good:0,incomplete:m-complete};leaves.set(tr,record)}
     record.total++;if(ok)record.good++;stats.adaptiveInputs++;
    }
    for(const z of leaves.values()){assert(z.good*(2**z.incomplete)<=z.total,"leaf conditional");stats.leafConditionalChecks++}
    const incomplete=m-Math.floor(m*q/l);
    assert(correct*(2**incomplete)<=2**n,"global bound");stats.adaptivePolicies++;
   }
 }
 return stats
}
console.log(JSON.stringify(checker()));
