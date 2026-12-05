function check(){
 const mul=(a,b)=>{let z=0;while(b){if(b&1)z^=a;b>>=1;a<<=1;if(a&4)a^=7}return z};
 const pow=(a,e)=>{let v=1;while(e--)v=mul(v,a);return v};
 const choose=(n,k)=>{if(k<0||k>n)return 0;let v=1;for(let i=1;i<=k;i++)v=v*(n-i+1)/i;return Math.round(v)};
 const pop=x=>{let s=0;while(x){s+=x&1;x>>=1}return s};
 const grid=(n,k)=>{let rows=[];for(let i=0;i<3**n;i++){let a=i,mask=0,weight=1,values=[];for(let j=0;j<n;j++){let d=a%3;a=Math.floor(a/3);values.push(d===0?2:d-1);if(d){mask|=1<<j;weight=mul(weight,d===1?3:2)}}let size=pop(mask);if(size<=k){let parity=0;for(let j=0;j<=k-size;j++)parity^=choose(n-size,j)&1;rows.push({mask,values,weight:parity?weight:0})}}return rows};
 let monomial=0,coefficient=0,triangular=0,paired=0,hardQueries=0;
 const assert=(b)=>{if(!b)throw Error("assertion failed")};
 for(let n=1;n<=5;n++)for(let k=0;k<=n;k++){
  let rows=grid(n,k);let expected=0;for(let j=0;j<=k;j++){let odd=k===n?j===n:choose(n-j-1,k-j)%2;expected+=odd*choose(n,j)*2**j}assert(rows.filter(r=>r.weight).length===expected);coefficient++;hardQueries+=expected;
  for(let code=0;code<4**n;code++){let a=code,exps=[],bad=0,target=1;for(let j=0;j<n;j++){let e=a%4;a>>=2;exps.push(e);bad+=e>1?1:0;if(e)target=mul(target,2)}if(bad>k)continue;let result=0;for(const row of rows){if(!row.weight)continue;let val=row.weight;for(let j=0;j<n;j++)val=mul(val,pow(row.values[j],exps[j]));result^=val}assert(result===target);monomial++}
  // Basis witness for each grid row: product of quadratic Lagrange delta polynomials on its Boolean coordinates.
  for(const r of rows){for(const q of rows){let v=1;for(let j=0;j<n;j++)if(r.mask&(1<<j)){let bit=r.values[j],x=q.values[j];let denom=mul(bit^2,1);let inv=pow(denom,2);v=mul(v,mul(mul(x^2,x^(bit^1)),inv))}let want=(q.mask&r.mask)===r.mask&&r.values.every((x,j)=>!(r.mask&(1<<j))||q.values[j]===x)?1:0;assert(v===want);triangular++}}
 }
 for(let m=1;m<=3;m++)for(let f=0;f<2**(2**m);f++){let p=0,truth=0;for(let z=0;z<2**m;z++){if(!((f>>z)&1))continue;truth^=1;let w=1;for(let j=0;j<m;j++){let a=(z>>j)&1;w=mul(w,mul(a?2:3,a?3:2))}p^=w}assert(p===truth);paired++}
 return {monomial,coefficient,triangular,paired,hardQueries}
}
console.log(JSON.stringify(check(),null,2));
