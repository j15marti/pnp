function check(){
 let sparse=0,dense=0,derivative=0,games=0;
 const pop=x=>{let c=0;while(x){x&=x-1;c++}return c};
 for(let m=2;m<=7;m++){
  const h=2*m, half=(1<<m)-1,full=(1<<h)-1;
  for(let q=0;q<=full;q++){
   if(pop(q)>=m)continue;
   const a=pop(half&~q),b=pop((full^half)&~q);
   if(!(a>=1&&b>=1&&(a>=2||b>=2)))throw Error("sparse adversary");
   sparse++;
  }
  if(m%2===0){
   // One canonical tight input: symmetry within each half covers all tight inputs.
   const hi=((1<<(m/2))-1)|(((1<<(m/2))-1)<<m),lo=full^hi;
   for(let q=0;q<=full;q++){
    if(pop(q)>=m)continue;
    const u=full^q;
    const swap1=(u&hi&half)&&(u&lo&(full^half));
    const swap2=(u&lo&half)&&(u&hi&(full^half));
    if(!swap1&&!swap2)throw Error("dense certificate");
    dense++;
   }
  }
 }
 for(let h=1;h<=4;h++){
  for(let mask=0;mask<(1<<h);mask++){
   const c=Array.from({length:h},(_,i)=>1+((mask>>i)&1));
   const truth=[0];for(const v of c)truth.push(truth.at(-1)+v);
   const base=2*h+1,total=base**(h+1);
   for(let code=0;code<total;code++){
    let n=code;const p=[];for(let i=0;i<=h;i++){p.push(n%base);n=Math.floor(n/base)}
    const checks=[p[0]===0,...c.map((v,i)=>p[i+1]-p[i]===v)];
    const good=checks.every(Boolean),exact=p.every((v,i)=>v===truth[i]);
    if(good!==exact)throw Error("derivative");
    derivative++;
    // Arbitrary residual game value when prefix wrong, both root polarities.
    for(const goal of [false,true])for(const badValue of [false,true]){
      const residual=exact?goal:badValue;
      if((good&&residual)!==(exact&&goal))throw Error("existential branch");
      if((!good||residual)!==(!exact||goal))throw Error("universal branch");
      games+=2;
    }
   }
  }
 }
 return {sparse,dense,derivative,games};
}
console.log(JSON.stringify(check(),null,2));
