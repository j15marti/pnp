// M49-WBG independent integer-rank and game checker.
function verify(){
 function rank(M){let a=M.map(r=>r.map(BigInt)),i=0;for(let j=0;j<a[0].length&&i<a.length;j++){let k=i;while(k<a.length&&!a[k][j])k++;if(k===a.length)continue;[a[i],a[k]]=[a[k],a[i]];for(let l=i+1;l<a.length;l++)if(a[l][j]){let p=a[i][j],q=a[l][j];for(let t=j;t<a[l].length;t++)a[l][t]=p*a[l][t]-q*a[i][t];let gcd=(x,y)=>{while(y){let z=x%y;x=y;y=z}return x<0n?-x:x};let g=0n;for(let t=j;t<a[l].length;t++)g=gcd(g,a[l][t]);if(g>1n)for(let t=j;t<a[l].length;t++)a[l][t]/=g;}i++;}return i}
 let seed=1973;const rng=()=>{seed=(Math.imul(seed,1103515245)+12345)>>>0;return seed>>>31};
 const par=n=>{let s=0;while(n){s^=n&1;n>>=1}return s};
 let rankTests=0,gameTests=0,uniqueTests=0,decodeChecks=0;
 for(const r of [2,4]){
  const trials=r===2?16:256;
  for(let t=0;t<trials;t++){
   const H=Array.from({length:r*r},(_,i)=>r===2?(t>>i)&1:rng());
   let D=r*r,off=0;
   const C=Array.from({length:r},(_,v)=>Array.from({length:r},(_,x)=>{if(x===v)return H[v*r+x]?-1:1;if(H[v*r+x]){off++;return -1}return 0}));
   const A=Array.from({length:D},(_,i)=>Array.from({length:D},(_,j)=>par(((i/r|0)^(j/r|0))&((i%r)^(j%r)))||H[(i/r|0)*r+(j/r|0)]?-1:1));
   if(rank(A)!==D-r-off+rank(C))throw Error("rank discrepancy");rankTests++;
   // 2x2 base games: explicitly compute root for each P, allowed gate E.
   for(let g=0;g<16;g++)for(let p=0;p<2;p++)for(let e=0;e<2;e++){
    let base=[0,1].some(a=>[0,1].every(b=>(g>>(2*a+b))&1));
    let R=(a,b)=>!!(p||(e&&((g>>(2*a+b))&1)));
    let yes=[0,1].some(a=>[0,1].every(b=>R(a,b)));
    let no=[0,1].every(a=>[0,1].some(b=>!R(a,b)));
    if(yes!==!!(p||(e&&base))||yes===no)throw Error("game mismatch");gameTests++;
   }
  }
 }
 for(const r of [2,4,8])for(let d=0;d<r;d++){
  const x=r-1,y=1,seen=new Set();
  for(let mask=0;mask<(1<<(d+1));mask++){
   let bits="";
   for(let s=0;s<=d;s++){let v=x^s,u=y,bit=(mask>>s)&1;let p=par((x^v)&(y^u));bits+=p|bit;decodeChecks++}
   seen.add(bits);
  }
  if(seen.size!==1<<(d+1))throw Error("collision");uniqueTests++;
 }
 return {rankTests,gameTests,uniqueTests,decodeChecks};
}
console.log(JSON.stringify(verify(),null,2));
