function checker(){
 const P=1009, pop=x=>{let n=0;for(;x;x&=x-1)n++;return n};
 function rank(A){A=A.map(r=>r.slice());let k=0;const mod=x=>(x%P+P)%P;function inv(x){let a=1,b=x,e=P-2;while(e){if(e&1)a=a*b%P;b=b*b%P;e>>=1}return a}for(let j=0;j<A[0].length&&k<A.length;j++){let i=k;while(i<A.length&&!A[i][j])i++;if(i===A.length)continue;[A[k],A[i]]=[A[i],A[k]];let z=inv(A[k][j]);for(let t=j;t<A[0].length;t++)A[k][t]=A[k][t]*z%P;for(let i=k+1;i<A.length;i++){let c=A[i][j];if(c)for(let t=j;t<A[0].length;t++)A[i][t]=mod(A[i][t]-c*A[k][t])}k++}return k}
 let baseCases=0,tensorCases=0,entries=0,witnesses=0,oneWayPairs=0;
 const assert=(x)=>{if(!x)throw Error("discrepancy")};
 for(let q=1;q<=5;q++)for(let s=1;s<=q;s++){
   let S=Array.from({length:(1<<q)-1},(_,i)=>i+1).filter(x=>pop(x)<=s),K=S.length;
   let M=S.map(a=>S.map(b=>+(!!(a&b))));
   assert(rank(M)===K);baseCases++;
   for(let a of S)for(let b of S){let sum=0;for(let u of S)if((u&(a&b))===u)sum+=pop(u)%2?1:-1;assert(sum===+(!!(a&b)));entries++}
   for(let m of [1,2,3,4]){if(K**m>250)continue;let profiles=Array.from({length:K**m},(_,i)=>Array.from({length:m},()=>{let x=S[i%K];i=Math.floor(i/K);return x}));let G=profiles.map(a=>profiles.map(b=>+a.every((v,i)=>v&b[i])));assert(rank(G)===profiles.length);tensorCases++;
    for(let i=0;i<profiles.length;i++)for(let j=i+1;j<profiles.length;j++){let a=profiles[i],b=profiles[j],t=a.findIndex((v,k)=>v!==b[k]),v=(a[t]^b[t])&-(a[t]^b[t]);assert(!!(a[t]&v)!==!!(b[t]&v));for(let k=0;k<m;k++)if(k!==t)assert(a[k]&&b[k]);oneWayPairs++}
    for(let a of profiles)for(let b of profiles){let z=a.every((v,i)=>v&b[i]);let direct=true;for(let i=0;i<m;i++){let found=false;for(let j=0;j<q;j++)if((a[i]&b[i])&(1<<j))found=true;direct&&=found}assert(z===direct);witnesses++}
   }
 }
 return {baseCases,tensorCases,entries,oneWayPairs,witnesses,discrepancies:0}
}
console.log(JSON.stringify(checker(),null,2));
