// X01-71 independent finite checker: exhaustive degree <=2 on 5 coordinates.
const C=(n,k)=>{let z=1;for(let i=1;i<=k;i++)z=z*(n-i+1)/i;return Math.round(z)};
const wt=x=>{let n=0;while(x){x&=x-1;n++}return n};
const check=(ok,msg)=>{if(!ok)throw Error(msg)};
let poly=0,slice=0,residue=0,cube=0;
const s=5,r=2,h=4,monos=Array.from({length:32},(_,i)=>i).filter(i=>wt(i)<=r);
for(let a=0;a<(1<<monos.length);a++){
  let t=new Uint8Array(32);
  for(let i=0;i<monos.length;i++)if(a>>i&1)t[monos[i]]=1;
  // Boolean zeta transform instead of Gray-code truth-table XOR.
  for(let j=0;j<s;j++)for(let x=0;x<32;x++)if(x>>j&1)t[x]^=t[x^(1<<j)];
  let v=Array(6).fill(0);for(let x=0;x<32;x++)v[wt(x)]+=t[x];
  let total=v.reduce((a,b)=>a+b,0);if(total){check(total>=8,'cube');cube++}
  for(let j=0;j<=s;j++){
    if(j>=r&&j<=s-r&&v[j]){check(v[j]>=C(s-2*r,j-r),'slice');slice++}
    if(t[0]&&j%h===0&&j+h-1<=s){check(v[j]>0,'residue');residue++}
  }poly++;
}
// More exhaustive residue test for all degree<=1 on 10 bits.
let affine=0;
for(let a=0;a<(1<<11);a++){
  if(!(a&1))continue;
  let seen=Array(11).fill(false);
  for(let x=0;x<1024;x++)if((1+wt(x&(a>>1)))%2)seen[wt(x)]=true;
  for(let j=0;j<=9;j+=2){check(seen[j],'affine residue');affine++}
}
const result={poly,slice,residue,cube,affine};
console.log(JSON.stringify(result));
