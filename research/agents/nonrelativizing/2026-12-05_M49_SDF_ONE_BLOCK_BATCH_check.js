function checkOneBlock(){
 const parity=x=>{let r=0;for(;x;x&=x-1)r^=1;return r};
 const C=Array.from({length:16},(_,i)=>i).filter(x=>!parity(x));
 const Y=Array.from({length:16},(_,i)=>i).filter(parity);
 let valid=0,max=0,maxFibers=0,pairs=0,batches=0;
 for(let S=1;S<256;S++){
  const A=C.filter((x,j)=>S>>j&1);let ok=true;
  for(const y of Y){
   let possible=false;
   for(let a=0;a<16&&!possible;a++)for(let b=0;b<16&&!possible;b++){
    const common=[15,15,15,15],used=[false,false,false,false];
    for(const x of A){const d=x^y,z=parity(a&d)+2*parity(b&d);common[z]&=d;used[z]=true;}
    batches++;
    if(common.every((c,j)=>!used[j]||c!==0))possible=true;
   }
   pairs++;
   if(!possible){ok=false;break}
  }
  if(ok){valid++;if(A.length>max){max=A.length;maxFibers=0}if(A.length===max)maxFibers++;if(A.length===6){const missing=C.filter(x=>!A.includes(x));if((missing[0]^missing[1])!==15)throw Error("nonantipodal max")}}
 }
 if(max!==6||maxFibers!==4)throw Error("capacity");
 return {valid,max,maxFibers,pairs,batches};
}
console.log(JSON.stringify(checkOneBlock(),null,2));
