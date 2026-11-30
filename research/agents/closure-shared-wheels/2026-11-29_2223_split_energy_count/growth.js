function growth(pairs){
 const rows=[];
 for(const p of pairs){
  let base=p.targetHistogram.map(BigInt),poly=[1n];
  for(let b=1;b<=16;b++){
    let q=Array(poly.length+base.length-1).fill(0n);
    poly.forEach((v,i)=>base.forEach((w,j)=>q[i+j]+=v*w));poly=q;
    if((b&(b-1))===0){
      const min=poly.findIndex(x=>x>0n),floor=2n**BigInt(20*b);
      if(min!==b*p.min||poly.slice(min).some(v=>v<floor)||poly.reduce((x,y)=>x+y,0n)!==2n**BigInt(75*b))throw Error("growth");
      rows.push({label:p.label,b,n:75*b,m:100*b,minimum:min,minCountBits:poly[min].toString(2).length,allBinsSaturateK3:floor>=BigInt(75*b)**3n});
    }
  }
 }
 return rows;
}
console.log(JSON.stringify(growth(JSON.parse(require('fs').readFileSync(process.argv[2],'utf8'))),null,2));
