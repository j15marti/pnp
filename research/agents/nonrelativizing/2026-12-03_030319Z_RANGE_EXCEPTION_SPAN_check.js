// Deterministic finite truth-table check of joint span and common basin stability.
function perturbationChecks(){
 let seed=0x574a239b;
 const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
 const pack=a=>a.reduce((v,b,i)=>v|(BigInt(b)<<BigInt(i)),0n);
 const bit=(x,i)=>Number((x>>BigInt(i))&1n);
 const rank=(T,fs)=>{const piv=new Map(),queue=fs.slice();for(let i=0;i<queue.length;i++){const f=queue[i];let v=f;while(v){const j=v.toString(2).length-1;if(!piv.has(j)){piv.set(j,v);break;}v^=piv.get(j)}if(v)queue.push(pack(T.map(y=>bit(f,y))))}return piv.size};
 let ntests=0,orbitBounds=0,basinBounds=0,closedBounds=0;
 for(let it=0;it<5000;it++){
   let M=it%2?8:16,T=Array.from({length:M},()=>rnd(M)),S=T.slice();
   for(let i=0;i<M;i++)if(rnd(5)===0)S[i]=rnd(M);
   const E=T.map((y,i)=>y!==S[i]?i:-1).filter(x=>x>=0);
   const o=pack(T.map(()=>rnd(2))),dt=rank(T,[o]),ds=rank(S,[o]),ind=E.map(e=>1n<<BigInt(e));
   const rt=rank(T,[o,...ind]),rs=rank(S,[o,...ind]);
   if(rt!==rs||ds>rt||dt>rs)throw Error("joint invariant span rank");
   orbitBounds+=3;
   const basin=F=>{let P=new Set(E);let old=-1;while(P.size!==old){old=P.size;for(let i=0;i<M;i++)if(P.has(F[i]))P.add(i)}return P};
   const P=basin(T),Q=basin(S);
   if(P.size!==Q.size||[...P].some(x=>!Q.has(x))||Math.abs(dt-ds)>P.size)throw Error("basin bound");
   basinBounds++;
   if(P.size===E.length){if(Math.abs(dt-ds)>E.length)throw Error("closed bound");closedBounds++}
   ntests++;
 }
 return {ntests,orbitBounds,basinBounds,closedBounds,discrepancies:0};
}
console.log(JSON.stringify(perturbationChecks()));
