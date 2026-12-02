function audit(){
 const quant=(k,mask,dual=false)=>{
  function f(j,a){if(j===k)return Boolean((mask>>a)&1)!==dual;
   const l=f(j+1,a*2),r=f(j+1,a*2+1);return ((j%2===0)!==dual)?l||r:l&&r}
  return f(0,0)
 };
 // Block 1 transcript fixed. Blocks 2..k+2 include one universally selected query;
 // negative starts at 2, positive at 3. Variables of unselected polarity are immaterial.
 function flattened(k,qs,t,stop){
  function test(i){
   if(i>=2 || (i===1 && stop && !t[0]))return true;
   const positive=t[i]===1, mask=i===0?qs[0]:qs[1+t[0]];
   function rec(block,a){
    if(block===k+3)return Boolean((mask>>a)&1)===positive;
    const start=positive?3:2;
    if(block<start||block>=start+k)return rec(block+1,a);
    const l=rec(block+1,2*a),r=rec(block+1,2*a+1);
    return block%2===1?l||r:l&&r
   }
   return rec(2,0)
  }
  return [0,1,2,3].every(test);
 }
 let cases=0,transcripts=0,exitChecks=0,seed=1729;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};
 for(let k=1;k<=3;k++){
  const n=2**(2**k), total=k<3?n**3:1024;
  for(let u=0;u<total;u++){
   const qs=k<3?[u%n,Math.floor(u/n)%n,Math.floor(u/n**2)%n]:[rand()%n,(rand()>>>8)%n,(rand()>>>16)%n];
   for(const stop of [false,true]){
    const a=Number(quant(k,qs[0])), b=stop&&!a?0:Number(quant(k,qs[1+a]));
    let found=[];
    for(let t0=0;t0<2;t0++)for(let t1=0;t1<2;t1++){
     const t=[t0,t1], validPadding=!(stop&&!t0&&t1);
     const got=validPadding&&flattened(k,qs,t,stop);
     if(got!==(t0===a&&t1===b))throw Error("transcript");
     if(got)found.push(t0^t1);
     transcripts++;
    }
    for(const label of [0,1]){if(found.includes(label)!==((a^b)===label))throw Error("exit");exitChecks++}
    cases++;
   }
  }
 }
 // SAT queries z and not z: each has a witness; no single witness serves both.
 const dependent=[0,1].every(i=>[0,1].some(z=>z===i));
 const swapped=[0,1].some(z=>[0,1].every(i=>z===i));
 if(!dependent||swapped)throw Error("dependency");
 return {cases,transcripts,exitChecks,dependencyCounterexample:true,discrepancies:0}
}
console.log(JSON.stringify(audit()));
