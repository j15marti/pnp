/* M49-MCT cache-only CM and greedy bank finite checks. */
const text=console.log;
(function checkCuts(){
 const assert=(v,m)=>{if(!v)throw Error(m)};
 const parity=x=>{let p=0;while(x){p^=1;x&=x-1}return p};
 const tuples=(m,d)=>{let a=[[]];for(let i=0;i<d;i++)a=a.flatMap(x=>Array.from({length:m},(_,j)=>[...x,j+1]));return a};
 let stats={greedy_cases:0,greedy_checks:0,cut_states:0,affine_checks:0};
 for(let d=1;d<=5;d++){
  const U=tuples(3,d);let uncovered=new Set(U.map((_,i)=>i)),bank=[];
  while(uncovered.size){
   let best=[],win;
   for(const w of U){
    const row=[...uncovered].filter(i=>U[i].every((x,j)=>parity(x&w[j])));
    if(row.length>best.length){best=row;win=w}
   }
   assert(best.length+1e-9>=uncovered.size*Math.pow(2/3,d),"greedy fraction");
   for(let i of best)uncovered.delete(i);bank.push(win);stats.greedy_checks++;
  }
  let outputs=U.map(x=>bank.find(w=>x.every((v,j)=>parity(v&w[j]))));
  for(let k=0;k<d;k++){
   let counts=new Map;
   for(let w of outputs){let z=w.slice(k).join(",");counts.set(z,(counts.get(z)||0)+1)}
   for(let c of counts.values()){
    assert(c<=3**k*2**(d-k),"cut max probability");
    stats.cut_states++;
   }
  }
  assert(bank.length<=Math.ceil((d*Math.log(3)+1)*Math.pow(1.5,d)),"bank ceiling");
  stats.greedy_cases++;
  text({d,greedy_bank:bank.length});
 }
 // h=2 affine decoder: B_j=(1,z_j) is exact for each nonzero v_j.
 for(let d=1;d<=5;d++)for(let v of tuples(3,d)){
  let z=v.map(x=>(x&1)?0:1);
  assert(v.every((x,j)=>parity(x&(1|(z[j]<<1)))===1),"affine decoder");
  stats.affine_checks++;
 }
 text(stats);
})();
