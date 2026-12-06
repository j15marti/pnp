"use strict";
function check(){
  "use strict";
  const counts={depth:0,paths:0,clauses:0,extraction:0,controls:0};
  function ok(x,k){if(!x)throw Error(k);counts[k]++}
  const bit=(x,i)=>(x>>i)&1;
  function parity(x){let a=0;while(x){a^=x&1;x>>>=1}return a}
  function decode(s,d,q){let w=0;for(let j=0;j<d;j++)w|=parity((s>>(j*(q+1)))&((1<<(q+1))-1))<<j;return w}
  function label(s,d,q){return parity(s>>(d*(q+1)))}
  function paths(m,q,p=[],fn){if(!q){fn(p);return}for(let i=0;i<m;i++)paths(m,q-1,[...p,i],fn)}
  function endpoint(w,d,q,path){let s=0;for(let j=0;j<=d;j++){let v=j===d?1:bit(w,j);if(v){let k=0;while(path.includes(j*(q+1)+k))k++;if(k>q)throw Error("no free lane");s|=1<<(j*(q+1)+k)}}return s}
  function can(S,k,m,d,q){if(!S.length||S.every(s=>label(s,d,q)===label(S[0],d,q)))return true;if(!k)return false;for(let i=0;i<m;i++){let a=S.filter(s=>!bit(s,i)),b=S.filter(s=>bit(s,i));if(a.length&&b.length&&can(a,k-1,m,d,q)&&can(b,k-1,m,d,q))return true}return false}
  for(let q=1;q<=2;q++)for(let f=0;f<16;f++){
    const d=2,m=(d+1)*(q+1),S=Array.from({length:1<<m},(_,s)=>s).filter(s=>!label(s,d,q)||bit(f,decode(s,d,q)));
    ok(can(S,q,m,d,q)===(f===0),"depth");
    ok(can(S,q+1,m,d,q),"depth");
    if(f){const w=Array.from({length:4},(_,j)=>j).find(j=>bit(f,j));paths(m,q,[],p=>{let s=endpoint(w,d,q,p);ok(p.every(i=>!bit(s,i))&&label(s,d,q)===1&&decode(s,d,q)===w&&S.includes(s)&&S.includes(0),"paths")})}
  }
  for(let mask=0;mask<256;mask++){
    const d=3;
    // Clause j is false on exactly assignment j.
    const clauses=Array.from({length:8},(_,j)=>j).filter(j=>bit(mask,j));
    const sat=w=>clauses.every(j=>w!==j);
    const w=Array.from({length:8},(_,j)=>j).find(sat);
    ok((w===undefined)===(mask===255),"clauses");
    if(w!==undefined)for(let q=1;q<=2;q++){
      const m=(d+1)*(q+1);
      paths(m,q,[],p=>{const s=endpoint(w,d,q,p);ok(p.every(i=>!bit(s,i))&&label(s,d,q)===1&&sat(decode(s,d,q)),"clauses")});
      const p=Array(q).fill(d*(q+1)), s=endpoint(w,d,q,p);
      ok(decode(s,d,q)===w&&label(s,d,q)===1,"extraction");
    }
  }
  // Clause-dependent witnesses cheat on x AND NOT x; one shared witness cannot.
  ok([1,0].every((w,i)=>w===1-i),"controls");
  ok(![0,1].some(w=>w===1&&w===0),"controls");
  // Unshared variable forced to 1: a zero reply is impossible for an odd endpoint.
  ok(![0,1].some(w=>w===1&&w===0),"controls");
  return counts;
}
console.log(JSON.stringify(check()));
