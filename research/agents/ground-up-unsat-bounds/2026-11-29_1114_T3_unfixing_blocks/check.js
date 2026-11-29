// Ground-Up 2026-11-29: source-only XOR unfixing controls; no native transfer.
function run(){
 const rows=[]; let comparisons=0, literalVisits=0, schedules=0, signProbes=0, scheduleCases=0;
 for(const [r,k] of [[1,2],[2,2],[3,2],[4,2],[2,3],[3,3],[4,3]]){
  const n=r*k, all=(1<<n)-1, mask=(1<<k)-1;
  const parity=v=>{let p=0;while(v){p^=v&1;v>>>=1;}return p;};
  // Independently enumerate assignments to original x; derive prefix auxiliaries, evaluate actual XOR CNF.
  for(const b of [0,1]){
   const clauses=[[b?1:-1]], pins=[];
   for(let i=0;i<n;i++)pins.push(-(2+i));
   let next=n+2;
   const xor=(a,c,d)=>clauses.push([a,c,-d],[a,-c,d],[-a,c,d],[-a,-c,-d]);
   const eq=(a,c)=>clauses.push([-a,c],[a,-c]);
   const aux=[];
   for(let j=0;j<r;j++){
    let a=2+j*k;
    for(let i=1;i<k;i++){const c=2+j*k+i,d=i===k-1?1:next++;xor(a,c,d);if(d!==1)aux.push([a,c,d]);a=d;}
   }
   const attainable=new Uint8Array(1<<n);
   for(let x=0;x<=all;x++){
    const vals=[0,b];for(let i=0;i<n;i++)vals.push((x>>i)&1);
    for(const [a,c,d] of aux)vals[d]=vals[a]^vals[c];
    let ok=true;for(const cl of clauses){let sat=false;for(const l of cl){literalVisits++;if(vals[Math.abs(l)]===+(l>0))sat=true;}if(!sat)ok=false;}
    if(ok)attainable[x]=1;
   }
   // subset closure: SAT after deleting D iff there exists feasible x supported on D.
   for(let i=0;i<n;i++)for(let d=0;d<=all;d++)if(d&(1<<i))attainable[d]|=attainable[d^(1<<i)];
   let mcs=0,min=Infinity;
   for(let d=0;d<=all;d++){
    let pred=true;for(let j=0;j<r;j++)if(b&&!(d&(mask<<(j*k))))pred=false;
    comparisons++;if(+pred!==attainable[d])throw Error('projection mismatch');
    if(attainable[d]){let minimal=true;for(let i=0;i<n;i++)if((d&(1<<i))&&attainable[d^(1<<i)])minimal=false;if(minimal){mcs++;min=Math.min(min,Array.from(d.toString(2)).filter(v=>v==='1').length);}}
   }
   if(mcs!==(b?k**r:1)||min!==(b?r:0))throw Error('MCS mismatch');
   rows.push({r,k,b,mcs,min,sourceClauses:clauses.length+pins.length});
  }
  // All sign vectors. Three deterministic policies: block order, round robin, adaptive next index.
  for(let policy=0;policy<3;policy++){
   const totals=Array(r+1).fill(0), counts=Array(r+1).fill(0);
   for(let x=0;x<=all;x++){
    let t=0;for(let j=0;j<r;j++)t+=parity((x>>(j*k))&mask);
    let read=0,seen=0,acc=0,q=0,answer=1;
    while(read!==all){
     const avail=[];for(let i=0;i<n;i++)if(!(read&(1<<i)))avail.push(i);
     let i=policy===0?avail[0]:policy===1?avail.reduce((a,c)=>((c%k)*r+Math.floor(c/k)<(a%k)*r+Math.floor(a/k)?c:a)):avail[(acc+q*q)%avail.length];
     read|=1<<i;const v=(x>>i)&1;seen|=v<<i;acc=(acc*3+v+i)%97;q++;signProbes++;
     const block=mask<<(Math.floor(i/k)*k);
     if((read&block)===block&&parity(seen&block)){answer=0;break;}
    }
    if(answer!==+(t===0))throw Error('decision');
    totals[t]+=q;counts[t]++;scheduleCases++;
   }
   for(let t=0;t<=r;t++){if(totals[t]*(t+1)<counts[t]*k*(r+1)&&t>0)throw Error('mean bound');if(t===0&&totals[t]!==counts[t]*n)throw Error('YES');if(policy===0&&t>0&&totals[t]*(t+1)!==counts[t]*k*(r+1))throw Error('tightness');}
   schedules++;
   if(r===4&&k===3)rows.push({policy,mean:totals.map((s,t)=>s/counts[t]),counts});
  }
 }
 return {rows,comparisons,literalVisits,schedules,signProbes,scheduleCases};
}
console.log(JSON.stringify(run()));