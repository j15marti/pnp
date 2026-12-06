function check(){
let counts={oddTranslationRank:0,oneReplyFiber:0,affineDepthRank:0,hammingPartition:0,quadraticHyperplanes:0,quadraticReplay:0};
const assert=(x,m)=>{if(!x)throw Error(m)};
const parity=x=>{let p=0;while(x){p^=1;x&=x-1}return p};
const pop=x=>{let p=0;while(x){p++;x&=x-1}return p};
const rank=rows=>{let basis=[];for(let x of rows){while(x){let j=31-Math.clz32(x);if(basis[j]!==undefined)x^=basis[j];else{basis[j]=x;break}}}return basis.filter(x=>x!==undefined).length};
for(let D=1;D<=3;D++){
 let N=1<<D;
 for(let A=1;A<(1<<N);A++)if(parity(A)){
  let rows=Array.from({length:N},(_,y)=>Array.from({length:N},(_,z)=>(A>>>(y^z))&1).reduce((x,b,i)=>x|(b<<i),0));
  assert(rank(rows)===N,"odd rank");counts.oddTranslationRank++;
  for(let F=1;F<(1<<N);F++){
   let pts=Array.from({length:N},(_,i)=>i).filter(i=>(F>>>i)&1);
   let all=true;
   for(let z=0;z<N;z++){
    let found=false;for(let a=0;a<N;a++)for(let b=0;b<2;b++)if(pts.every(y=>(parity(a&y)^b)===((A>>>(y^z))&1)))found=true;
    if(!found){all=false;break}
   }
   assert(all===(rank(pts.map(y=>(y<<1)|1))===pts.length),"one reply equivalence");counts.oneReplyFiber++;
  }
 }
 for(let F=1;F<(1<<N);F++)for(let t=0;t<=D;t++){
  let pts=Array.from({length:N},(_,i)=>i).filter(i=>(F>>>i)&1);
  let mons=Array.from({length:N},(_,i)=>i).filter(i=>pop(i)<=t);
  let rr=rank(mons.map(a=>pts.reduce((v,y,i)=>v|(((y&a)===a?1:0)<<i),0)));
  assert(rr<=Math.min(pts.length,mons.length),"degree rank");
  if(F===(1<<N)-1)assert(rr===mons.length,"full cube degree rank");
  counts.affineDepthRank++;
 }
}
for(let D=1;D<=7;D++){
 let N=1<<D,k=Math.floor(Math.log2(D+1)),L=(1<<k)-1;
 const center=y=>{let s=0;for(let i=0;i<L;i++)if((y>>>i)&1)s^=i+1;return s?y^(1<<(s-1)):y};
 let C=new Set(Array.from({length:N},(_,y)=>center(y)));
 assert(C.size===(1<<(D-k)),"cache count");
 for(let r=0;r<=D;r++)for(let y=0;y<N;y++)for(let z=0;z<N;z++){
  let a=center(y),f=x=>+(pop(x)<=r),b=f(a^z),mask=0;
  for(let i=0;i<L;i++)if(f(a^z^(1<<i))!==b)mask|=1<<i;
  assert((b^parity(mask&(y^a)))===f(y^z),"Hamming one-reply");counts.hammingPartition++;
 }
}
for(let h=2;h<=4;h++){
 let D=2*h,N=1<<D,half=(1<<h)-1;
 const q=y=>parity((y&half)&(y>>>h));
 for(let a=1;a<N;a++)for(let b=0;b<2;b++){
  let pts=Array.from({length:N},(_,y)=>y).filter(y=>parity(y&a)===b);
  let found=false;for(let l=0;l<N;l++)for(let v=0;v<2;v++)if(pts.every(y=>q(y)===(parity(y&l)^v)))found=true;
  assert(!found,"quadratic hyperplane");counts.quadraticHyperplanes++;
 }
 for(let c=1;c<=h;c++)for(let y=0;y<N;y++)for(let z=0;z<N;z++){
  let u=y&half,v=y>>>h,uz=z&half,vz=z>>>h;
  let k=c===h?h:c-1,m=(1<<k)-1;
  let cachedU=u&m,cachedQ=parity((u&v)&(half^m));
  let online=parity((v&cachedU)^((u&vz)^(v&uz)));
  assert((cachedQ^online^q(z))===q(y^z),"quadratic cache replay");counts.quadraticReplay++;
 }
}
return counts;
}
console.log(JSON.stringify(check(),null,2));
