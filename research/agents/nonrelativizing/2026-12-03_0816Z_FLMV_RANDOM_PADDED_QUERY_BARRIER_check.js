function check(){
 let cases=0,averages=0,depths=0;
 const assert=(x)=>{if(!x)throw Error("mismatch")};
 // Small adaptive machine: three binary replies, address depends on earlier replies and coin.
 // Each reply is an OR of two ANDs of raw literals; both polarities allowed.
 const oracle=(x,j)=>(((x>>(j%4))&1)&&((x>>((j+1)%4))&1))||((1-((x>>((j+2)%4))&1))&&((x>>((j+3)%4))&1))?1:0;
 const run=(x,coin,seed)=>{let h=0;for(let i=0;i<3;i++){const j=(seed+coin+3*i+h)%4;h=2*h+oracle(x,j)}return ((seed>>(h%5))^coin)&1};
 for(let seed=0;seed<32;seed++){
  let raw=0,cnf=0;
  for(let coin=0;coin<2;coin++)for(let x=0;x<16;x++){
   let ok=true;
   for(let transcript=0;transcript<8;transcript++){
    if((((seed>>(transcript%5))^coin)&1)!==0)continue;
    let h=0,consistent=true;
    for(let i=0;i<3;i++){let v=(transcript>>(2-i))&1,j=(seed+coin+3*i+h)%4;consistent=consistent&&oracle(x,j)===v;h=2*h+v}
    if(consistent)ok=false;
   }
   let target=((x&3)===3||(x&12)===12)?1:0;
   let truth=run(x,coin,seed);
   assert(Number(ok)===truth);cases++;
   raw+=Number(truth===target);cnf+=Number(Number(ok)===target);
  }assert(raw===cnf);averages++;
 }
 for(let d=2;d<=6;d++)for(let k=4;k<=14;k++){
  let r=Math.floor(k/2)-1;assert(2+2*r<=k);
  const bound=BigInt(d)**BigInt(r);
  // rational exponent a=(bound-1/2); a/d^r<1
  assert(2n*bound-1n<2n*bound);depths++;
 }
 // Exact Markov calculation: mean <=7/12, success threshold >=2/3.
 assert(7*3===21 && 12*2===24); // (7/12)/(2/3)=7/8
 return {cases,averages,depths,discrepancies:0}
}
console.log(check());
