// M49-MER finite checks; no asymptotic performance claim.
function check(){
 let stats={rowRank:0,comboRank:0,rankOne:0,posterior:0,extensionFields:0};
 function field(w,poly){const Q=1<<w;function mul(a,b){let c=0;while(b){if(b&1)c^=a;b>>=1;a<<=1;if(a&Q)a^=poly}return c}function pow(a,e){let r=1;while(e){if(e&1)r=mul(r,a);a=mul(a,a);e>>=1}return r}const inv=a=>{if(!a)throw Error("zero");return pow(a,Q-2)};for(let a=1;a<Q;a++)if(mul(a,inv(a))!==1)throw Error("field");stats.extensionFields++;return {Q,mul,inv}}
 function rank(A,F){let B=A.map(x=>x.slice()),r=0;for(let j=0;j<B[0].length&&r<B.length;j++){let i=r;while(i<B.length&&!B[i][j])i++;if(i===B.length)continue;[B[i],B[r]]=[B[r],B[i]];let f=F.inv(B[r][j]);for(let c=j;c<B[r].length;c++)B[r][c]=F.mul(B[r][c],f);for(let h=r+1;h<B.length;h++){let a=B[h][j];if(a)for(let c=j;c<B[h].length;c++)B[h][c]^=F.mul(a,B[r][c])}r++}return r}
 let seed=89341;function rnd(q){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%q}
 for(const [n,w,poly] of [[4,3,11],[16,5,37],[64,7,131]]){
  const F=field(w,poly),m=Math.sqrt(n),bits=Math.log2(n);
  const A=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>F.inv((n+i)^j)));
  const mat=v=>Array.from({length:m},(_,i)=>v.slice(i*m,(i+1)*m));
  for(const v of A){if(rank(mat(v),F)!==m)throw Error("row");stats.rowRank++}
  for(let r=0;r<2500;r++){const k=1+r%Math.min(m+1,5),inds=[];while(inds.length<k){let i=rnd(n);if(!inds.includes(i))inds.push(i)}const v=Array(n).fill(0);for(const i of inds){let c=1+rnd(F.Q-1);for(let j=0;j<n;j++)v[j]^=F.mul(c,A[i][j])}if(k*rank(mat(v),F)+k-1<m)throw Error("combo");stats.comboRank++}
  function coeff(z){return Array.from({length:n},(_,j)=>z.reduce((p,x,h)=>F.mul(p,(j>>h)&1?x:1^x),1))}
  for(let r=0;r<200;r++){let z=Array.from({length:bits},()=>rnd(F.Q));if(rank(mat(coeff(z)),F)!==1)throw Error("tensor");stats.rankOne++}
  if(n===4){for(let a=0;a<F.Q;a++)for(let b=0;b<F.Q;b++){
   let c=coeff([a,b]);let counts=Array.from({length:F.Q},()=>Array.from({length:n},()=>[0,0]));
   for(let u=0;u<F.Q**n;u++){let v=Array.from({length:n},(_,i)=>(u>>(w*i))&(F.Q-1));let dot=x=>x.reduce((p,y,j)=>p^F.mul(y,v[j]),0);let f=dot(c);for(let i=0;i<n;i++)counts[f][i][dot(A[i])&1]++}
   for(const rows of counts)for(const [zero,one] of rows){if(zero!==one)throw Error("posterior");stats.posterior++}
  }}
 }
 return stats;
}
console.log(JSON.stringify(check()));
