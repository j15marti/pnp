// SBE-1 finite sanity checks: all Boolean payoff tables on four one-bit blocks.
const Q=(univ,n,f)=>{let v=univ?1:0;for(let i=0;i<n;i++)v=univ?(v&f(i)):(v|f(i));return v;};
let swaps=0,terminal=0,fail=0;
for(let mask=0;mask<65536;mask++){
 const R=(a,b,c,d)=>(mask>>((a<<3)|(b<<2)|(c<<1)|d))&1;
 for(let p=0;p<2;p++){
  const old=Q(p,2,a=>Q(1-p,2,b=>Q(p,2,c=>Q(1-p,2,d=>R(a,b,c,d)))));
  const swapped=Q(p,2,a=>Q(p,4,t=>Q(1-p,2,b=>Q(1-p,2,d=>R(a,b,(t>>b)&1,d)))));
  const last=Q(p,2,a=>Q(1-p,2,b=>Q(p,2,c=>{const x=R(a,b,c,0),y=R(a,b,c,1);return (1-p)?x&y:x|y;})));
  swaps++;terminal++;if(old!==swapped||old!==last)fail++;
 }
}
console.log({swaps,terminal,fail});