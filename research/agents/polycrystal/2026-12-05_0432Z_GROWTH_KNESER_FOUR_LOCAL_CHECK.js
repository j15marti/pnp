// Exact star obstruction and enumeration of the local event inequality.
console.log((function checkFour(){
 const assert=x=>{if(!x)throw Error("failure")}, I=(a,b)=>a.filter(x=>b.includes(x)).length;
 let stars=0,assignments=0,supports=0;
 for(let k=2;k<=128;k++){
   const s=Math.ceil(k/2),c=Array.from({length:s},(_,i)=>i);
   let next=s;const pet=Array.from({length:3},()=>Array.from({length:k-s},()=>next++));
   const A=[...c,...pet[0]], B=[...c,...pet[1]], C=[...c,...pet[2]];
   const tail=Array.from({length:3*k-next},(_,i)=>next+i);
   const E=tail.slice(0,k), D=[...pet[0],...tail.slice(0,s)];
   assert([A,B,C,D,E].every(a=>a.length===k&&new Set(a).size===k&&a.every(v=>v<3*k)));
   assert(I(A,B)===s&&I(A,C)===s&&I(B,C)===s&&I(A,D)===k-s);
   assert(!I(D,B)&&!I(D,C)&&[A,B,C].every(a=>!I(a,E)));
   // In each legal ABCD assignment whose ABC marginal uses <=2 colors,
   // [A=D]+[A=B=C] <= [B=C].
   for(let m=0;m<81;m++){
     let z=m, v=[];for(let i=0;i<4;i++){v.push(z%3);z=Math.floor(z/3)}
     const [a,b,c,d]=v;assignments++;
     if(d===b||d===c||new Set([a,b,c]).size===3)continue;
     assert(Number(a===d)+Number(a===b&&b===c)<=Number(b===c));supports++;
   }
   // multiply the expected inequality by 2k: LHS minus RHS = k-s >0.
   assert(2*(k-s)+(3*s-k)-2*s===k-s&&k-s>0);
   stars++;
 }
 return {stars,assignments,supports};
})());
