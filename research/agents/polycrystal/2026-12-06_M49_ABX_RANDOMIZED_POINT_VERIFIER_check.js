function main(){
 const ok=(x,m)=>{if(!x)throw Error(m)};
 function parity(x){let p=0;while(x){p^=1;x&=x-1}return p}
 function add(rows,a){let r=rows.slice();for(let j=r.length-1;j>=0;j--)if(a&(1<<j)){if(r[j])a^=r[j];else{r[j]=a;return r}}return null}
 let stats={subspaces:0,pointMembershipChecks:0,translatedChecks:0,budgetChecks:0,frontiers:[]};
 for(let k=1;k<=5;k++)for(let c=1;c<=k;c++){
  let M=1<<k, spaces=new Set;
  function rec(rows,norm,start){if(norm.length===c){let mask=0n;for(let x=0;x<M;x++)if(norm.every(a=>parity(a&x)===0))mask|=1n<<BigInt(x);spaces.add(mask);return}for(let a=start;a<M;a++){let next=add(rows,a);if(next)rec(next,[...norm,a],a+1)}}
  rec(Array(k).fill(0),[],1);
  let hits=Array(M).fill(0);
  for(const m of spaces){stats.subspaces++;let cnt=0;for(let x=0;x<M;x++){if((m>>BigInt(x))&1n){hits[x]++;cnt++}stats.pointMembershipChecks++}ok(cnt===2**(k-c),"flat size")}
  for(let x=1;x<M;x++)ok(hits[x]*(M-1)===spaces.size*(2**(k-c)-1),"exact false positive");
  for(let t=0;t<M;t++)for(let a=0;a<M;a++){let x=a^t;ok(x===0?hits[x]===spaces.size:hits[x]*(M-1)===spaces.size*(2**(k-c)-1),"translate");stats.translatedChecks++}
  let g=c-1;
  for(let s=0;s<=k;s++)for(let L=1;L<=M;L++){let capacity=L<2**(k-c)?0:Math.min(M,2**s*L);ok(capacity<=M,"capacity");if(L===1&&c<k)ok(capacity===0,"zero false positive");stats.budgetChecks++}
  stats.frontiers.push({k,g,spaces:spaces.size,falsePositiveNumerator:2**(k-c)-1,falsePositiveDenominator:M-1})
 }
 return stats
}
console.log(JSON.stringify(main(), null, 2));
