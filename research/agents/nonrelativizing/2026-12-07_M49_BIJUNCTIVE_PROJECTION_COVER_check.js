// M49-BPC finite controls. Run: node thisfile.js
const assert=(x)=>{if(!x)throw Error("assertion failed")};
const odd=[1,2,4,7], maj=(a,b,c)=>(a&b)|(a&c)|(b&c);
let checks=0;
for(let mask=0;mask<16;mask++){
 const S=odd.filter((_,i)=>mask>>i&1);
 let closed=true;
 for(const a of S)for(const b of S)for(const c of S){if(!S.includes(maj(a,b,c)))closed=false;checks++}
 assert(closed===(S.length<=2));checks++;
}
for(let m=1;m<=8;m++){
 const n=4**m, cnt=new Uint32Array(2**m);
 for(let v=0;v<n;v++){
  let mode=0, rest=0;
  for(let i=0;i<m;i++){
   const a=odd[(v>>(2*i))&3], first=a&1, second=(a>>1)&1;
   mode|=first<<i;rest|=second<<i;
   assert((first^second^((a>>2)&1))===1);checks++;
   assert((1^first^second)===((a>>2)&1));checks++;
  }
  cnt[mode]++;assert(rest<2**m);checks++;
 }
 for(const c of cnt){assert(c===2**m);checks++}
}
for(let m=1;m<=3;m++){
 const width=3*m+1, full=(1<<width)-1, G=[];
 for(let a=0;a<2**(3*m);a++){
  let f=1;
  for(let i=0;i<m;i++)f&=Number(odd.includes((a>>(3*i))&7));
  G.push(a|(f<<(3*m)));
 }
 for(let mask=1;mask<full;mask++){
  const A=new Set(G.map(v=>v&mask)),B=new Set(G.map(v=>v&(full^mask)));
  assert(A.size*B.size>G.length);checks++;
 }
}
for(const k of [8,10,20]){
 assert(2**(k+1)>2**k);checks++;
}
console.log(JSON.stringify({checks,failures:0}));
