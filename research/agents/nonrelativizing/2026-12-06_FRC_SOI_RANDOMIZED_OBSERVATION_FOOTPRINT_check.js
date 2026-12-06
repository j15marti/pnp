// FRC-SOI-ROF finite controls; not an asymptotic proof.
function checker(){
 let counts={consistentReplay:0,approximation:0,unsortedLists:0,smallSamples:0,shiftCoverage:0};
 const bit=(p,a)=>(p>>a)&1;
 function path(tree,p){
  const [a,b0,b1,mask]=tree, v=bit(p,a), b=v?b1:b0, w=bit(p,b);
  return {pairs:[[a,v],[b,w]],accept:(mask>>(2*v+w))&1};
 }
 const tree=i=>[i&3,(i>>2)&3,(i>>4)&3,(i>>6)&15];
 for(let i=0;i<1024;i++){
  const trees=[tree(i),tree((i*73+17)%1024)];
  const paths=trees.map(t=>Array.from({length:16},(_,p)=>path(t,p)));
  for(let p=0;p<16;p++)for(let q=0;q<16;q++){
   const records=[...paths[0][p].pairs,...paths[1][q].pairs];
   const consistent=records.every(([a,b])=>records.every(([c,d])=>a!==c||b===d));
   const exists=Array.from({length:16},(_,h)=>h).some(h=>records.every(([a,b])=>bit(h,a)===b));
   if(consistent!==exists)throw Error("consistency");
   counts.consistentReplay++;
  }
  for(let p=0;p<16;p++)for(let base=0;base<16;base++)for(let mask=0;mask<16;mask++){
   const repaired=(base&~mask)|(p&mask);
   let loss=0, mismatch=0, tail=0;
   for(let k=0;k<2;k++){
    loss+=paths[k][p].accept-paths[k][repaired].accept;
    const addresses=new Set(paths[k][p].pairs.map(a=>a[0]));
    const d=[...addresses].filter(a=>bit(p,a)!==bit(repaired,a)).length;
    mismatch+=Number(d>0);tail+=d;
   }
   if(loss>mismatch||mismatch>tail)throw Error("coupling");
   counts.approximation++;
  }
 }
 const N=8,K=4;
 function binarySearch(arr,x){let lo=0,hi=arr.length-1;while(lo<=hi){let mid=(lo+hi)>>1;if(arr[mid]===x)return true;if(arr[mid]<x)lo=mid+1;else hi=mid-1;}return false;}
 for(let i=0;i<N**K;i++){let a=Array.from({length:K},(_,j)=>Math.floor(i/N**j)%N);let accepted=Array.from({length:N},(_,j)=>j).filter(x=>binarySearch(a,x));if(accepted.length>K||accepted.some(x=>!a.includes(x)))throw Error("soundness");counts.unsortedLists++;}
 for(let mask=0;mask<1<<N;mask++){let sample=Array.from({length:N},(_,j)=>j).filter(j=>(mask>>j)&1);if(sample.length>K)continue;let a=[...sample];for(let j=0;a.length<K;j++)if(!a.includes(j))a.push(j);a.sort((a,b)=>a-b);if(!sample.every(x=>binarySearch(a,x)))throw Error("sample");counts.smallSamples++;}
 for(let mask=0;mask<256;mask++){
  let A=Array.from({length:8},(_,j)=>j).filter(j=>(mask>>j)&1);
  if(A.length<4)continue;
  let uncovered=new Set(Array.from({length:8},(_,j)=>j));
  for(let k=0;k<4;k++){let best=0,bestCount=-1;for(let s=0;s<8;s++){let c=A.filter(a=>uncovered.has(a^s)).length;if(c>bestCount){best=s;bestCount=c;}}for(let a of A)uncovered.delete(a^best);}
  if(uncovered.size)throw Error("shift");counts.shiftCoverage++;
 }
 return counts;
}
console.log(JSON.stringify(checker(), null, 2));
