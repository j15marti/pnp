/* Independent exhaustive finite-relation checker; no SAT oracle. */
console.log(JSON.stringify((function verify(){
 const out={relations:0,box_minima:0,root_checks:0,majority_checks:0,hardness_formula_checks:0};
 const assert=(b,msg)=>{if(!b)throw Error(msg)};
 function tuples(n,x){let a=[[]];for(let j=0;j<n;j++)a=a.flatMap(t=>Array.from({length:x},(_,k)=>[...t,k+1]));return a}
 const key=t=>t.join(",");
 const med=(a,b,c)=>a+b+c-Math.min(a,b,c)-Math.max(a,b,c);
 for(const [n,x] of [[3,2],[2,3]]){
   const P=tuples(n,x),H=[];
   for(let j=0;j<n;j++)for(let k=2;k<=x;k++){H.push([j,k,1],[j,k-1,0])}
   const sat=(t,h)=>h[2]?t[h[0]]>=h[1]:t[h[0]]<=h[1];
   for(let mask=0;mask<2**P.length;mask++){
     const R=P.filter((_,i)=>(mask>>i)&1),S=new Set(R.map(key));
     const boxes=Array.from({length:2**H.length},(_,i)=>H.filter((_,k)=>(i>>k)&1));
     const bad=boxes.map(B=>!R.some(t=>B.every(h=>sat(t,h))));
     const minimal=boxes.filter((B,i)=>bad[i]&&H.every((_,k)=>!(i>>k&1)||!bad[i^(1<<k)]));
     out.relations++;out.box_minima+=minimal.length;
     for(const p of P){
       const predicted=minimal.every(B=>B.filter(h=>sat(p,h)).length<=1);
       const actual=R.every(a=>R.every(b=>S.has(key(a.map((z,j)=>med(z,b[j],p[j]))))));
       assert(predicted===actual,"root equivalence");out.root_checks++;
     }
     const predicted=minimal.every(B=>B.length<=2);
     const actual=R.every(a=>R.every(b=>R.every(c=>S.has(key(a.map((z,j)=>med(z,b[j],c[j])))))));
     assert(predicted===actual,"majority equivalence");out.majority_checks++;
   }
 }
 for(let F=0;F<256;F++){
   const clauses=Array.from({length:8},(_,i)=>i).filter(i=>F>>i&1);
   // Clause i is false on Boolean assignment i. Rail index 2*j + truth value.
   const sat=F!==255;
   const bad=Array.from({length:256},(_,s)=>{
     const bit=i=>s>>i&1;
     const H=[0,1,2].some(j=>bit(2*j)&&bit(2*j+1));
     const G=[0,1,2].every(j=>bit(2*j)||bit(2*j+1)) &&
       clauses.every(c=>[0,1,2].some(j=>bit(2*j+1-(c>>j&1))));
     return !!(H||(bit(6)&&bit(7)&&G));
   });
   const mins=bad.map((v,s)=>v&&Array.from({length:8},(_,i)=>i).every(i=>!(s>>i&1)||!bad[s^(1<<i)] )?s:-1).filter(s=>s>=0);
   assert(mins.some(s=>(s&192)===192)===sat,"pair coNP reduction");
   assert(mins.some(s=>s.toString(2).replace(/0/g,"").length>2)===sat,"majority coNP reduction");
   out.hardness_formula_checks++;
 }
 return out;
})()));
