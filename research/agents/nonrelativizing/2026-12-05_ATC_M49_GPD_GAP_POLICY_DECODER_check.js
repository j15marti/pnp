/* ATC-M49-GPD finite controls. These are not asymptotic lower-bound proofs. */
function main(){
  const stats={matrixGames:0,gapCases:0,shiftSets:0,shiftAssertions:0,orVectors:0,orAssertions:0,sourceClasses:0,sourcePoints:0,priorityAssertions:0,prefixDecodes:0,universalBankControls:0,recursiveDisputes:0};
  const assert=(x,m)=>{if(!x)throw Error(m)};
  const vals=[0,.25,.5,.75,1],L=32;
  function gameValue(a,b,c,d){let candidates=[0,1];let den=a-c-b+d;if(den){let u=(d-c)/den;if(u>=0&&u<=1)candidates.push(u)}return Math.max(...candidates.map(u=>Math.min(u*a+(1-u)*c,u*b+(1-u)*d)))}
  for(let a of vals)for(let b of vals)for(let c of vals)for(let d of vals){
    let v=gameValue(a,b,c,d),row=-1,col=2;
    for(let i=0;i<=L;i++){let u=i/L;row=Math.max(row,Math.min(u*a+(1-u)*c,u*b+(1-u)*d));col=Math.min(col,Math.max(u*a+(1-u)*b,u*c+(1-u)*d))}
    assert(row<=v+1e-10&&v<=col+1e-10,"minmax");assert(v-row<=1/L+1e-10&&col-v<=1/L+1e-10,"rounding");
    if(v>=2/3){assert(row>=7/12,"positive support");stats.gapCases++}if(v<=1/3){assert(col<=5/12,"negative support");stats.gapCases++}stats.matrixGames++;
  }
  const pop=x=>{let t=0;while(x){t+=x&1;x>>>=1}return t};
  for(let mask=0;mask<256;mask++){
    let translates=Array.from({length:8},(_,s)=>{let z=0;for(let i=0;i<8;i++)if(mask>>i&1)z|=1<<(i^s);return z});
    let covers=false;outer:for(let a of translates)for(let b of translates)for(let c of translates)for(let d of translates)if((a|b|c|d)===255){covers=true;break outer}
    if(pop(mask)>=7){assert(covers,"dense cover");stats.shiftAssertions++}if(pop(mask)<=1){assert(!covers,"sparse cover");stats.shiftAssertions++}stats.shiftSets++;
  }
  for(let n=1;n<=5;n++)for(let x=0;x<1<<n;x++){
    let zero=0,tot=1<<(2*n);
    for(let h=0;h<tot;h++){let r=h&((1<<n)-1),s=h>>n;let z=(1^(pop(r&x)&1))&(1^(pop(s&x)&1));if(z)zero++}
    assert(zero===(x===0?tot:tot/4),"random OR");stats.orVectors++;stats.orAssertions++;
  }
  let seed=20261205;function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed}
  function controls(n,C){
    if(!C.length)return;stats.sourceClasses++;const opposite=Array.from({length:1<<n},(_,i)=>i).filter(x=>(pop(x)&1)!==(pop(C[0])&1));
    const hits={};let q=1;for(let y of opposite){let best=0;for(let mask=1;mask<1<<n;mask++)if((!best||pop(mask)<pop(best))&&C.every(x=>((x^y)&mask)!==0))best=mask;assert(best!==0,"hitting set");hits[y]=best;q=Math.max(q,pop(best))}
    let P=[5,7,11,13,17,19,23,29,31,37].find(p=>p>=Math.max(n,4*q));
    for(let x of C){
      let total=0,best=-1,bestOrder=[];
      for(let a=0;a<P;a++)for(let b=0;b<P;b++){
        const order=Array.from({length:n},(_,i)=>i).sort((i,j)=>((a*i+b)%P)-((a*j+b)%P)||i-j),rank=[];order.forEach((i,j)=>rank[i]=j);
        let fiber=C.slice(),forced=0;
        for(let i of order){let f=fiber.every(y=>((y^x)>>i&1)===0);if(f)forced++;let h=hits[x^(1<<i)],last=true;for(let j=0;j<n;j++)if((h>>j&1)&&rank[j]>rank[i])last=false;if(last){assert(f,"critical bit not forced");stats.priorityAssertions++}fiber=fiber.filter(y=>((y^x)>>i&1)===0)}
        total+=forced;if(forced>best){best=forced;bestOrder=order}
      }
      assert(total*8*q>=n*P*P,"seed average");stats.sourcePoints++;
      let payload=[],fiber=C.slice();for(let i of bestOrder){let bits=new Set(fiber.map(y=>y>>i&1));if(bits.size===2)payload.push(x>>i&1);fiber=fiber.filter(y=>((y^x)>>i&1)===0)}
      let decoded=0,ptr=0;fiber=C.slice();for(let i of bestOrder){let bits=new Set(fiber.map(y=>y>>i&1)),v=bits.size===1?[...bits][0]:payload[ptr++];decoded|=v<<i;fiber=fiber.filter(y=>(y>>i&1)===v)}assert(decoded===x&&ptr===payload.length&&payload.length===n-best,"decode");stats.prefixDecodes++;
    }
  }
  for(let n=1;n<=3;n++)for(let side=0;side<2;side++){let pool=Array.from({length:1<<n},(_,i)=>i).filter(x=>(pop(x)&1)===side);for(let m=1;m<1<<pool.length;m++)controls(n,pool.filter((_,i)=>m>>i&1))}
  for(let n=4;n<=6;n++)for(let j=0;j<35;j++){let side=j&1;let C=Array.from({length:1<<n},(_,i)=>i).filter(x=>(pop(x)&1)===side&&rnd()%5<2);controls(n,C)}
  for(let s=0;s<1<<12;s++)if(pop(s)<=4){let x=4095^s;assert(pop(x)>=8&&(x&s)===0,"bank control");stats.universalBankControls++}
  function dispute(x,mod,wrong){let n=x.length,lo=0,hi=n,correct=x.reduce((a,b)=>a+b,0)%mod,claim=wrong;while(hi-lo>1){let mid=Math.floor((lo+hi)/2),left=x.slice(lo,mid).reduce((a,b)=>a+b,0)%mod;let falseLeft=rnd()%mod;let right=(correct-left+mod)%mod, falseRight=(claim-falseLeft+mod)%mod;if(left!==falseLeft){hi=mid;correct=left;claim=falseLeft}else{lo=mid;correct=right;claim=falseRight}assert(correct!==claim,"lost dispute")}assert(correct===x[lo]%mod&&claim!==correct,"leaf")}
  for(let n of [2,4,8,16,32])for(let j=0;j<100;j++){let x=Array.from({length:n},()=>rnd()>>>31),correct=x.reduce((a,b)=>a+b,0)%3;dispute(x,3,(correct+1+rnd()%2)%3);stats.recursiveDisputes++}
  return stats;
}
console.log(JSON.stringify(main(),null,2));
