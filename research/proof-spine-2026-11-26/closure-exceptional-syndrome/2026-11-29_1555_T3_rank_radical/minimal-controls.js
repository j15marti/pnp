function minimalControls(){
 const check=(ok,msg)=>{if(!ok)throw Error(msg)};
 let results=[],witnessChecks=0,assignmentChecks=0;
 for(let m of [1,2,4,8,16,32,64,128,256]){
  // Q_i=x_i y_i, Q_*=b+sum_i Q_i over GF(2).
  const local=(x,i)=>Number(Boolean(x&(1n<<BigInt(2*i)))&&Boolean(x&(1n<<BigInt(2*i+1))));
  const values=(x,b)=>{let q=Array.from({length:m},(_,i)=>local(x,i));return [...q,q.reduce((a,v)=>a^v,b)]};
  for(let omit=0;omit<=m;omit++){
   let x=omit===m?0n:3n<<BigInt(2*omit);
   check(values(x,1).every((v,i)=>v===+(i===omit)),"minimal deletion");witnessChecks++;
  }
  let sat=3n**BigInt(m);
  if(m<=8){let a=0n,b=0n;for(let x=0n;x<(1n<<BigInt(2*m));x++){if(values(x,0).every(v=>!v))a++;if(values(x,1).every(v=>!v))b++;assignmentChecks+=2}check(a===sat&&b===0n,"count")}
  results.push({m,rank:2*m,minimumFullAffineCover: (1n<<BigInt(m)).toString(),SATCount:sat.toString(),UNSATCount:"0",deletionWitnesses:m+1});
 }return {results,witnessChecks,assignmentChecks}
}
console.log(JSON.stringify(minimalControls(),null,2));
