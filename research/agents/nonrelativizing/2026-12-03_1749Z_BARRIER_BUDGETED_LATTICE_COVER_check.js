"use strict";
// Node.js, no dependencies. Exact small-instance checks; not an asymptotic proof.
function run(){
 const assert=(v,msg)=>{if(!v)throw Error(msg)};
 function hasBadLattice(sets,u){
   const rows=u+2, full=(1<<(2*rows))-1;
   const masks=sets.map(s=>{let a=1|(1<<3);for(let b=0;b<u;b++)if(!(s>>b&1))a|=3<<(2*(b+2));return a});
   const closure=new Set([0,full,...masks]);let changed=true;
   while(changed){changed=false;const A=[...closure];for(const x of A)for(const y of A)for(const z of [x&y,x|y])if(!closure.has(z)){closure.add(z);changed=true}}
   return [...closure].some(x=>{let c=0;for(let r=0;r<rows;r++){const pair=(x>>(2*r))&3;if(pair===3)return false;c|=pair}return c===3});
 }
 let lattice=0,cnfs=0,budget=0,root=0;
 for(let t=0;t<512;t++){
   const sets=[t&7,(t>>3)&7,(t>>6)&7];
   for(let mask=0;mask<8;mask++){
     const sel=sets.filter((_,i)=>mask>>i&1);
     assert(hasBadLattice(sel,3)===(sel.reduce((a,b)=>a|b,0)===7),"lattice");
     lattice++;
   }
 }
 // Enumerate all CNFs from eight full-width signed clauses on three variables.
 const V=3;
 for(let cnf=0;cnf<256;cnf++){
   const clauses=Array.from({length:8},(_,i)=>i).filter(i=>cnf>>i&1);
   const sat=Array.from({length:8},(_,a)=>a).some(a=>clauses.every(c=>a!==c));
   const universe=(1<<(V+clauses.length))-1;
   const sets=[];
   for(let i=0;i<V;i++)for(let bit=0;bit<2;bit++){
     let s=1<<i;
     clauses.forEach((c,j)=>{if(bit!==((c>>i)&1))s|=1<<(V+j)});
     sets.push(s);
   }
   let min=2*V+1;
   for(let mask=0;mask<(1<<(2*V));mask++){
     let union=0,count=0;
     sets.forEach((s,i)=>{if(mask>>i&1){union|=s;count++}});
     if(union===universe)min=Math.min(min,count);
     budget++;
   }
   assert((min===V)===sat,"CNF equivalence");
   assert(min>=V && min<=2*V,"cover range");
   assert(sets.reduce((a,b)=>a|b,0)===universe,"full coverage");root++;
   cnfs++;
 }
 return {lattice,cnfs,budget,root,total:lattice+cnfs+budget+root,discrepancies:0};
}
console.log(JSON.stringify(run(), null, 2));
