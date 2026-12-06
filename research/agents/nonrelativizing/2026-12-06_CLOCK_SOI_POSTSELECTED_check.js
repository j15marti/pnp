function checker(){
let counts={joint:0,deficiency:0,ratio:0,positiveAnchor:0,powerGap:0};
function assert(v){if(!v)throw new Error("assertion failed");}
for(let map=0;map<4**8;map++){
 let m=[0,0,0,0],a=[0,0],v=map;
 for(let i=0;i<8;i++){let j=v%4;v=Math.floor(v/4);m[j]++;a[j>>1]++;}
 for(let j=0;j<4;j++)if(m[j]){
   let z=j>>1;assert(m[j]<=a[z]);assert(Math.abs(Math.log2(8/m[j])-Math.log2(8/a[z])-Math.log2(a[z]/m[j]))<1e-10);counts.joint++;
 }
 for(let k0=0;k0<=3;k0++)for(let k1=0;k1<=3;k1++){
   if(k0===0&&k1===0)continue;
   for(let h=0;h<=4;h++){
     let bad=0;for(let z=0;z<2;z++)if(a[z]&&a[z]*2**((z?k1:k0)+h)<8)bad+=a[z];
     assert(bad*2**h<=4*8);counts.deficiency++;
   }
 }
}
for(let k=0;k<=7;k++){
 let M=2**k;
 let opts=Array.from({length:M+1},(_,m)=>m===0?[0]:Array.from({length:k+1},(_,h)=>2**h).filter(a=>4*a>=m&&a<=(k+1)*m));
 for(let mz=1;mz<=M;mz++)for(let mx=0;mx<=mz;mx++)for(let az of opts[mz])for(let ax of opts[mx])for(let D of [1,2,4,8]){
  let heavy=mx*D>=mz, admitted=ax*4*(k+1)*D>=az;
  assert(!heavy||admitted);
  assert(!admitted||mx*16*(k+1)**2*D>=mz);
  counts.ratio++;
 }
 let r=16*(k+1),A=4*(k*r+1);
 assert(BigInt(A)**2n<2n**BigInt(r));counts.powerGap++;
}
for(let n=0;n<=4;n++){
 let M=2**n;
 for(let table=0;table<2**M;table++){
  let s=0,v=table;
  for(let j=0;j<M;j++){s+=v%2;v=Math.floor(v/2);}
  assert((s>0)===(2*s>=1+s));
  assert((s===0)===(s/(1+s)===0));counts.positiveAnchor++;
 }
}
return counts;
}
console.log(JSON.stringify(checker()));
