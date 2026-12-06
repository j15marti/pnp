// Finite controls only; run with node.
console.log((function check(){
 let seed=123456789;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
 const v2=x=>{let t=0;while(x%2===0){x/=2;t++}return t};
 let counts={divisibility:0,vector:0,comparator:0,cut:0,shift:0};
 const assert=(ok,k)=>{if(!ok)throw Error("failed "+k);counts[k]++};
 for(let v=1;v<=7;v++){
  const N=1<<v, full=(1n<<BigInt(N))-1n;
  const raw=Array.from({length:v},(_,i)=>{let a=0n;for(let x=0;x<N;x++)if(x>>i&1)a|=1n<<BigInt(x);return a});
  const pop=a=>{let n=0;while(a){a&=a-1n;n++}return n};
  for(let rep=0;rep<300;rep++){
   const G=rand(8), wires=[full,...raw];
   const affine=()=>wires.reduce((a,w)=>rand(3)===0?a^w:a,0n);
   for(let i=0;i<G;i++){const a=affine(),b=affine();wires.push(a&b)}
   for(let j=0;j<8;j++)assert(pop(affine())%(2**Math.max(0,v-G-1))===0,"divisibility");
  }
 }
 function less(x,L,k){
  if(k===1)return [1-x,0];
  const top=x>>(k-1), mask=(1<<(k-1))-1, [sub,g]=less(x&mask,L&mask,k-1);
  return [L>>(k-1)?((1-top)|sub):((1-top)&sub),g+1];
 }
 for(let n=1;n<=5;n++)for(let r=2;r<=3;r++)for(let Z=1;Z<=1<<n;Z++){
  const t=v2(Z),m=n+r-t,L=Z>>t;
  for(let x=0;x<1<<(n+r);x++){const [y,g]=less(x>>t,L,m);assert(y===+(x<Z)&&g===m-1,"comparator")}
  for(let b=0;b<=3;b++){
   const B=1<<b,v=n+r+b+1,optimal=B+n+r-t-2;
   for(let k=1;k<=B;k++){const needed=v-1-v2(2*k*Z);assert(needed>=n+r-t-1&&optimal>=needed,"vector")}
   assert(v-1-v2(2*B*Z)+B-1===optimal,"vector");
   // Tree of prefixes: split exactly g-1 nodes before the cut, B-g afterwards.
   for(let g=1;g<=B;g++){
    let leaves=[[0,0]], before=0,after=0;
    while(leaves.length<B){const idx=leaves.findIndex(([p,l])=>l<b);const [p,l]=leaves[idx];if(leaves.length<g)before++;else after++;leaves.splice(idx,1,[p*2,l+1],[p*2+1,l+1])}
    assert(before===g-1&&after===B-g,"cut");
    assert(leaves.every(([p,l],i)=>p===i&&l===b),"cut");
   }
  }
 }
 for(let n=1;n<=11;n++)for(let Z=0;Z<=1<<n;Z++){
  let low=0;
  for(let k=0;k<=n;k++){const C=(1<<k)-low; const W=Z+C; const bit=+(v2(W)>=k+1);assert(bit===((Z>>k)&1),"shift");low+=bit*(1<<k)}
  assert(low===Z,"shift");
 }
 return counts;
})());
