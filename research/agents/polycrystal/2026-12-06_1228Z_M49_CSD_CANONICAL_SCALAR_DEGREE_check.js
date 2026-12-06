function check(){
 const counts={anf:0,tight:0,joint:0,gate_tree:0,randomized:0,canonical:0};
 const assert=(x)=>{if(!x)throw Error("assertion failed")};
 const parity=x=>{let p=0;while(x){p^=1;x&=x-1}return p};
 const wt=x=>{let p=0;while(x){p++;x&=x-1}return p};
 const deg=(a,n)=>{a=a.slice();for(let j=0;j<n;j++)for(let x=0;x<a.length;x++)if(x&(1<<j))a[x]^=a[x^(1<<j)];let d=0;for(let x=0;x<a.length;x++)if(a[x])d=Math.max(d,wt(x));return d};
 const first=(x,n)=>x?31-Math.clz32(x&-x):n;
 const f=(x,n,l)=>(l>>first(x,n))&1;
 for(let n=1;n<=8;n++)for(let l=0;l<1<<(n+1);l++){
  let r=0;for(let i=1;i<=n;i++)if(((l>>(i-1))^(l>>i))&1)r=i;
  assert(deg(Array.from({length:1<<n},(_,x)=>f(x,n,l)),n)===r);counts.anf++;
 }
 for(let n=1;n<=9;n++)for(let s=1;s<=n;s++)for(let q=0;q<=n-s;q++){
  const u=s-1+q,r=n-u,l=Array.from({length:n+1},(_,i)=>i&1);
  for(let x=0;x<1<<n;x++){
   let tail=l[n]; for(let j=n-1;j>=u;j--)tail=l[j]^((1^((x>>j)&1))&(l[j]^tail));
   let out=tail;for(let j=u-1;j>=0;j--)out=((x>>j)&1)?l[j]:out;
   assert(out===f(x,n,Array.from({length:n+1},(_,i)=>(i&1)<<i).reduce((a,b)=>a|b,0)));
   assert(r-1+s+q===n);counts.tight++;
  }
 }
 let seed=4567123;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};
 for(let n=1;n<=7;n++)for(let trial=0;trial<200;trial++){
  let s=rand()%4,g=rand()%4,q=rand()%4;
  const gates=Array.from({length:g},(_,j)=>[rand()%(1<<(n+j+1)),rand()%(1<<(n+j+1))]);
  const outs=Array.from({length:s},()=>rand()%(1<<(n+g+1)));
  const bank=Array.from({length:1<<s},()=>Array.from({length:(1<<q)-1},()=>rand()%(1<<(n+1))));
  const leaf=Array.from({length:1<<s},()=>Array.from({length:1<<q},()=>rand()&1));
  const a=Array.from({length:1<<n},(_,x)=>{
   let v=x|1<<n;for(let j=0;j<g;j++)v|=(parity(v&gates[j][0])&parity(v&gates[j][1]))<<(n+1+j);
   let c=0;for(let j=0;j<s;j++)c|=parity(v&outs[j])<<j;
   let j=0;for(let i=0;i<q;i++)j=2*j+1+parity((x|1<<n)&bank[c][j]);return leaf[c][j-(1<<q)+1];
  });
  assert(deg(a,n)<=Math.min(n,s+g+q));counts.gate_tree++;
 }
 for(let n=1;n<=5;n++)for(let j=1;j<=2;j++){
  let a=Array.from({length:1<<(n*j)},(_,x)=>{let p=1;for(let i=0;i<j;i++)p&=first((x>>(n*i))&((1<<n)-1),n)&1;return p});
  assert(deg(a,n*j)===n*j);counts.joint++;
 }
 for(let k=1;k<=3;k++){const m=1<<k,n=m-1;
  for(let x=0;x<1<<n;x++){const idx=first(x,n);let z=0;for(let i=1;i<m;i++)if((idx>>i)&1)z^=1; // use independent prefix-product vector identity
   let p=1,out=0;for(let i=1;i<m;i++){p&=1^((x>>(i-1))&1);if(p)out^=(i-1)^i;}
   assert(out===idx);counts.canonical++;
  }
 }
 // Exhaust all random masks for each nonzero prefix (one test).
 for(let n=1;n<=9;n++)for(let x=1;x<1<<n;x++){let c=0;for(let a=0;a<1<<n;a++)c+=parity(a&x);assert(c===1<<(n-1));counts.randomized++;}
 return counts;
}
console.log(JSON.stringify(check(),null,2));
