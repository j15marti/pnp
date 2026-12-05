// Finite semantic tests; no universal-machine timing, circuit synthesis or SAT benchmark.
function check(){
 let assertions=0, sets=0, tableCases=0, localSwaps=0;
 function ok(v){assertions++;if(!v)throw Error("failed at "+assertions);}
 for(let code=0;code<3**8;code++){
   let a=code, tags=[];for(let i=0;i<8;i++){tags.push(a%3);a=Math.floor(a/3);}
   const y=tags.indexOf(0);if(y<0)continue;sets++;
   const misses=tags.map((v,i)=>[v,i]).filter(([v])=>v!==2).map(([,i])=>i);
   const r=tags.slice(0,y).filter(v=>v===1).length;
   ok(misses[r]===y);ok(misses[0]<=y);ok(y-misses[0]>=r);ok(r<=y);
   // Two nested portfolios, with partial first portfolio on even indexes.
   const earlier=tags.map((v,i)=>v===2&&i%2===0?2:v===2?1:v);
   const r0=earlier.slice(0,y).filter(v=>v===1).length;
   ok(r0>=r);ok(earlier.findIndex(v=>v!==2)<=misses[0]);
 }
 // Every deterministic map on four states, two steps, all endpoints.
 for(let f=0;f<256;f++){
   const F=Array.from({length:4},(_,i)=>(f>>(2*i))&3);
   for(let x=0;x<4;x++)for(let y=0;y<4;y++){
     let count=0;const seen=[false,false,false,false];
     for(let w=0;w<64;w++){
       const z=[w&3,(w>>2)&3,(w>>4)&3];
       const c=[z[0]===x,z[1]===F[z[0]],z[2]===F[z[1]],z[2]===y];
       c.forEach((v,i)=>seen[i]||=v);if(c.every(Boolean))count++;
     }
     tableCases++;
     ok(count===Number(F[F[x]]===y));
     ok(seen.every(Boolean));if(count===0)localSwaps++;
   }
 }
 // Budget/rank recovery with all advice slots: finite semantic control.
 for(let n=1;n<=10;n++)for(let k=0;k<=n;k++){
   const m=2**n,limit=2**k;
   const list=Array.from({length:limit},(_,i)=>(i*3)%m);
   ok(new Set(list).size===limit);ok(list.every(v=>v>=0&&v<m));
 }
 return {assertions,sets,tableCases,localSwaps};
}
console.log(JSON.stringify(check()));
