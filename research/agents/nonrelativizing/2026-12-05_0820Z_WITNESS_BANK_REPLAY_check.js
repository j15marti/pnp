function check(){
 let state=20261205>>>0;const rand=n=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state%n};
 const assert=(v,msg)=>{if(!v)throw Error(msg)};
 const choose=(n,k)=>{if(k<0||k>n)return 0n;let z=1n;for(let i=1;i<=k;i++)z=z*BigInt(n-i+1)/BigInt(i);return z};
 function rank(n,positions){let v=0n,prev=-1;for(let j=0;j<positions.length;j++){for(let a=prev+1;a<positions[j];a++)v+=choose(n-a-1,positions.length-j-1);prev=positions[j]}return v}
 function unrank(n,k,v){let p=[],next=0;for(let j=0;j<k;j++){while(v>=choose(n-next-1,k-j-1)){v-=choose(n-next-1,k-j-1);next++}p.push(next++)}return p}
 function run(table,bank,corrections=null){let x=7,cache=new Map(),trace=[],miss=[],zeros=0,positives=0,output=[];for(let j=0;j<80;j++){let key=(x*13+j*7+Math.floor(j/9))%table.length;if(!cache.has(key)){let pred=bank.some(s=>table[key][s]===1);let truth=table[key].some(Boolean);let ans=pred;if(!pred){if(corrections===null){if(truth)miss.push(zeros);ans=truth}else ans=corrections.has(zeros);zeros++}if(truth)positives++;cache.set(key,Number(ans))}let bit=cache.get(key);trace.push([key,bit]);x=(x*11+bit*17+j)%997;output.push((x+bit)%2)}return {trace,miss,zeros,positives,output,distinct:cache.size}}
 let calls=0,zeroPred=0,replayed=0,misses=0,rankTests=0,coverageTests=0;
 for(let n=0;n<=12;n++){for(let mask=0;mask<2**n;mask++){let a=Array.from({length:n},(_,i)=>i).filter(i=>(mask>>i)&1);assert(JSON.stringify(a)===JSON.stringify(unrank(n,a.length,rank(n,a))),"rank");rankTests++}}
 for(let i=0;i<1200;i++){let m=2+rand(40),s=2+rand(12),table=Array.from({length:m},()=>Array.from({length:s},()=>Number(rand(97)<23)));let bank=Array.from({length:1+rand(6)},()=>rand(s));let a=run(table,bank);let b=run(table,bank,new Set(unrank(a.zeros,a.miss.length,rank(a.zeros,a.miss))));assert(JSON.stringify(a.trace)===JSON.stringify(b.trace)&&JSON.stringify(a.output)===JSON.stringify(b.output),"replay");assert(a.miss.length<=a.positives&&a.zeros===b.zeros,"count");calls+=a.trace.length;replayed+=a.distinct;zeroPred+=a.zeros;misses+=a.miss.length}
 for(let i=0;i<400;i++){let s=2+rand(5),k=1+rand(4),m=1+rand(8);let rows=Array.from({length:m},()=>Array.from({length:s},()=>Number(rand(97)<45))).filter(row=>row.some(Boolean));let observed=0;for(let z=0;z<s**k;z++){let x=z,bank=[];for(let j=0;j<k;j++){bank.push(x%s);x=Math.floor(x/s)}for(let row of rows)if(!bank.some(a=>row[a]))observed++}let exact=rows.reduce((sum,row)=>sum+(s-row.reduce((a,b)=>a+b,0))**k,0);assert(observed===exact,"expectation");coverageTests++}
 // Distinct forced witnesses: a raw bank of k fixed words covers at most k queries;
 // a query-aware sampler with one empty seed can return the unique forced word.
 for(let w=1;w<=10;w++){let n=2**w,k=Math.floor(n/2),bank=new Set(Array.from({length:k},(_,i)=>i));let hits=0;for(let q=0;q<n;q++){const units=Array.from({length:w},(_,i)=>((q>>i)&1)?i+1:-(i+1));const sat=a=>units.every(l=>Boolean((a>>(Math.abs(l)-1))&1)===(l>0));hits+=Number([...bank].some(sat));assert(sat(q),"query aware");assert(!sat(q^1),"wrong witness")};assert(hits===k,"forced")}
 return {rankTests,adaptiveRuns:1200,calls,distinctFirstOccurrences:replayed,zeroPredictions:zeroPred,positiveMisses:misses,coverageTests,forcedWitnessControls:10,failures:0}
}
console.log(JSON.stringify(check(),null,2));
