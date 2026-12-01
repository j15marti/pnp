function six(){
 const seq=n=>Array.from({length:n},(_,i)=>i),pop=x=>{let s=0;while(x){x&=x-1;s++}return s},pairs=[[7,0],[11,17],[21,9]];
 const R=pairs.map(([P,s])=>seq(64).filter(w=>{let z=w^s,t=pop(z&P);return (t===1||t===2)&&t===pop(z&(63^P))}));
 const intersections=R.map((r,i)=>r.filter(w=>R[(i+1)%3].includes(w))),triple=R[0].filter(w=>R.every(r=>r.includes(w)));if(!R.every(r=>r.length===18&&r.every(w=>pop(w)%2===0))||!intersections.every(r=>r.length===8)||triple.length)throw Error("six-port counterexample");
 return {pairs,R,intersections,triple};
}
console.log(JSON.stringify(six(),null,2));
