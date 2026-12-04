function check(){
 const assert=(c)=>{if(!c)throw Error("failed")};
 let systems=0,queries=0,local=0;
 const words=Array.from({length:8},(_,i)=>[i&1?-1:1,i&2?-2:2,i&4?-3:3]);
 const sat=(F,b)=>F.every(c=>c.some(l=>Boolean(b>>(Math.abs(l)-1)&1)===(l>0)));
 for(let mask=0;mask<256;mask++){
  const F=words.filter((_,i)=>mask>>i&1);systems++;
  for(let x=3;x<=6;x++){
   let direct=false;
   for(let b=0;b<8;b++)for(let s=1;s<=x;s++)for(let t=1;t<s;t++){
    const l=(i)=>Boolean(b>>(Math.abs(i)-1)&1)===(i>0)?1:s+1;
    if(!(1<t&&s+1<=x))continue;
    // Directly enumerate each private variable; all other assignments fixed.
    if(F.every(([a,c,d])=>Array.from({length:x},(_,i)=>i+1).some(u=>(u>l(a)||u>l(c))&&(t>u||t>l(d)))))direct=true;
   }
   const U=F.map(c=>[c[2]]),P=F.map(c=>c.slice(0,2));
   const exists=(G)=>Array.from({length:8},(_,b)=>b).some(b=>sat(G,b));
   const expected=x===3?false:x===4?exists([...U,...P]):x===5?exists(U)||exists(P):exists(F);
   assert(direct===expected);queries++;
  }
 }
 // Exhaust all single literal pairs and all three-rail clause values for unequal anchor values.
 for(let x=1;x<=6;x++)for(let s=1;s<=x;s++)for(let t1=1;t1<=x;t1++)for(let t2=1;t2<=x;t2++){
  if(!(s>t1||s>t2))continue;
  const t=s>t1?t1:t2;
  for(let a=1;a<=x;a++)for(let b=1;b<=x;b++){
   if((s<a||s<b)&&(t1>a||t1>b)&&(t2>a||t2>b)){
    assert((a<t)!==(b<t));local++;
   }
  }
  for(let a=1;a<=x;a++)for(let b=1;b<=x;b++)for(let c=1;c<=x;c++)for(let u=1;u<=x;u++){
   if((u>a||u>b)&&(t1>u||t1>c)&&(t2>u||t2>c)){assert(a<t||b<t||c<t);local++;}
  }
 }
 return {systems,queries,local,discrepancies:0};
}
console.log(JSON.stringify(check()));
