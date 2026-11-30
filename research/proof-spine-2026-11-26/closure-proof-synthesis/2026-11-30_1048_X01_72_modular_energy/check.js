function independentCheck(){
 const E=(F,x)=>F.reduce((a,c)=>a+Number(c.every(l=>Boolean((x>>(Math.abs(l)-1))&1)!==(l>0))),0);
 const enf=(l,a,b,c)=>[[l[0],-a,b],[l[1],-b,c],[l[2],a,-c],[a,b,c],[-a,-b,-c]];
 const no=[...enf([1,2,2],4,5,6),...enf([1,-2,-2],7,8,9),...enf([-1,3,3],10,11,12),...enf([-1,-3,-3],13,14,15)];
 const yes=no.map(c=>c.slice());yes[0][0]=-1;yes[10][0]=1;
 const ensure=(b,msg)=>{if(!b)throw Error(msg)};
 const hist=[];
 for(const F of [no,yes]){
  const tally=Array(21).fill(0),occ=new Map();
  for(const c of F){ensure(new Set(c.map(Math.abs)).size===3,"proper");for(const l of c)occ.set(l,(occ.get(l)||0)+1)}
  for(let v=1;v<=15;v++)ensure(occ.get(v)===2&&occ.get(-v)===2,"balance");
  for(let x=0;x<32768;x++)tally[E(F,x)]++;
  hist.push(tally.slice(0,5));
 }
 ensure(hist[0].join(",")==="0,3072,13312,13312,3072","NO count");
 ensure(hist[1].join(",")==="128,2560,14080,12800,3200","YES count");
 let tests=0;
 const gcd=(a,b)=>b?gcd(b,a%b):a;
 for(let s=0;s<=22;s++){
  let bin=1n; const bs=[];
  for(let j=0;j<=s;j++){bs.push(bin);bin=bin*BigInt(s-j)/BigInt(j+1)}
  for(let q=1;q<=16;q++)for(const d of [1,2])for(let L=0;L<=8;L++){
   const g=gcd(d,q),period=q/g;
   if(s<period-1+L)continue;
   const out=Array(q).fill(0n);
   bs.forEach((v,j)=>out[(j*d)%q]+=v);
   for(let a=0;a<q;a++){ensure(a%g===0?out[a]>=(1n<<BigInt(L)):out[a]===0n,"pack bound");tests++}
  }
 }
 return {coreWords:65536,coreHist:hist,packResidueChecks:tests};
}
console.log(JSON.stringify(independentCheck()));
