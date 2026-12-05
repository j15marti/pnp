function check(){
 let seed=127;const rnd=n=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)%n);
 const parity=x=>{let r=0;while(x){r^=1;x&=x-1}return r};
 const choose=(n,k)=>{let v=1;for(let i=1;i<=k;i++)v=v*(n-i+1)/i;return v};
 let tests=0, exact=0, field=0, rankChecks=0;
 for(let trial=0;trial<300;trial++){
  let n=3,N=1<<n,M=1+rnd(4),q=2+rnd(2);
  let cells=Array.from({length:M},()=>Array.from({length:N},()=>rnd(q)));
  // Use high bits of LCG to avoid low-bit correlations.
  for(let j=0;j<M;j++)for(let x=0;x<N;x++){rnd(1);cells[j][x]=(seed>>>16)%q}
  let bucket=Array.from({length:N},(_,i)=>i).filter(()=>{rnd(1);return (seed>>>20)&1});if(!bucket.length)bucket=[0];
  const opt=(A,u,k)=>{if(!A.length)return 0;let v=Math.abs(A.reduce((s,x)=>s+(parity(x&u)?-1:1),0));if(k)for(let j=0;j<M;j++){let a=0;for(let r=0;r<q;r++)a+=opt(A.filter(x=>cells[j][x]===r),u,k-1);v=Math.max(v,a)}return v};
  for(let k=0;k<=Math.min(3,M);k++){
   let D=0;for(let j=0;j<=k;j++)D+=choose(M,j)*(q-1)**j;
   let cor=0;for(let u=0;u<N;u++)cor+=opt(bucket,u,k);
   if(cor*cor>N*N*D*bucket.length+1e-8)throw Error("rank correlation");
   tests++;if(cor===N*bucket.length){if(bucket.length>D+1e-8)throw Error("exact");exact++}
  }
 }
 const mod=(x,q)=>(x%q+q)%q;
 const rank=(rows,q)=>{let a=rows.map(r=>r.slice()),i=0;for(let j=0;j<(a[0]?.length||0)&&i<a.length;j++){let z=a.findIndex((r,h)=>h>=i&&mod(r[j],q)!==0);if(z<0)continue;[a[z],a[i]]=[a[i],a[z]];let inv=1;while(mod(inv*a[i][j],q)!==1)inv++;a[i]=a[i].map(x=>mod(x*inv,q));for(let h=i+1;h<a.length;h++){let c=a[h][j];a[h]=a[h].map((x,l)=>mod(x-c*a[i][l],q))}i++}return i};
 const mul4=(a,b)=>{let v=0;while(b){if(b&1)v^=a;b>>=1;a<<=1;if(a&4)a^=7}return v};
 const points=(q,m)=>Array.from({length:q**m},(_,i)=>Array.from({length:m},(_,j)=>Math.floor(i/q**j)%q));
 for(const Q of [2,3,4]){
  const base=Q===4?2:Q,e=Q===4?2:1,mul=Q===4?mul4:(a,b)=>mod(a*b,Q),sub=Q===4?(a,b)=>a^b:(a,b)=>mod(a-b,Q);
  const weights=z=>Array.from({length:4},(_,i)=>mul(i&1?z[0]:sub(1,z[0]),i&2?z[1]:sub(1,z[1])));
  for(const z of points(Q,4)){
   const l=weights(z.slice(0,2)),r=weights(z.slice(2));
   for(let c=1;c<Q;c++){
    let a=l.map(x=>r.map(y=>Q===4?parity(c&mul(x,y)):mod(c*mul(x,y),Q)));
    if(rank(a,base)>e)throw Error("extension flattening");field++;
   }
  }
  // Every one-probe linear functional over F2/F3 has rank <=1; identity target rank 4.
  let I=Array.from({length:4},(_,i)=>Array.from({length:4},(_,j)=>+(i===j)));
  if(rank(I,base)!==4)throw Error("identity");rankChecks++;
  for(let trial=0;trial<100;trial++){
   let sum=Array.from({length:4},()=>Array(4).fill(0)),k=trial%5;
   for(let h=0;h<k;h++){let a=Array.from({length:4},()=>{rnd(1);return (seed>>>16)%base}),b=Array.from({length:4},()=>{rnd(1);return (seed>>>16)%base});sum=sum.map((row,i)=>row.map((v,j)=>mod(v+a[i]*b[j],base)))}
   if(rank(sum,base)>k)throw Error("subadditivity");rankChecks++;
  }
 }
 return {dictionaryTests:tests,exactBucketControls:exact,extensionFunctionalRanks:field,rankControls:rankChecks};
}
console.log(JSON.stringify(check()));
