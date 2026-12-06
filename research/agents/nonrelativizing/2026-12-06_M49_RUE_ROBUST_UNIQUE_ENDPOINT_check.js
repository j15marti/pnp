// M49-RUE finite checks; no conditional SAT implementation tested.
function checker(){
 let checks=0, hardCases=0, books=0, gateCases=0, shareCases=0, ambiguous=0;
 const assert=(x)=>{checks++;if(!x)throw Error("assertion "+checks)};
 const pop=x=>{let p=0;while(x){x&=x-1;p++}return p};
 const choose=(n,k)=>{let a=1;for(let i=1;i<=k;i++)a=a*(n-i+1)/i;return Math.round(a)};
 let seed=1234567; const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};
 for(let N of [6,8,10,12]){
   const M=1<<N,e=Math.floor(N/4),V=Array.from({length:e+1},(_,i)=>choose(N,i)).reduce((a,b)=>a+b,0);
   for(let rep=0;rep<24;rep++){
     const u=1+(rep%3),book=[...new Set(Array.from({length:1<<u},()=>rnd()%M))];books++;
     const hard=[];let bad=0;
     for(let w=0;w<M;w++){if(book.every(c=>pop(c^w)>e))hard.push(w);else bad++}
     assert(bad<=book.length*V);if(book.length*V<M)assert(hard.length>0);
     for(const w of hard.slice(0,12)){
       hardCases++;
       let rest=book.slice(),mask=0;
       while(rest.length){
         let i=0,best=-1;for(let j=0;j<N;j++){let count=rest.filter(c=>((c^w)>>j)&1).length;if(count>best){i=j;best=count}}
         assert(best>0);assert(best*N>e*rest.length);mask|=1<<i;rest=rest.filter(c=>!(((c^w)>>i)&1));
       }
       assert(pop(mask)<=4*(u+1));assert(book.every(c=>((c^w)&mask)!==0));
       const compatible=hard.filter(v=>((v^w)&mask)===0);
       assert(compatible.length>=Math.max(0,2**(N-pop(mask))-book.length*V));
       if(compatible.length>=2)ambiguous++;
       for(const c of book){let err=pop(c^w);assert(err>e)}
     }
   }
 }
 // A deterministic Boolean DAG with pinned inputs; every gate represented by exact equivalence.
 for(let rep=0;rep<100;rep++){
   const n=7, vals=[rep&1,(rep>>1)&1],clauses=[[vals[0]?1:-1],[vals[1]?2:-2]];
   for(let k=2;k<n;k++){
     const i=rnd()%k,j=rnd()%k,z=k+1,a=i+1,b=j+1,op=rnd()%3;
     if(op===0){clauses.push([-z,a],[-z,b],[z,-a,-b]);vals.push(vals[i]&vals[j])}
     else if(op===1){clauses.push([z,-a],[z,-b],[-z,a,b]);vals.push(vals[i]|vals[j])}
     else {clauses.push([-z,-a],[z,a]);vals.push(1-vals[i])}
   }
   const solutions=[];for(let x=0;x<1<<n;x++)if(clauses.every(cl=>cl.some(l=>((x>>(Math.abs(l)-1))&1)===(l>0?1:0))))solutions.push(x);
   const expected=vals.reduce((a,b,i)=>a+(b<<i),0);assert(solutions.length===1&&solutions[0]===expected);gateCases++;
   for(let probe=0;probe<2*(n+1);probe++){
     const shares=Array(2*(n+1)).fill(0);
     for(let j=0;j<n+1;j++){let lane=probe===2*j?1:0;shares[2*j+lane]=j===n?1:vals[j]}
     assert(shares[probe]===0);assert((shares[2*n]^shares[2*n+1])===1);
     for(let j=0;j<n;j++)assert((shares[2*j]^shares[2*j+1])===vals[j]);shareCases++;
   }
 }
 return {checks,books,hardCases,ambiguous,gateCases,shareCases};
}
console.log(checker());
