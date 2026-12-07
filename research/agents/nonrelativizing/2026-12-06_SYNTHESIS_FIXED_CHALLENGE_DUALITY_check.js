"use strict";
function check(){
  const pop=x=>{let c=0;while(x){x&=x-1;c++}return c};
  const rank=(rows,w)=>{const p=Array(w).fill(0);let r=0;for(let x of rows){for(let j=w-1;j>=0&&x;j--){if(!(x>>j&1))continue;if(p[j])x^=p[j];else{p[j]=x;r++;break}}}return r};
  const assert=(v,m)=>{if(!v)throw Error(m)};
  let cases=0,lists=0,dual=0,random=0;
  for(let n=2;n<=3;n++){
    const m=1<<n, all=(1<<(2*n))-1;
    const group=Array.from({length:n},(_,i)=>3<<(2*i));
    const sel=u=>Array.from({length:n},(_,i)=>1<<(2*i+((u>>i)&1))).reduce((x,y)=>x|y,0);
    const bad=u=>all^sel(u);
    const valid=Array.from({length:m},(_,u)=>sel(u));
    const deficient=Array.from({length:n},(_,i)=>{let x=sel(0)&~group[i];x|=group[(i+1)%n];return x});
    for(let B=0;B<(1<<m);B++){
      const rows=[...group,...Array.from({length:m},(_,u)=>u).filter(u=>B>>u&1).map(bad)];if(B!==(1<<m)-1)rows.push(all);
      assert(rank(rows,2*n)===n+(B!==0?1:0),"rank");
      let min=2*n;
      for(let x=0;x<=all;x++){if(rows.every(r=>r&x))min=Math.min(min,pop(x));lists++}
      assert(min===n+(B===(1<<m)-1?1:0),"cover optimum");cases++;
      for(let u=0;u<m;u++)assert(rows.every(r=>r&valid[u])===!(B>>u&1),"witness transport");
    }
    const rows=[...group,...Array.from({length:m},(_,u)=>bad(u))];
    const candidates=[...deficient,...valid];
    for(let i=0;i<rows.length;i++)for(let j=0;j<candidates.length;j++){assert(!(rows[i]&candidates[j])===(i===j),"identity submatrix");dual++}
    for(let x=0;x<=all;x++)if(pop(x)<=n){assert(rows.some(r=>!(r&x)),"universal refutation");random++}
    for(const r of rows){assert(candidates.filter(x=>!(r&x)).length===1,"uniform mixed strategy");random++}
  }
  return {cases,lists,dual,random};
}
console.log(JSON.stringify(check(),null,2));
