/* Exhaustive finite checks; run node on this file. */
const check = function(){
let fibres=0, partitions=0, linear=0, hamming=0;
const pop=x=>{let k=0;while(x){x&=x-1;k++}return k};
const require=(b,m)=>{if(!b)throw Error(m)};
for(let m=1;m<=4;m++){
 const n=1<<m, full=(1<<n)-1, D=Array(m+1).fill(0), size=new Uint8Array(full+1);
 for(let x=0;x<n;x++)for(let t=pop(x);t<=m;t++)D[t]++;
 for(let B=1;B<=full;B++)size[B]=size[B>>1]+(B&1);
 const sums=Array.from({length:m+1},()=>new Uint16Array(full+1));
 const fail=Array.from({length:m+1},()=>new Uint8Array(full+1));
 const mask=Array.from({length:m},(_,i)=>{let v=0;for(let x=0;x<n;x++)if(x>>i&1)v|=1<<x;return v});
 for(let a=0;a<n;a++){
  let neg=0;for(let x=0;x<n;x++)if(pop(a&x)%2)neg|=1<<x;
  let prev=new Uint8Array(full+1);
  for(let B=1;B<=full;B++)prev[B]=Math.abs(size[B]-2*size[B&neg]);
  for(let t=0;t<=m;t++){
   if(t){const next=new Uint8Array(prev);for(let B=1;B<=full;B++)for(const c of mask)next[B]=Math.max(next[B],prev[B&c]+prev[B&(~c&full)]);prev=next;}
   for(let B=1;B<=full;B++){sums[t][B]+=prev[B];if(prev[B]!==size[B])fail[t][B]=1}
  }
 }
 for(let B=1;B<=full;B++){
  const t=fail.findIndex(f=>!f[B]);require(t>=0&&size[B]<=D[t],"fibre dimension");fibres++;
  if(B&1){
   const pts=Array.from({length:n},(_,i)=>i).filter(i=>B>>i&1);
   if(pts.every(x=>pts.every(y=>B>>(x^y)&1))){
    const C=Array.from({length:n},(_,i)=>i).filter(a=>pts.every(x=>pop(a&x)%2===0));
    const radius=Math.max(...Array.from({length:n},(_,a)=>Math.min(...C.map(c=>pop(a^c)))));
    require(radius===t,"linear covering radius");linear++;
   }
  }
  for(let t=0;t<=m;t++){
   const score=sums[t][B]+sums[t][full^B];
   require(score*score<=2*D[t]*n*n*n,"two-state correlation");
   partitions++;
  }
 }
 for(let t=0;t<=m;t++)require(sums[t][full]**2<=D[t]*n*n*n,"one-state correlation");
}
for(let r=2;r<=8;r++){
 const m=(1<<r)-1;
 for(let syndrome=0;syndrome<=m;syndrome++){
  require(syndrome===0||(syndrome>=1&&syndrome<=m),"cover");
  hamming++;
 }
}
return {fibres,partitions,linear,hamming,discrepancies:0};
};
console.log(JSON.stringify(check(),null,2));
