// Standalone finite semantic checker; run with node.
console.log(JSON.stringify((function check(){
const parity=x=>{let a=0;while(x){a^=1;x&=x-1}return a};
const pop=x=>{let a=0;while(x){a++;x&=x-1}return a};
const ceilLog=x=>Math.ceil(Math.log2(x));
const assert=(b,msg)=>{if(!b)throw Error(msg)};
let banks=0,fibers=0,depthChecks=0,oneRoundChecks=0,flatChecks=0,strictGap=0,partitions=0;
let table=[];
for(let r=1;r<=3;r++){
 const n=1<<r,full=(1<<n)-1, mask=Array.from({length:n},(_,a)=>{let v=0;for(let x=0;x<n;x++)v|=parity(a&x)<<x;return v});
 const dim=new Uint8Array(full+1),flat=new Uint8Array(full+1);
 for(let S=1;S<=full;S++){
  let base=31-Math.clz32(S&-S), span=new Set([0]);
  for(let x=0;x<n;x++)if(S>>x&1)if(!span.has(x^base)){for(let a of [...span])span.add(a^x^base);dim[S]++;}
 }
 for(let S=1;S<=full;S++)if(pop(S)==1<<dim[S])for(let T=S;T<=full;T++)if((S&T)===S)flat[T]=Math.max(flat[T],dim[S]);
 let subspaces=[];
 for(let H=1;H<=full;H+=2){let ok=true;for(let a=0;a<n;a++)if(H>>a&1)for(let b=0;b<n;b++)if((H>>b&1)&&!(H>>(a^b)&1))ok=false;
 if(ok){let parts=[];let seen=0;for(let a=0;a<n;a++)if(!(seen>>a&1)){let part=0;for(let b=0;b<n;b++)if(H>>b&1)part|=1<<(a^b);parts.push(part);seen|=part;}subspaces.push({q:r-ceilLog(pop(H)),parts});}}
 subspaces.sort((a,b)=>a.q-b.q);
 const maxDepth=new Uint8Array(full+1),maxOne=new Uint8Array(full+1);
 for(let code=0;code<(2*n)**r;code++){
  let c=code,flags=[],sum=full;
  for(let j=0;j<r;j++){let a=c%(2*n);c=Math.floor(c/(2*n));let f=mask[a%n]^(a>=n?full:0);flags.push(f);sum^=f;}
  flags.push(sum);banks++;
  let dp=new Uint8Array(full+1),term=new Uint8Array(full+1);term[0]=1;
  for(let S=1;S<=full;S++){if(flags.some(f=>(f&S)===S)){term[S]=1;continue;}let best=99;
    for(let a=1;a<n;a++){let A=S&mask[a],B=S^A;if(A&&B)best=Math.min(best,1+Math.max(dp[A],dp[B]));}dp[S]=best;
  }
  for(let S=1;S<=full;S++){
   assert(dp[S]<=ceilLog(dim[S]+1),"adaptive upper");depthChecks++;
   maxDepth[S]=Math.max(maxDepth[S],dp[S]);
   let min=subspaces.find(H=>H.parts.every(part=>term[part&S])).q;
   assert(min<=dim[S],"nonadaptive upper");oneRoundChecks++;maxOne[S]=Math.max(maxOne[S],min);
  }
 }
 for(let S=1;S<=full;S++){
  assert(maxDepth[S]===ceilLog(dim[S]+1),"adaptive equality");fibers++;
  assert(maxOne[S]>=flat[S],"flat lower");
  if(maxOne[S]<dim[S])strictGap++;
 }
 // All partitions into at most two nonempty sketch fibers, r<=3.
 let opt=99;for(let S=1;S<full;S++)if(S&1){partitions++;opt=Math.min(opt,Math.max(maxDepth[S],maxDepth[full^S]));}
 assert(opt===ceilLog(r),"one-bit optimal adaptive");
 table.push({r,allFibers:full,banks:(2*n)**r,oneBitAdaptive:opt});
}
let seed=20261205;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};
const choose=(n,k)=>{if(k>n)return 0;let a=1;for(let i=1;i<=k;i++)a=a*(n-i+1)/i;return a};
for(let trial=0;trial<180;trial++){
 const r=3+rand()%6,s=1+rand()%3,D=1+rand()%3,n=1<<r;
 const terms=Array.from({length:s},()=>Array.from({length:n},(_,i)=>i).filter(i=>pop(i)<=D&&(rand()>>>31)));
 const vals=Array.from({length:n},(_,x)=>terms.map(t=>t.reduce((a,m)=>a^Number((x&m)===m),0)).join(""));
 let k=0;while(r-k>s*Array.from({length:D},(_,i)=>(D-i)*choose(k,i)).reduce((a,b)=>a+b,0))k++;
 for(let x=0;x<n;x++){
  let span=[0];for(let j=0;j<k;j++){let v=-1;for(let a=1;a<n;a++)if(!span.includes(a)&&span.every(w=>vals[x^w^a]===vals[x])){v=a;break;}
   assert(v>=0,"flat extension");span=span.concat(span.map(w=>w^v));flatChecks++;}
  assert(span.every(w=>vals[x^w]===vals[x]),"constant flat");
 }
}
return {banks,fibers,depthChecks,oneRoundChecks,strictGap,partitions,flatChecks,table};
})(),null,2));
